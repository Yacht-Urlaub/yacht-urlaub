// Netlify Function: Preis einer Auswahl, so wie Planyo ihn rechnet.
//
// GET /.netlify/functions/planyo-preis?pkg=dalmatien&start=2027-06-05&dauer=7
//     &personen=6&yacht=mono|kat&extras=Comfort_Package,Bord_Service&kabinen=0
//     &gutschein=CODE&lang=de[&nur=reise]
//   nur=reise: nur den Gesamtpreis (1 Planyo-Aufruf statt bis zu 7), für Schritt 1
//
// Antwort: { ok, data: { reise, optionen } }
//   reise     Gesamtpreis ohne Zusatzprodukte (get_rental_price mit allen Feldern)
//   optionen  Preiswirkung jeder Option bei der aktuellen Auswahl:
//             { Comfort_Package: 360, kat: 2100, kabine: 550, … } bzw. null,
//             wenn Planyo die Option für diesen Termin nicht zulässt
//             (z. B. Spritpauschale, seit sie im Comfort-Package steckt).
// Zusatzprodukte haben Festpreise und kommen aus planyo-kalender.

import { planyoAufruf, jsonAntwort, PlanyoFehler } from '../lib/planyo-api.mjs'
import { pruefeAuswahl, planyoParameter } from '../lib/auswahl.mjs'

const preis = async (params, lang) => Number((await planyoAufruf('get_rental_price', params, { lang })).total)

// Einfache Bremse je IP und Function-Instanz (kein exaktes Limit): schützt das
// gemeinsame Planyo-Kontingent und verhindert das Durchprobieren von Gutscheinen.
const zugriffe = new Map() // ip → { t, n, codes:Set }
function gebremst(ip, gutschein) {
  if (!ip) return false
  const jetzt = Date.now()
  let z = zugriffe.get(ip)
  if (!z || jetzt - z.t > 10 * 60 * 1000) { z = { t: jetzt, n: 0, codes: new Set() }; zugriffe.set(ip, z) }
  z.n++
  if (gutschein) z.codes.add(gutschein)
  if (zugriffe.size > 5000) zugriffe.clear()
  return z.n > 150 || z.codes.size > 8
}

export default async (req, context) => {
  if (req.method !== 'GET') return jsonAntwort({ ok: false, error: 'Nur GET erlaubt' }, 405)
  const url = new URL(req.url)
  if (gebremst(context?.ip, url.searchParams.get('gutschein'))) {
    return jsonAntwort({ ok: false, error: url.searchParams.get('lang') === 'en' ? 'Too many requests, please try again in a few minutes.' : 'Zu viele Anfragen, bitte in ein paar Minuten erneut versuchen.' }, 429)
  }
  const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'de'
  const a = pruefeAuswahl(url.searchParams)
  if (a.fehler) return jsonAntwort({ ok: false, error: a.fehler }, 400)

  let reise
  try {
    reise = await preis(planyoParameter(a, lang), lang)
  } catch (err) {
    // Typisch: ungültiger Gutschein oder nicht buchbarer Termin. Planyo-Text weitergeben.
    const status = err instanceof PlanyoFehler && err.code === 'config' ? 500 : 422
    return jsonAntwort({ ok: false, error: err.message }, status)
  }

  if (url.searchParams.get('nur') === 'reise') {
    return jsonAntwort({ ok: true, data: { reise, optionen: {} } }, 200, 'public, max-age=0, s-maxage=300')
  }

  // Preiswirkung jeder Option: Auswahl mit bzw. ohne diese Option rechnen lassen
  const optionen = {}
  const varianten = [
    ...a.pkg.extras.map((e) => [e, a.extras.includes(e) ? { ohne: e } : { mit: e }, a.extras.includes(e)]),
    ['kat', a.yacht === 'kat' ? { ohne: 'kat' } : { mit: 'kat' }, a.yacht === 'kat'],
  ]
  if (a.kabinen < Math.min(5, a.personen)) varianten.push(['kabine', { mit: 'kabine' }, false])
  await Promise.all(varianten.map(async ([name, variante, gewaehlt]) => {
    try {
      const p = await preis(planyoParameter(a, lang, variante), lang)
      optionen[name] = Math.round((gewaehlt ? reise - p : p - reise) * 100) / 100
    } catch (err) {
      // null = Planyo lehnt die (nicht gewählte) Option ab → wird ausgeblendet.
      // Netz-/Limit-Fehler oder Fehler beim Abwählen: Wert offen lassen (Anzeige „…“),
      // nie eine Auswahl des Kunden deshalb entfernen.
      const abgelehnt = !gewaehlt && err instanceof PlanyoFehler && typeof err.code === 'number' && !/limit/i.test(err.message)
      if (abgelehnt) optionen[name] = null
    }
  }))

  return jsonAntwort({ ok: true, data: { reise, optionen } }, 200, 'public, max-age=0, s-maxage=300')
}
