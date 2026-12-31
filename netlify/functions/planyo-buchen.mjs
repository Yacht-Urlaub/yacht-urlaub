// Netlify Function: Buchung aus der eigenen Buchungsstrecke anlegen.
//
// POST /.netlify/functions/planyo-buchen   (JSON)
//   { kennung, lang, auswahl: { pkg, start, dauer, personen, yacht, extras,
//     kabinen, route, gutschein, produkte: { id: anzahl } },
//     kontakt: { vorname, nachname, email, adresse, plz, ort, land,
//     telefonVorwahl, telefon, anmerkungen }, agb: true, recaptcha, refcode }
//
// Ablauf (siehe docs/planyo.md „Buchung“):
//   1. Eingaben und reCAPTCHA prüfen
//   2. Doppelte Anfrage? (kennung = einmalige ID aus dem Browser) → gespeichertes
//      Ergebnis zurückgeben statt ein zweites Mal zu buchen
//   3. can_make_reservation  – Planyo hat das letzte Wort über den Termin
//   4. make_reservation      – ohne admin_mode, ohne custom_price
//   5. set_reservation_products (recalculate_price) für Zusatzprodukte
//   6. get_reservation_data + process_template: Endpreis, Anzahlung, Zahlungslink
//
// Schlägt 5 oder 6 fehl, ist die Buchung trotzdem angelegt: Antwort ok mit
// teilweise=true, damit der Kunde seine Buchungsnummer sieht.
//
// PLANYO_NOTIFICATIONS=0 unterdrückt Planyos Kundenmails (nur für Tests).

import { getStore } from '@netlify/blobs'
import { planyoAufruf, jsonAntwort, PlanyoFehler, istSandbox } from '../lib/planyo-api.mjs'
import { pruefeAuswahl, planyoParameter } from '../lib/auswahl.mjs'
import { pruefeRecaptcha, recaptchaErzwingen } from '../lib/recaptcha.mjs'

const KENNUNG = /^[A-Za-z0-9-]{16,64}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const LAND = /^[A-Z]{2}$/
// Sperre, solange eine Buchung läuft. Großzügig, weil die Function abbrechen
// kann, während Planyo die Buchung schon anlegt (dann lieber Rückfrage als Dublette).
const SPERRE_MS = 10 * 60 * 1000

// Speicher für die Doppelbuchungs-Sperre. Außerhalb von Netlify (lokale Tests)
// reicht ein Speicher im Arbeitsspeicher.
const lokal = new Map()
function speicher() {
  try {
    return getStore('buchungen')
  } catch {
    return {
      get: async (k) => lokal.get(k) ?? null,
      setJSON: async (k, v) => void lokal.set(k, v),
      delete: async (k) => void lokal.delete(k),
    }
  }
}
const lies = async (s, k) => {
  const v = await s.get(k)
  if (v === null || v === undefined) return null
  return typeof v === 'string' ? JSON.parse(v) : v
}

function pruefeKontakt(k = {}) {
  const t = (v, max = 120) => String(v ?? '').trim().slice(0, max)
  const kontakt = {
    vorname: t(k.vorname), nachname: t(k.nachname), email: t(k.email, 200).toLowerCase(),
    adresse: t(k.adresse, 200), plz: t(k.plz, 20), ort: t(k.ort), land: t(k.land, 2).toUpperCase(),
    telefonVorwahl: t(k.telefonVorwahl, 6).replace(/\D/g, ''), telefon: t(k.telefon, 30).replace(/[^\d ]/g, ''),
    anmerkungen: t(k.anmerkungen, 1500),
  }
  for (const f of ['vorname', 'nachname', 'adresse', 'plz', 'ort', 'telefon']) if (!kontakt[f]) return { fehler: `Pflichtfeld fehlt: ${f}` }
  if (!EMAIL.test(kontakt.email)) return { fehler: 'Ungültige E-Mail-Adresse' }
  if (!LAND.test(kontakt.land)) return { fehler: 'Ungültiges Land' }
  if (!kontakt.telefonVorwahl) return { fehler: 'Pflichtfeld fehlt: telefonVorwahl' }
  return kontakt
}

const UNKLAR = {
  de: 'Deine Buchung wird gerade noch geprüft. Bitte nicht erneut buchen: Wir melden uns per E-Mail, oder du rufst uns an (+43 1 997 15 82).',
  en: 'Your booking is still being checked. Please do not book again: we will email you, or call us on +43 1 997 15 82.',
}

// Ausgang unklar: Büro informieren, damit jemand in Planyo nachsieht und sich meldet
async function meldeUnklar(a, k, kennung) {
  const apiKey = process.env.RESEND_API_KEY
  const an = process.env.BUCHUNG_MAIL_TO || process.env.CONTACT_TO
  if (!apiKey || !an) return console.error('planyo-buchen: keine Hinweismail (RESEND_API_KEY/BUCHUNG_MAIL_TO fehlt)')
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'Yacht-Urlaub Kontakt <kontakt@yacht-urlaub.net>',
        to: an.split(',').map((x) => x.trim()).filter(Boolean),
        reply_to: k.email,
        subject: `${istSandbox() ? '[TEST] ' : ''}BITTE PRÜFEN: Buchung ${a.pkgKey} ${a.start} – Ausgang unklar`,
        text: [
          'Planyo hat auf eine Buchung von der Website nicht rechtzeitig geantwortet. Die Buchung kann angelegt sein oder nicht.',
          'Bitte in Planyo nachsehen (Name/E-Mail) und dem Kunden Bescheid geben. Der Kunde wurde gebeten, nicht erneut zu buchen.',
          '',
          `Package: ${a.pkgKey}, Termin: ${a.start} bis ${a.ende}, ${a.dauer} Tage, ${a.personen} Personen`,
          `Kunde: ${k.vorname} ${k.nachname}, ${k.email}, +${k.telefonVorwahl} ${k.telefon}`,
          `Vorgang: ${kennung}`,
        ].join('\n'),
      }),
    })
    console.log('planyo-buchen: Hinweismail', res.ok ? 'gesendet' : `fehlgeschlagen (${res.status})`)
  } catch (e) {
    console.error('planyo-buchen: Hinweismail nicht möglich', e?.message)
  }
}

const TEMPLATE = '$(online_payment_amount)|$(payment_form_url:$(online_payment_amount))'

// Planyo liefert Beträge formatiert: „€ 1.750,00“ (DE) bzw. „€1,750.00“ (EN)
export function betrag(text) {
  const t = String(text ?? '').replace(/[^\d.,-]/g, '')
  if (!t) return null
  const dez = Math.max(t.lastIndexOf(','), t.lastIndexOf('.'))
  const hatDezimal = dez >= 0 && t.length - dez - 1 <= 2
  const ganz = (hatDezimal ? t.slice(0, dez) : t).replace(/[.,]/g, '')
  const n = Number(hatDezimal ? `${ganz}.${t.slice(dez + 1)}` : ganz)
  return Number.isFinite(n) ? n : null
}

export default async (req, context) => {
  if (req.method !== 'POST') return jsonAntwort({ ok: false, error: 'Nur POST erlaubt' }, 405)
  let body
  try { body = await req.json() } catch { return jsonAntwort({ ok: false, error: 'Ungültige Anfrage' }, 400) }

  const lang = body.lang === 'en' ? 'en' : 'de'
  if (!KENNUNG.test(String(body.kennung || ''))) return jsonAntwort({ ok: false, error: 'Kennung fehlt' }, 400)
  const a = pruefeAuswahl(body.auswahl || {})
  if (a.fehler) return jsonAntwort({ ok: false, error: a.fehler }, 400)
  const k = pruefeKontakt(body.kontakt)
  if (k.fehler) return jsonAntwort({ ok: false, error: k.fehler }, 400)
  if (body.agb !== true) return jsonAntwort({ ok: false, error: 'AGB nicht bestätigt' }, 400)

  const rc = await pruefeRecaptcha(body.recaptcha, context?.ip, req.headers.get('host'))
  if (!rc.ok) {
    // Der Vorschau-Host (*.netlify.app) ist bei Google nicht eingetragen, dort gibt es nie ein gültiges Token.
    // Nur protokolliert wird ausschließlich dort UND nur gegen die Planyo-Sandbox (Freigabe Sebastian Bauer, 29.12.2026).
    const nurVorschau = istSandbox() && /\.netlify\.app$/.test(String(req.headers.get('host') || '').toLowerCase())
    const abweisen = recaptchaErzwingen() && !nurVorschau
    console.warn('planyo-buchen: reCAPTCHA', rc.grund, abweisen ? '→ abgewiesen' : '→ nur protokolliert')
    if (abweisen) return jsonAntwort({ ok: false, error: 'Sicherheitsprüfung fehlgeschlagen' }, 403)
  }

  // 2. Doppelte Anfrage?
  const store = speicher()
  const schluessel = `k-${body.kennung}`
  const vorher = await lies(store, schluessel)
  if (vorher?.ergebnis) return jsonAntwort({ ok: true, data: vorher.ergebnis, wiederholt: true })
  if (vorher?.unklar) {
    return jsonAntwort({ ok: false, error: UNKLAR[lang], unklar: true }, 409)
  }
  if (vorher?.seit && Date.now() - vorher.seit < SPERRE_MS) {
    return jsonAntwort({ ok: false, error: 'Diese Buchung wird gerade verarbeitet.', laeuft: true }, 409)
  }
  await store.setJSON(schluessel, { seit: Date.now() })

  // 3. Termin noch frei?
  try {
    const check = await planyoAufruf('can_make_reservation', {
      resource_id: a.pkg.resourceId, start_time: a.start, end_time: a.ende, quantity: a.personen,
    }, { lang })
    if (!(check.is_reservation_possible === true || check.is_reservation_possible === 'true' || check.is_reservation_possible === 1)) {
      await store.delete(schluessel)
      return jsonAntwort({ ok: false, error: check.reason || 'Termin nicht verfügbar', nichtVerfuegbar: true }, 409)
    }
  } catch (err) {
    await store.delete(schluessel)
    return jsonAntwort({ ok: false, error: err.message }, err instanceof PlanyoFehler && err.code === 'config' ? 500 : 502)
  }

  // 4. Buchung anlegen
  let reservierung
  try {
    reservierung = await planyoAufruf('make_reservation', {
      ...planyoParameter(a, lang),
      email: k.email, first_name: k.vorname, last_name: k.nachname,
      address: k.adresse, zip: k.plz, city: k.ort, country: k.land,
      phone_prefix: k.telefonVorwahl, phone_number: k.telefon,
      user_notes: k.anmerkungen,
      rental_prop_agreement: 'yes',
      rental_prop_captcha: 'website',
      refcode: String(body.refcode || `web-${a.pkgKey}`).replace(/[^\w.:/-]/g, '').slice(0, 100),
      send_notifications: process.env.PLANYO_NOTIFICATIONS === '0' ? 'false' : 'true',
      admin_mode: 'false',
    }, { lang, timeout: 25000 })
  } catch (err) {
    if (err instanceof PlanyoFehler && err.code === 'netz') {
      // Zeitüberschreitung/Netz: Planyo kann die Buchung trotzdem angelegt haben.
      // Sperre behalten, damit ein zweiter Klick keine Dublette erzeugt.
      console.error('planyo-buchen: Ausgang unklar (make_reservation)', body.kennung, a.pkgKey, a.start, k.email ? 'mit E-Mail' : '')
      await store.setJSON(schluessel, { seit: Date.now(), unklar: true })
      await meldeUnklar(a, k, body.kennung)
      return jsonAntwort({ ok: false, error: UNKLAR[lang], unklar: true }, 502)
    }
    await store.delete(schluessel)
    return jsonAntwort({ ok: false, error: err.message }, 422)
  }
  const reservationId = String(reservierung.reservation_id)
  const ergebnis = {
    reservationId, sandbox: istSandbox(), start: a.start, ende: a.ende, dauer: a.dauer, personen: a.personen,
    gesamt: Number(reservierung.total_price), anzahlung: null, zahlungsLink: null, waehrung: 'EUR', teilweise: false,
  }
  // Sofort sichern: bricht die Function in Schritt 5/6 ab, bekommt die Wiederholung
  // diese Buchung statt einer zweiten.
  await store.setJSON(schluessel, { seit: Date.now(), ergebnis: { ...ergebnis, teilweise: true } })

  // 5. Zusatzprodukte
  const produkte = Object.entries(a.produkte).filter(([, n]) => n > 0)
  if (produkte.length) {
    try {
      const p = { reservation_id: reservationId, recalculate_price: 'true' }
      for (const [id, n] of produkte) p[`product_${id}`] = n
      const r = await planyoAufruf('set_reservation_products', p, { lang })
      if (r?.new_price !== undefined) ergebnis.gesamt = Number(r.new_price)
    } catch (err) {
      console.error('planyo-buchen: Zusatzprodukte fehlgeschlagen', reservationId, err.message)
      ergebnis.teilweise = true
    }
  }

  // 6. Endpreis, Anzahlung, Zahlungslink
  try {
    const [daten, vorlage] = await Promise.all([
      planyoAufruf('get_reservation_data', { reservation_id: reservationId }, { lang }),
      planyoAufruf('process_template', { reservation_id: reservationId, template: TEMPLATE }, { lang }),
    ])
    if (daten?.total_price !== undefined) ergebnis.gesamt = Number(daten.total_price)
    const [anz, link] = String(vorlage ?? '').split('|')
    ergebnis.anzahlung = betrag(anz)
    ergebnis.zahlungsLink = /^https:\/\//.test(link || '') ? link.trim() : null
  } catch (err) {
    console.error('planyo-buchen: Daten nach Buchung fehlgeschlagen', reservationId, err.message)
    ergebnis.teilweise = true
  }

  await store.setJSON(schluessel, { seit: Date.now(), ergebnis })
  console.log('planyo-buchen: Buchung angelegt', reservationId, a.pkgKey, a.start, a.dauer, a.personen, ergebnis.gesamt)
  return jsonAntwort({ ok: true, data: ergebnis })
}
