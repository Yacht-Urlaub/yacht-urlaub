/**
 * Engagement-Ereignisse fuer GA4 (nur nach Einwilligung). Doku: docs/analytics.md
 *
 * - scroll_depth     Scrolltiefe der Seite (25 / 50 / 75 / 90 %), je Seitenaufruf einmal pro Stufe
 * - form_start       erste Interaktion mit einem Formular (je Formular einmal)
 * - form_progress    ein Feld wurde ausgefuellt (je Feld einmal), nur der FELDNAME
 * - element_visible  Bereich mit data-track-visible="<name>" war zur Haelfte im Bild
 * - select_item      Klick auf Element mit data-select-item (Package-/Toernkacheln)
 *
 * Datenschutz: Es gehen nie Feldinhalte raus, nur Namen aus dem Code
 * (`name`-Attribut bzw. `id`) und Zaehler. Alle vier Ereignisse laufen NUR bei
 * gespeicherter Einwilligung ("accepted"); anders als page_view & Co. senden
 * sie auch keine cookielosen Signale (siehe trackConsentedEvent). Kein
 * Meta-Pixel-Gegenstueck.
 *
 * Alles haengt an document-Listenern bzw. einem Observer (ein Aufruf in
 * App.tsx), die Seiten selbst muessen nur data-Attribute setzen.
 */
import { trackConsentedEvent } from './analytics'

const SCROLL_STEPS = [25, 50, 75, 90]
// Seiten mit weniger scrollbarer Strecke (px) liefern keine sinnvolle Tiefe.
const MIN_SCROLL_RANGE = 300

function pathKey() {
  return window.location.pathname
}

/** Feldname sauber machen: nur a-z, 0-9, _ und - (nie Inhalte, nie Fliesstext). */
function clean(s: string | null | undefined, max = 40): string {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, max)
}

// ---------------------------------------------------------------- Scrolltiefe

function setupScrollDepth() {
  let path = pathKey()
  let since = 0 // Zeitpunkt des letzten Seitenwechsels
  let fired = new Set<number>()
  let ticking = false
  const check = () => {
    ticking = false
    if (pathKey() !== path) { path = pathKey(); fired = new Set(); since = performance.now() }
    // Nach einem Seitenwechsel springt die Seite erst nach oben (Uebergangsanimation,
    // ScrollToTop): die Scroll-Ereignisse in dieser Zeit stammen nicht vom Besucher.
    if (performance.now() - since < 800) return
    const doc = document.documentElement
    const range = doc.scrollHeight - window.innerHeight
    if (range < MIN_SCROLL_RANGE) return
    const pct = (window.scrollY / range) * 100
    for (const step of SCROLL_STEPS) {
      if (pct >= step && !fired.has(step)) {
        fired.add(step)
        trackConsentedEvent('scroll_depth', { percent_scrolled: step })
      }
    }
  }
  const onScroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(check)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}

// ------------------------------------------------------------------ Formulare

const startedForms = new WeakSet<HTMLFormElement>()
const doneFields = new WeakMap<HTMLFormElement, Set<string>>()

function fieldOf(t: EventTarget | null): { form: HTMLFormElement; el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement } | null {
  const el = (t as Element | null)?.closest?.('input, select, textarea') as HTMLInputElement | null
  if (!el) return null
  const type = (el as HTMLInputElement).type
  // Nie: versteckte Felder (Honeypot, Tokens), Passwoerter, Dateien, Absende-Buttons
  if (['hidden', 'password', 'file', 'submit', 'button', 'reset', 'image'].includes(type)) return null
  // Honeypots und andere fuer Menschen unsichtbare Felder
  if (el.closest('[data-track-ignore], [aria-hidden="true"]') || el.tabIndex === -1) return null
  const form = el.closest('form')
  return form ? { form, el } : null
}

function formName(form: HTMLFormElement): string {
  return clean(form.dataset.formName || form.id) || 'unbekannt'
}

function fieldName(form: HTMLFormElement, el: Element): string {
  const named = clean(el.getAttribute('name')) || clean(el.id)
  if (named) return named
  const all = Array.from(form.querySelectorAll('input, select, textarea'))
  return `feld_${all.indexOf(el) + 1}`
}

function isFilled(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): boolean {
  const type = (el as HTMLInputElement).type
  if (type === 'checkbox' || type === 'radio') return (el as HTMLInputElement).checked
  return el.value.trim().length > 0 // nur ein Ja/Nein, der Wert selbst wird nie gelesen weitergegeben
}

function markProgress(form: HTMLFormElement, el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  if (!isFilled(el)) return
  const name = fieldName(form, el)
  let done = doneFields.get(form)
  if (!done) { done = new Set(); doneFields.set(form, done) }
  if (done.has(name)) return
  done.add(name)
  trackConsentedEvent('form_progress', { form_name: formName(form), field_name: name, fields_completed: done.size })
}

function setupForms() {
  const onFocusIn = (e: FocusEvent) => {
    const f = fieldOf(e.target)
    if (!f || startedForms.has(f.form)) return
    startedForms.add(f.form)
    trackConsentedEvent('form_start', { form_name: formName(f.form), field_name: fieldName(f.form, f.el) })
  }
  // Textfelder: beim Verlassen; Auswahlfelder/Haken: sofort bei Aenderung
  const onFocusOut = (e: FocusEvent) => {
    const f = fieldOf(e.target)
    if (f) markProgress(f.form, f.el)
  }
  const onChange = (e: Event) => {
    const f = fieldOf(e.target)
    if (!f) return
    const type = (f.el as HTMLInputElement).type
    if (f.el.tagName === 'SELECT' || type === 'checkbox' || type === 'radio') {
      if (!startedForms.has(f.form)) { // z. B. Klick ohne vorheriges Fokus-Ereignis (Safari bei Checkbox/Radio)
        startedForms.add(f.form)
        trackConsentedEvent('form_start', { form_name: formName(f.form), field_name: fieldName(f.form, f.el) })
      }
      markProgress(f.form, f.el)
    }
  }
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)
  document.addEventListener('change', onChange)
  return () => {
    document.removeEventListener('focusin', onFocusIn)
    document.removeEventListener('focusout', onFocusOut)
    document.removeEventListener('change', onChange)
  }
}

// ------------------------------------------------------- Sichtbarkeit (Bereiche)

function setupVisible() {
  let path = pathKey()
  let fired = new Set<string>()
  const observed = new WeakSet<Element>()
  const io = new IntersectionObserver(entries => {
    if (pathKey() !== path) { path = pathKey(); fired = new Set() }
    for (const en of entries) {
      const el = en.target as HTMLElement
      const name = clean(el.dataset.trackVisible)
      if (!name || fired.has(name)) continue
      // Zur Haelfte im Bild; bei sehr hohen Bereichen genuegt die halbe Bildschirmhoehe
      const visible = en.intersectionRatio >= 0.5 || en.intersectionRect.height >= window.innerHeight * 0.5
      if (!visible) continue
      fired.add(name)
      io.unobserve(el)
      trackConsentedEvent('element_visible', { element_name: name })
    }
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] })

  const scan = () => {
    document.querySelectorAll('[data-track-visible]').forEach(el => {
      if (observed.has(el)) return
      observed.add(el)
      io.observe(el)
    })
  }
  scan()
  let queued = false
  const mo = new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; scan() })
  })
  mo.observe(document.body, { childList: true, subtree: true })
  return () => { mo.disconnect(); io.disconnect() }
}

// ----------------------------------------------------------- Kachel-Klicks

function onSelectClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest?.('[data-select-item]') as HTMLElement | null
  if (!el) return
  const { itemId, itemName, itemCategory, itemList } = el.dataset
  if (!itemId) return
  trackConsentedEvent('select_item', {
    item_list_name: itemList,
    items: [{ item_id: itemId, item_name: itemName, item_category: itemCategory }],
  })
}

/** data-Attribute fuer eine anklickbare Kachel (Spread in das <Link>/<a>). */
export function selectItemAttrs(list: string, id: string, name: string, category: string) {
  return {
    'data-select-item': '',
    'data-item-list': list,
    'data-item-id': id,
    'data-item-name': name,
    'data-item-category': category,
  }
}

/** Revier je Package-ID (sprachunabhaengig, wie die Urlaubsplaner-Reviere). */
export const PKG_CATEGORY: Record<string, string> = {
  dalmatien: 'kroatien',
  kornaten: 'kroatien',
  istrien: 'kroatien',
  griechenland: 'griechenland',
  'karibik-bvi': 'karibik',
  'karibik-grenadinen': 'karibik',
}

export function pkgCategory(id: string): string {
  return PKG_CATEGORY[id] ?? 'sonstiges'
}

/** Ein Aufruf aus App.tsx; gibt die Aufraeum-Funktion zurueck. */
export function initEngagement() {
  if (typeof window === 'undefined' || window.__PRERENDER__) return () => {}
  document.addEventListener('click', onSelectClick)
  const offs = [setupScrollDepth(), setupForms(), setupVisible()]
  return () => {
    document.removeEventListener('click', onSelectClick)
    offs.forEach(off => off())
  }
}
