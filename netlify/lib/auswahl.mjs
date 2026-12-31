// Prüft und übersetzt eine Auswahl aus der Buchungsstrecke in Planyo-Parameter.
// Wird von planyo-preis (Anzeige) und planyo-buchen (Buchung) gemeinsam genutzt,
// damit angezeigter und gebuchter Preis aus exakt denselben Parametern entstehen.

import { PACKAGES, DAUERN, MAX_PERSONEN, MAX_EINZELKABINEN } from './packages.mjs'

const DATUM = /^\d{4}-\d{2}-\d{2}$/
const TAG = 86400000
export const KAT = 'Segel-Katamaran'
export const MONO = 'Monohull/Einrumpfyacht'

// quelle: URLSearchParams oder Objekt mit pkg, start, dauer, personen, yacht,
// extras (kommagetrennt bzw. Array), kabinen, route, gutschein, produkte {id: n}
export function pruefeAuswahl(quelle) {
  const get = (k) => (quelle instanceof URLSearchParams ? quelle.get(k) : quelle[k])
  const pkgKey = String(get('pkg') || '')
  const pkg = PACKAGES[pkgKey]
  if (!pkg) return { fehler: 'Unbekanntes Package' }
  const start = String(get('start') || '')
  if (!DATUM.test(start)) return { fehler: 'Ungültiges Startdatum' }
  const dauer = Number(get('dauer'))
  if (!DAUERN.includes(dauer)) return { fehler: 'Ungültige Dauer' }
  const personen = Number(get('personen'))
  if (!Number.isInteger(personen) || personen < 1 || personen > MAX_PERSONEN) return { fehler: 'Ungültige Personenzahl' }
  const yacht = get('yacht') === 'kat' && !pkg.nurMono ? 'kat' : 'mono'
  let extras = get('extras') || []
  if (typeof extras === 'string') extras = extras ? extras.split(',') : []
  if (!extras.every((e) => pkg.extras.includes(e))) return { fehler: 'Unbekanntes Extra' }
  const kabinen = Number(get('kabinen') || 0)
  if (!Number.isInteger(kabinen) || kabinen < 0 || kabinen > Math.min(MAX_EINZELKABINEN, personen)) return { fehler: 'Ungültige Zahl Einzelkabinen' }
  const route = get('route') ? String(get('route')) : null
  if (pkg.routen ? !pkg.routen.includes(route) : route) return { fehler: 'Ungültige Route' }
  const gutschein = String(get('gutschein') || '').trim()
  if (gutschein && !/^[A-Za-z0-9_-]{2,40}$/.test(gutschein)) return { fehler: 'Ungültiger Gutscheincode' }
  let produkte = get('produkte') || {}
  if (typeof produkte === 'string') {
    produkte = Object.fromEntries(produkte.split(',').filter(Boolean).map((x) => x.split(':').map(Number)))
  }
  for (const [id, n] of Object.entries(produkte)) {
    if (!pkg.produkte.includes(Number(id)) || !Number.isInteger(n) || n < 0 || n > 5) return { fehler: 'Ungültiges Zusatzprodukt' }
  }
  const ende = new Date(new Date(start + 'T00:00:00Z').getTime() + dauer * TAG).toISOString().slice(0, 10)
  return { pkgKey, pkg, start, ende, dauer, personen, yacht, extras: [...new Set(extras)].sort(), kabinen, route, gutschein, produkte }
}

// Planyo-Parameter für get_rental_price / make_reservation
// rental_duration_text immer „N Tage“ (Name der Dauer in Planyo), auch auf Englisch:
// „10 Days“ erkennt Planyo nicht, dann fehlt der 10-Tage-Abzug (geprüft 06.12.2026).
export function planyoParameter(a, lang = 'de', { ohne = null, mit = null } = {}) {
  const p = {
    resource_id: a.pkg.resourceId,
    start_time: a.start,
    end_time: a.ende,
    quantity: a.personen,
    rental_duration_text: `${a.dauer} Tage`,
    rental_prop_Yacht_Typ: a.yacht === 'kat' ? KAT : MONO,
  }
  for (const e of a.extras) if (e !== ohne) p[`rental_prop_${e}`] = 'yes'
  if (mit && mit !== 'kat' && mit !== 'kabine') p[`rental_prop_${mit}`] = 'yes'
  if (mit === 'kat') p.rental_prop_Yacht_Typ = KAT
  if (ohne === 'kat') p.rental_prop_Yacht_Typ = MONO
  const kabinen = a.kabinen + (mit === 'kabine' ? 1 : 0)
  if (kabinen) p.rental_prop_Einzelkabine_n_ = kabinen
  if (a.route) p.rental_prop_Route = a.route
  if (a.gutschein) p.rental_prop_Voucher = a.gutschein
  return p
}
