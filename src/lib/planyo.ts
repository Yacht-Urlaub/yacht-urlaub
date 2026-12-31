/**
 * Zugriff auf Planyo aus dem Browser.
 *
 * Läuft immer über die Netlify-Function `planyo` (netlify/functions/planyo.mjs),
 * die den API-Key hält und nur freigegebene, lesende Methoden durchlässt.
 * Grundlage für das kommende Buchungsmodul.
 */
import type { Lang } from '../i18n'

export type PlanyoMethod =
  | 'api_test'
  | 'list_resources'
  | 'get_resource_info'
  | 'resource_search'
  | 'get_rental_price'
  | 'get_resource_usage'

export class PlanyoError extends Error {}

export async function planyo<T = unknown>(
  method: PlanyoMethod,
  params: Record<string, string | number> = {},
  lang: Lang = 'de',
): Promise<T> {
  const qs = new URLSearchParams({ method, lang })
  for (const [k, v] of Object.entries(params)) qs.set(k, String(v))

  let body: { ok: boolean; data?: T; error?: string }
  try {
    const res = await fetch(`/.netlify/functions/planyo?${qs}`)
    body = await res.json()
  } catch {
    throw new PlanyoError('Planyo nicht erreichbar')
  }
  if (!body.ok) throw new PlanyoError(body.error || 'Planyo-Fehler')
  return body.data as T
}

// ---------------------------------------------------------------------------
// Eigene Buchungsstrecke (Block 1): Kalender, Preis, Buchung.
// Die Functions liegen in netlify/functions/planyo-{kalender,preis,buchen}.mjs.
// ---------------------------------------------------------------------------

export type Dauer = 7 | 10 | 14
export type KalenderTag = Partial<Record<Dauer, { frei: number; preis: number }>>
export type Produkt = { id: number; name: string; beschreibung: string; preis: number; max: number; proPerson: boolean }
export type Kalender = {
  resourceId: number
  plaetze: number
  anzahlung: string | null
  dauern: Dauer[]
  produkte: Produkt[]
  tage: Record<string, KalenderTag>
}
export type Auswahl = {
  pkg: string
  start: string
  dauer: Dauer
  personen: number
  yacht: 'mono' | 'kat'
  extras: string[]
  kabinen: number
  route?: string | null
  gutschein?: string
  produkte: Record<number, number>
}
export type Preis = { reise: number; optionen: Record<string, number | null> }
export type Kontakt = {
  vorname: string; nachname: string; email: string; adresse: string; plz: string; ort: string
  land: string; telefonVorwahl: string; telefon: string; anmerkungen: string
}
export type Buchung = {
  reservationId: string; sandbox: boolean; start: string; ende: string; dauer: number; personen: number
  gesamt: number; anzahlung: number | null; zahlungsLink: string | null; waehrung: string; teilweise: boolean
}

async function holeJson<T>(url: string, init?: RequestInit): Promise<T> {
  let body: { ok: boolean; data?: T; error?: string }
  try {
    const res = await fetch(url, init)
    body = await res.json()
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') throw e
    throw new PlanyoError('Planyo nicht erreichbar')
  }
  if (!body.ok) throw new PlanyoError(body.error || 'Planyo-Fehler')
  return body.data as T
}

// Ein Aufruf je Package und Sprache pro Seitenaufruf (Package-Seite und Strecke teilen ihn)
const kalenderCache = new Map<string, Promise<Kalender>>()
export function ladeKalender(pkg: string, lang: Lang): Promise<Kalender> {
  const k = `${pkg}|${lang}`
  let p = kalenderCache.get(k)
  if (!p) {
    p = holeJson<Kalender>(`/.netlify/functions/planyo-kalender?${new URLSearchParams({ pkg, lang })}`)
    p.catch(() => kalenderCache.delete(k))
    kalenderCache.set(k, p)
  }
  return p
}

/** Günstigster Wochenpreis p.P. (7 Tage) über alle buchbaren Starttage, aus Planyo. */
export function abPreis(kal: Kalender): number | null {
  const preise = Object.values(kal.tage).map((t) => t[7]?.preis).filter((x): x is number => typeof x === 'number')
  return preise.length ? Math.min(...preise) : null
}

export function ladePreis(a: Auswahl, lang: Lang, signal?: AbortSignal, nurReise = false): Promise<Preis> {
  const qs = new URLSearchParams({
    pkg: a.pkg, start: a.start, dauer: String(a.dauer), personen: String(a.personen), yacht: a.yacht,
    extras: a.extras.join(','), kabinen: String(a.kabinen), lang,
  })
  if (a.route) qs.set('route', a.route)
  if (a.gutschein) qs.set('gutschein', a.gutschein)
  if (nurReise) qs.set('nur', 'reise')
  return holeJson<Preis>(`/.netlify/functions/planyo-preis?${qs}`, { signal })
}

export function buche(daten: {
  kennung: string; lang: Lang; auswahl: Auswahl; kontakt: Kontakt; agb: boolean; recaptcha: string | null; refcode?: string
}): Promise<Buchung> {
  return holeJson<Buchung>('/.netlify/functions/planyo-buchen', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(daten),
  })
}
