/**
 * Meta-Pixel (Facebook/Instagram), nur mit Einwilligung. Doku: docs/analytics.md
 *
 * - Ohne Einwilligung wird fbevents.js gar nicht erst geladen und es gibt keinen
 *   einzigen fbq-Aufruf: kein Request an Meta, keine Cookies (_fbp/_fbc).
 * - "Alle akzeptieren" -> enableMetaPixel(): Skript laden, init, PageView.
 *   Gespeicherte Einwilligung wird beim naechsten Besuch ueber initMetaPixel()
 *   (aus analytics.ts) wieder angewendet.
 * - Widerruf ("Cookie-Einstellungen" -> "Nur notwendige"): disableMetaPixel()
 *   ruft fbq('consent','revoke'), stoppt alle weiteren Ereignisse und loescht
 *   _fbp/_fbc.
 * - Jedes Ereignis bekommt eine eventID (UUID). Sie wird als 4. Argument von
 *   fbq('track') mitgesendet, damit eine spaetere Conversions API dieselben
 *   Ereignisse mit derselben event_id melden kann, ohne doppelt zu zaehlen.
 * - Die Zuordnung GA4-Ereignis -> Meta-Ereignis steht in META_EVENTS; so bleiben
 *   die Aufrufstellen (sendForm, Buchen-Buttons, Kontakt-Klicks) unveraendert.
 * - Automatische Ereigniserkennung (autoConfig: Button-Klicks, Seiten-Metadaten)
 *   ist aus: es sollen nur die hier definierten Ereignisse gesendet werden.
 */
import { getConsent } from './consent'

export const META_PIXEL_ID = '934962698069526'

type Fbq = {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[]
  loaded: boolean
  version: string
  push: Fbq
}
declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

let scriptLoaded = false
// true = Einwilligung liegt vor, Ereignisse duerfen gesendet werden
let active = false
// Nach einem Widerruf im selben Seitenaufruf muss beim erneuten Zustimmen nur
// consent=grant gesetzt werden (init/Skript existieren schon).
let revoked = false

function loadScript() {
  // Standard-Loader von Meta, lesbar ausgeschrieben (identisches Verhalten).
  if (window.fbq) return
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args)
    else n.queue.push(args)
  } as Fbq
  n.queue = []
  n.loaded = true
  n.version = '2.0'
  n.push = n
  window.fbq = n
  if (!window._fbq) window._fbq = n
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(s)
}

function newEventId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {
    // ignorieren, Fallback unten
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

function load() {
  if (typeof window === 'undefined' || window.__PRERENDER__) return
  if (!scriptLoaded) {
    scriptLoaded = true
    loadScript()
    window.fbq!('set', 'autoConfig', false, META_PIXEL_ID)
    window.fbq!('init', META_PIXEL_ID)
  } else if (revoked) {
    window.fbq!('consent', 'grant')
  }
  revoked = false
  active = true
}

/** Beim App-Start: nur laden, wenn schon frueher zugestimmt wurde. */
export function initMetaPixel() {
  if (getConsent() === 'accepted') load()
}

/** Direkt nach "Alle akzeptieren": laden; PageView der aktuellen Seite meldet analytics.ts. */
export function enableMetaPixel() {
  load()
}

// Meta-Cookies beim Widerruf entfernen (_fbp wird auf der Hauptdomain gesetzt).
function deleteMetaCookies() {
  const host = window.location.hostname
  const parent = host.replace(/^www\./, '')
  const domains = [undefined, host, `.${host}`, `.${parent}`]
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim()
    if (!/^(_fbp|_fbc)$/.test(name)) continue
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`
    }
  }
}

/** Widerruf ("Nur notwendige"): Einwilligung entziehen, Ereignisse stoppen, Cookies weg. */
export function disableMetaPixel() {
  if (typeof window === 'undefined') return
  active = false
  // Ohne geladenes Pixel gibt es nichts zu widerrufen und es darf auch kein fbq-Aufruf passieren.
  if (scriptLoaded && window.fbq) {
    window.fbq('consent', 'revoke')
    revoked = true
  }
  deleteMetaCookies()
}

// GA4-Ereignis -> Meta-Ereignis (+ Parametern). custom: true = Meta-Custom-Event (trackCustom),
// sonst Standardereignis. null = fuer diesen Aufruf kein Meta-Ereignis (Doppelzaehlung vermeiden).
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : undefined)
const opt = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))
type MetaMap = { name: string; params: Record<string, unknown>; custom?: boolean }
const META_EVENTS: Record<string, (p: Record<string, unknown>) => MetaMap | null> = {
  // Urlaubsplaner: Lead kommt von planner_submit (mit Revier), nicht zusaetzlich von sendForm
  generate_lead: p => (p.form_name === 'urlaubsplaner' ? null : { name: 'Lead', params: { content_name: p.form_name } }),
  contact_click: p => ({ name: 'Contact', params: { content_category: p.method } }),
  booking_start: p => {
    const value = num(p.value)
    return {
      name: 'InitiateCheckout',
      params: { ...(value !== undefined ? { value } : {}), currency: 'EUR', content_name: p.package_name },
    }
  },
  // Package-Seite aufgerufen (Remarketing, Optimierung auf Interesse)
  view_item: p => {
    const it = Array.isArray(p.items) ? (p.items[0] as Record<string, unknown> | undefined) : undefined
    return { name: 'ViewContent', params: opt({ content_type: 'product', content_ids: it?.item_id ? [it.item_id] : undefined, content_name: it?.item_name }) }
  },
  // Abgeschlossene Direktbuchung (Buchungsstrecke, nicht Sandbox). Keine Kundendaten.
  purchase: p => {
    const value = num(p.value)
    const it = Array.isArray(p.items) ? (p.items[0] as Record<string, unknown> | undefined) : undefined
    return {
      name: 'Purchase',
      params: opt({ value: value ?? 0, currency: 'EUR', content_type: 'product', content_ids: it?.item_id ? [it.item_id] : undefined, content_name: it?.item_name, num_items: num(it?.quantity) }),
    }
  },
  planner_start: () => ({ name: 'PlannerStart', params: {}, custom: true }),
  planner_step: p => ({ name: 'PlannerStep', params: opt({ step_number: p.step_number, step_name: p.step_name, destination: p.destination }), custom: true }),
  planner_yacht_select: p => ({ name: 'PlannerYachtSelect', params: opt({ yacht_model: p.yacht_model, destination: p.destination }), custom: true }),
  planner_submit: p => ({ name: 'Lead', params: opt({ content_name: 'urlaubsplaner', content_category: p.destination, yacht_model: p.yacht_model }) }),
}

/** PageView (bei jedem SPA-Seitenwechsel). Gibt die eventID zurueck (oder undefined ohne Einwilligung). */
export function trackMetaPageView(): string | undefined {
  if (!active || !window.fbq) return undefined
  const eventID = newEventId()
  window.fbq('track', 'PageView', {}, { eventID })
  sendeCapi('PageView', eventID, {})
  return eventID
}

// --- Conversions API (netlify/functions/meta-capi.mjs) ---------------------------------------
// Jedes Pixel-Ereignis geht mit derselben eventID zusaetzlich an die eigene Function, die es
// serverseitig an Meta weitergibt (Meta dedupliziert). Nur bei Einwilligung (Aufrufer pruefen
// `active`). Kontaktdaten (nur Lead/Purchase) gibt setMetaNutzerdaten() vorher mit; sie gehen im
// Klartext nur an die eigene Function und werden dort gehasht, nie an GA4.
type Nutzerdaten = { em?: string; ph?: string; fn?: string; ln?: string; country?: string }
let wartendeNutzerdaten: Nutzerdaten | null = null

/** Kontaktdaten fuer das naechste Lead-/Purchase-Ereignis (einmalig verwendet). */
export function setMetaNutzerdaten(u: Nutzerdaten | null) {
  wartendeNutzerdaten = active ? u : null // ohne Einwilligung nichts vorhalten
}

function cookie(name: string): string | undefined {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return m ? decodeURIComponent(m[1]) : undefined
}

function fbcWert(): string | undefined {
  const c = cookie('_fbc')
  if (c) return c
  const id = new URLSearchParams(window.location.search).get('fbclid')
  return id ? `fb.1.${Date.now()}.${id}` : undefined
}

function sendeCapi(name: string, eventID: string, params: Record<string, unknown>) {
  try {
    const user = name === 'Lead' || name === 'Purchase' ? wartendeNutzerdaten : null
    if (user) wartendeNutzerdaten = null
    const body = JSON.stringify({
      event_name: name, event_id: eventID, event_source_url: window.location.href,
      custom_data: params, fbp: cookie('_fbp'), fbc: fbcWert(), user: user ?? undefined,
    })
    void fetch('/.netlify/functions/meta-capi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {})
  } catch {
    // Messung darf die Seite nie stoeren
  }
}

// view_item vor der Einwilligung merken: Wer per Anzeige auf einer Package-Seite landet, stimmt erst
// danach zu. enableAnalytics() sendet es dann nach dem PageView nach (nur, wenn die Seite noch dieselbe ist).
let wartendesViewItem: { params: Record<string, unknown>; pfad: string } | null = null

/** Meta-Gegenstueck zu einem GA4-Ereignis senden (falls es eines gibt). Gibt die eventID zurueck. */
export function trackMetaEvent(gaName: string, params: Record<string, unknown> = {}): string | undefined {
  if (gaName === 'view_item' && (!active || !window.fbq)) {
    wartendesViewItem = { params, pfad: window.location.pathname }
    return undefined
  }
  if (!active || !window.fbq) return undefined
  const map = META_EVENTS[gaName]
  if (!map) return undefined
  const mapped = map(params)
  if (!mapped) return undefined
  const eventID = newEventId()
  window.fbq(mapped.custom ? 'trackCustom' : 'track', mapped.name, mapped.params, { eventID })
  sendeCapi(mapped.name, eventID, mapped.params)
  return eventID
}

/** Direkt nach der Einwilligung: gemerktes view_item der aktuellen Seite nachsenden. */
export function flushWartendeMetaEvents() {
  const w = wartendesViewItem
  wartendesViewItem = null
  if (w && w.pfad === window.location.pathname) trackMetaEvent('view_item', w.params)
}
