// Netlify Function: Webhooks (Notification Callbacks) von Planyo empfangen.
//
// Planyo ruft diese Adresse bei Ereignissen auf (siehe Planyo-FAQ Q222):
//   POST /.netlify/functions/planyo-webhook?token=<PLANYO_WEBHOOK_TOKEN>&ppp_payload=json
//
// Einrichten (einmalig je Ereignis, in Planyo unter Einstellungen →
// Benachrichtigungen → Notification Callbacks oder per API
// add_notification_callback): new_verified_reservation, reservation_confirmed,
// reservation_payment_received, reservation_admin_canceled,
// reservation_user_canceled, reservation_auto_canceled.
//
// Sicherheit: Planyo signiert Webhooks nicht. Deshalb
//   1. geheimes Token in der Callback-Adresse (PLANYO_WEBHOOK_TOKEN), und
//   2. der Inhalt wird nicht geglaubt: Die Function fragt die Buchung mit der
//      gemeldeten ID selbst bei Planyo ab (get_reservation_data) und arbeitet
//      nur mit diesen Daten.
//
// Wirkung:
//   - Mail ans Büro (Resend) für Buchungen aus der eigenen Buchungsstrecke
//     (refcode beginnt mit "web-") bzw. mit WEBHOOK_ALLE=1 für alle Buchungen.
//     Empfänger: BUCHUNG_MAIL_TO, sonst CONTACT_TO.
//   - Ereignis wird ohne Kundendaten gespeichert (Netlify Blobs "planyo-ereignisse"),
//     Grundlage für die serverseitige Conversion-Messung in Block 2.
//   - Planyo wiederholt Aufrufe: gleiche Ereignisse werden nur einmal verarbeitet.
//
// Antwortet mit 200, wenn das Ereignis verarbeitet (oder bewusst ignoriert) ist,
// sonst 503, damit Planyo es erneut schickt (z. B. wenn die Büro-Mail scheiterte).

import { timingSafeEqual } from 'node:crypto'
import { getStore } from '@netlify/blobs'
import { planyoAufruf, istSandbox } from '../lib/planyo-api.mjs'
import { PACKAGES } from '../lib/packages.mjs'

export const EREIGNISSE = {
  new_verified_reservation: { de: 'Neue Buchung', art: 'buchung' },
  reservation_confirmed: { de: 'Buchung bestätigt', art: 'bestaetigt' },
  reservation_payment_received: { de: 'Zahlung eingegangen', art: 'zahlung' },
  reservation_admin_canceled: { de: 'Storniert (durch Büro)', art: 'storno' },
  reservation_user_canceled: { de: 'Storniert (durch Kunden)', art: 'storno' },
  reservation_auto_canceled: { de: 'Automatisch storniert', art: 'storno' },
}

const lokal = new Map()
function speicher() {
  try {
    return getStore('planyo-ereignisse')
  } catch {
    return {
      get: async (k) => lokal.get(k) ?? null,
      setJSON: async (k, v) => void lokal.set(k, v),
    }
  }
}

function tokenOk(gegeben) {
  const soll = process.env.PLANYO_WEBHOOK_TOKEN || ''
  if (soll.length < 16 || typeof gegeben !== 'string') return false
  const a = Buffer.from(gegeben), b = Buffer.from(soll)
  return a.length === b.length && timingSafeEqual(a, b)
}

async function liesDaten(req) {
  const typ = req.headers.get('content-type') || ''
  const text = await req.text()
  if (typ.includes('json') || text.trim().startsWith('{')) {
    try { return JSON.parse(text) } catch { return {} }
  }
  return Object.fromEntries(new URLSearchParams(text))
}

const eur = (n) => new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR' }).format(Number(n) || 0)
const tag = (s) => String(s || '').slice(0, 10).split('-').reverse().join('.')
// Planyo speichert das Ende als letzte Nacht 23:59; Abreisetag ist der Folgetag
export function abreise(s) {
  const t = String(s || '')
  if (!/ 23:59/.test(t)) return t.slice(0, 10)
  return new Date(Date.parse(t.slice(0, 10) + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10)
}

export function mailText({ ereignis, id, d, pkgName, refcode, zahlung }) {
  const zeilen = [
    `${ereignis.de}: ${pkgName}`,
    '',
    `Buchungsnummer: ${id}`,
    `Termin: ${tag(d.start_time)} – ${tag(abreise(d.end_time))}`,
    `Personen: ${d.quantity}`,
    `Gesamtpreis: ${eur(d.total_price)}`,
    `Bezahlt: ${eur(d.amount_paid)}`,
  ]
  if (zahlung) zeilen.push(`Diese Zahlung: ${eur(zahlung)}`)
  zeilen.push(
    '',
    `Kunde: ${[d.first_name, d.last_name].filter(Boolean).join(' ')}`,
    `E-Mail: ${d.email || '–'}`,
    `Telefon: ${d.phone_number || d.mobile_number || '–'}`,
    `Herkunft: ${refcode || 'unbekannt'}`,
  )
  if (d.user_notes) zeilen.push('', `Anmerkungen: ${d.user_notes}`)
  zeilen.push('', 'Details in Planyo unter Reservierungen → Buchungsnummer.')
  return zeilen.join('\n')
}

async function sendeMail(betreff, text, antwortAn) {
  const apiKey = process.env.RESEND_API_KEY
  const an = process.env.BUCHUNG_MAIL_TO || process.env.CONTACT_TO
  if (!apiKey || !an) { console.error('planyo-webhook: keine Mail (RESEND_API_KEY/BUCHUNG_MAIL_TO fehlt)'); return false }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'Yacht-Urlaub Kontakt <kontakt@yacht-urlaub.net>',
      to: an.split(',').map((x) => x.trim()).filter(Boolean),
      reply_to: antwortAn || undefined,
      subject: betreff,
      text,
    }),
  })
  console.log('planyo-webhook: Mail', res.ok ? 'gesendet' : `fehlgeschlagen (${res.status})`)
  return res.ok
}

export default async (req) => {
  const url = new URL(req.url)
  if (req.method !== 'POST') return new Response('Nur POST', { status: 405 })
  if (!tokenOk(url.searchParams.get('token'))) return new Response('Nicht erlaubt', { status: 403 })

  const daten = await liesDaten(req)
  const typ = String(daten.notification_type || '')
  const ereignis = EREIGNISSE[typ]
  const id = String(daten.reservation || daten.reservation_id || '')
  if (!ereignis || !/^\d{1,12}$/.test(id)) {
    console.log('planyo-webhook: ignoriert', typ || '(ohne Typ)', id)
    return new Response('ok')
  }

  const store = speicher()
  const schluessel = `${id}-${typ}-${daten.payment_time || ''}`
  const vorher = await store.get(schluessel)
  const vorherDaten = typeof vorher === 'string' ? JSON.parse(vorher) : vorher
  if (vorherDaten && vorherDaten.mail !== 'offen') return new Response('ok (bereits verarbeitet)')

  try {
    // Nicht dem Inhalt glauben: Buchung selbst bei Planyo abfragen
    const [d, refcode] = await Promise.all([
      planyoAufruf('get_reservation_data', { reservation_id: id }),
      planyoAufruf('process_template', { reservation_id: id, template: '$(refcode)' }).catch(() => ''),
    ])
    const rid = Number(d.resource_id)
    const pkgKey = Object.keys(PACKAGES).find((k) => PACKAGES[k].resourceId === rid) || null
    const ausWebsite = /^web-/.test(String(refcode || ''))
    const mailNoetig = ausWebsite || process.env.WEBHOOK_ALLE === '1'

    const eintrag = {
      zeit: new Date().toISOString(), typ, art: ereignis.art, reservationId: id, resourceId: rid, pkg: pkgKey,
      refcode: String(refcode || ''), gesamt: Number(d.total_price) || 0, bezahlt: Number(d.amount_paid) || 0,
      zahlung: daten.payment_amount ? Number(daten.payment_amount) : null, status: Number(d.status), sandbox: istSandbox(),
      mail: mailNoetig ? 'offen' : 'keine',
    }
    await store.setJSON(schluessel, eintrag)

    if (mailNoetig) {
      const pkgName = d.name || (pkgKey ? pkgKey : `Ressource ${rid}`)
      const betreff = `${istSandbox() ? '[TEST] ' : ''}${ereignis.de}: ${pkgName}, ${tag(d.start_time)}, ${d.quantity} Pers. (Nr. ${id})`
      const gesendet = await sendeMail(betreff, mailText({ ereignis, id, d, pkgName, refcode, zahlung: daten.payment_amount }), d.email).catch((e) => {
        console.error('planyo-webhook: Mail-Fehler', e?.message)
        return false
      })
      if (!gesendet) {
        // Eintrag bleibt „offen“: Planyos Wiederholung versucht die Mail erneut
        return new Response('Mail nicht gesendet', { status: 503 })
      }
      await store.setJSON(schluessel, { ...eintrag, mail: 'gesendet' })
    }
    console.log('planyo-webhook: verarbeitet', typ, id, pkgKey || rid, ausWebsite ? 'Website' : 'andere Quelle')
  } catch (err) {
    console.error('planyo-webhook: Fehler', typ, id, err?.message)
    return new Response('Fehler', { status: 503 })
  }
  return new Response('ok')
}
