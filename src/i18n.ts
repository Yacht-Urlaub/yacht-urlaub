// Zentrale i18n: Sprache, Routen-Mapping DE↔EN, UI-Wörterbuch
import { createContext, useContext } from 'react'

export type Lang = 'de' | 'en'

export const LanguageContext = createContext<Lang>('de')
export const useLang = () => useContext(LanguageContext)

/* ==========================================================================
 * Zwei Domains, eine Anwendung
 *
 * Deutsch laeuft auf yacht-urlaub.net, Englisch auf yacht-holiday.net.
 * Intern behaelt die Anwendung durchgehend die Pfade mit /en-Praefix
 * ("interner Pfad"). Auf der englischen Domain faellt dieses Praefix in der
 * Adresszeile weg ("Href-Pfad"), damit die ueber Jahre etablierten Adressen
 * von yacht-holiday.net unveraendert bleiben: /cruises, /destinations/croatia,
 * /yachts und so weiter.
 *
 *   interner Pfad   /en/cruises   <-- Routen, routePairs, canonicalPath
 *   Href-Pfad       /cruises      <-- Adresszeile auf der EN-Domain
 *
 * toInternal() und toHref() rechnen zwischen beiden um. Alles andere im
 * Code arbeitet weiter mit internen Pfaden und muss davon nichts wissen.
 * ========================================================================== */

export const BASE_DE = 'https://www.yacht-urlaub.net'
export const BASE_EN = 'https://www.yacht-holiday.net'

/** Kontaktadresse je Sprache. Der englische Auftritt nennt seit Jahren
 *  office@yacht-holiday.net — diese Adresse steht in der alten Korrespondenz
 *  und bleibt deshalb auf der englischen Domain stehen. Gilt auch fuer die
 *  Rechtstexte: Impressum, Datenschutz und AGB nennen dieselbe Firma, und ein
 *  englischer Leser soll nicht an eine Adresse verwiesen werden, die sonst
 *  nirgends auf seiner Sprachfassung steht. */
export const MAIL: Record<Lang, string> = {
  de: 'info@yacht-urlaub.net',
  en: 'office@yacht-holiday.net',
}

/** Hosts, die den englischen Auftritt ausliefern.
 *
 *  en-test.yacht-urlaub.net  Testhost bei Netlify — damit laesst sich der
 *                            englische Betrieb pruefen, bevor die echte
 *                            Domain umgezogen ist.
 *  en.localhost              lokal: "npm run dev" oder "vite preview" unter
 *                            http://en.localhost:PORT aufrufen, dann laeuft
 *                            die Anwendung im englischen Modus. */
export const EN_HOSTS = [
  'yacht-holiday.net',
  'www.yacht-holiday.net',
  'en-test.yacht-urlaub.net',
  'en.localhost',
]

export function isEnHost(hostname?: string): boolean {
  const h = hostname ?? (typeof window === 'undefined' ? '' : window.location.hostname)
  return EN_HOSTS.includes(h) || (hostname === undefined && vorschauEnglisch())
}

/** Netlify-Vorschau (und lokal): beide Sprachen auf einem Host, nie auf den Live-Domains */
const istVorschau = () => typeof window !== 'undefined' && !window.__PRERENDER__
  && /(\.netlify\.app|^localhost)$/.test(window.location.hostname)

/** Englisch auf der Vorschau: eindeutige Adressen entscheiden selbst, sonst ?sprache=en|de (gemerkt je Tab).
 *  Einmal je Seitenaufruf bestimmt, der Sprachwechsel laedt die Seite neu. */
let vorschauEn: boolean | undefined
function vorschauEnglisch(): boolean {
  if (!istVorschau()) return false
  if (vorschauEn !== undefined) return vorschauEn
  const pfad = window.location.pathname.replace(/(.)\/+$/, '$1')
  const wunsch = new URLSearchParams(window.location.search).get('sprache')
  const nurDe = pfad.startsWith('/packages/') || routePairs.some(([de, en]) => de === pfad && stripEn(en) !== pfad)
  const nurEn = routePairs.some(([de, en]) => stripEn(en) === pfad && de !== pfad)
  let gemerkt: string | null = null
  try {
    if (wunsch === 'en' || wunsch === 'de') sessionStorage.setItem('yu_sprache', wunsch)
    gemerkt = sessionStorage.getItem('yu_sprache')
  } catch { /* Speicher gesperrt */ }
  vorschauEn = nurEn || (!nurDe && (wunsch ?? gemerkt) === 'en')
  return vorschauEn
}

/** Adresszeile → interner Pfad (auf der EN-Domain wird /en ergaenzt).
 *  Schrägstrich am Ende zuerst entfernen — sonst matcht z. B. "/kabinen/"
 *  keinen Eintrag in routePairs (die alle ohne abschließenden Slash
 *  gespeichert sind), und die Sprachumschaltung landet faelschlich auf
 *  der Startseite statt auf dem Gegenstueck der aktuellen Seite. */
export function toInternal(pathname: string): string {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (!isEnHost()) return path
  if (path === '/' || path === '') return '/en'
  return path.startsWith('/en/') || path === '/en' ? path : `/en${path}`
}

/** Interner Pfad → Adresszeile (auf der EN-Domain faellt /en weg) */
export function toHref(pathname: string): string {
  if (!isEnHost()) return pathname
  return stripEn(pathname)
}

/** Haengt den abschliessenden Schraegstrich an (Query und #Anker bleiben erhalten).
 *  Eine URL-Form fuer alles: Netlify liefert die vorgerenderten Seiten als
 *  Verzeichnis-Index aus und leitet /pfad auf /pfad/ weiter. Canonical, hreflang,
 *  Sitemap und interne Links verwenden deshalb durchgehend die Form MIT Slash,
 *  sonst zeigen sie auf eine Weiterleitung. Dateien (".pdf", ".jpg") bleiben
 *  unveraendert, ebenso reine Anker ("#buchen"). */
export function withSlash(href: string): string {
  const m = href.match(/^([^?#]*)(.*)$/)
  const path = m ? m[1] : href
  const rest = m ? m[2] : ''
  if (!path || path.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(path)) return href
  return `${path}/${rest}`
}

/** Adresse fuer einen internen Link (<Link>, navigate): wie toHref, aber mit Slash.
 *  Fuer Routen-Definitionen weiter toHref verwenden (React Router ignoriert dort den Slash). */
export function linkHref(pathname: string): string {
  return withSlash(toHref(pathname))
}

/** Entfernt das /en-Praefix unabhaengig vom aktuellen Host */
export function stripEn(pathname: string): string {
  if (pathname === '/en') return '/'
  return pathname.startsWith('/en/') ? pathname.slice(3) : pathname
}

export function langFromPath(pathname: string): Lang {
  if (isEnHost()) return 'en'
  // Landingpage nur auf Englisch; auf Netlify-Previews (kein EN-Host) liegt sie unter /jci-sailing, siehe App.tsx
  if (pathname === '/jci-sailing' || pathname === '/jci-sailing/') return 'en'
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'de'
}

/** Routen-Paare: deutsche Route ↔ englische Route (Slugs wie auf yacht-holiday.net) */
export const routePairs: [de: string, en: string][] = [
  ['/', '/en'],
  ['/segelurlaub', '/en/sailing-holiday'],
  ['/toerns', '/en/cruises'],
  ['/toerns/einsteiger', '/en/cruises/for-beginners'],
  ['/toerns/freunde', '/en/cruises/for-friends'],
  ['/toerns/familien', '/en/cruises/for-families'],
  ['/toerns/luxury', '/en/cruises/luxury'],
  // Porto Heli ist eine buchbare Reise (Wochen Fr-Fr), keine Destination und kein
  // Package -> unter den Toerns/Cruises, wie die uebrigen Reisen.
  ['/toerns/porto-heli', '/en/cruises/porto-heli'],
  ['/packages/dalmatien', '/en/cruises/dalmatia-croatia'],
  ['/packages/kornaten', '/en/cruises/kornati-croatia'],
  // /packages/istrien hat kein EN-Pendant — bewusst kein Eintrag, sonst
  // wuerde langPair()/switchLangUrl() faelschlich das Dalmatien-Package
  // als englische Alternative ausgeben (falsches hreflang, falsches Sprachumschalt-Ziel)
  ['/packages/griechenland', '/en/cruises/greece'],
  ['/packages/karibik-bvi', '/en/cruises/caribbean-bvi'],
  ['/packages/karibik-grenadinen', '/en/cruises/caribbean-grenadines'],
  ['/kabinen', '/en/cabin-offers'],
  ['/kabinen/dubrovnik', '/en/cabin-offers/dubrovnik'],
  ['/kabinen/karibik-bvi', '/en/cabin-offers/british-virgin-islands'],
  ['/kabinen/phuket', '/en/cabin-offers/phuket'],
  ['/urlaubsplaner', '/en/holiday-planner'],
  ['/buchen', '/en/book-now'],
  ['/toernberichte', '/en/trip-reports'],
  ['/toernberichte/segelurlaub-in-der-karibik-a-taste-of-paradise', '/en/trip-reports/caribbean-a-taste-of-paradise'],
  ['/toernberichte/istrien-und-die-kvarner-bucht', '/en/trip-reports/istria-and-the-kvarner-gulf'],
  ['/toernberichte/britische-jungferninseln', '/en/trip-reports/british-virgin-islands'],
  ['/toernberichte/von-sardinien-bis-korsika', '/en/trip-reports/sardinia-to-corsica'],
  ['/toernberichte/eine-faszinierende-reise-durch-die-inselwelt-der-dodekanes-in-der-aegaeis', '/en/trip-reports/the-dodecanese'],
  ['/toernberichte/sizilien', '/en/trip-reports/sicily'],
  ['/toernberichte/von-split-nach-dubrovnik', '/en/trip-reports/split-to-dubrovnik'],
  ['/toernberichte/die-inselwelt-der-kornaten', '/en/trip-reports/the-kornati-islands'],
  ['/toernberichte/kuba-eine-insel-voller-schaetze', '/en/trip-reports/cuba-an-island-full-of-treasures'],
  ['/toernberichte/pororoz-piran-novigrad', '/en/trip-reports/portoroz-piran-novigrad'],
  ['/toernberichte/mallorca-menorca-cabrera', '/en/trip-reports/mallorca-menorca-cabrera'],
  ['/toernberichte/auf-in-die-kornaten', '/en/trip-reports/off-to-the-kornati-islands'],
  ['/toernberichte/auf-den-spuren-der-kultur-in-sueddalmatien', '/en/trip-reports/southern-dalmatia'],
  ['/destinationen', '/en/destinations'],
  ['/destinationen/kroatien', '/en/destinations/croatia'],
  ['/destinationen/griechenland', '/en/destinations/greece'],
  ['/destinationen/tuerkei', '/en/destinations/turkey'],
  ['/destinationen/balearen', '/en/destinations/balearic-islands'],
  ['/destinationen/kanaren', '/en/destinations/canaries'],
  ['/destinationen/karibik-bvi', '/en/destinations/caribbean-british-virgin-islands'],
  ['/destinationen/karibik-windward-islands', '/en/destinations/caribbean-windward-islands'],
  ['/destinationen/thailand', '/en/destinations/thailand'],
  ['/destinationen/seychellen', '/en/destinations/seychelles'],
  ['/yachten', '/en/yachts'],
  ['/yachtmodelle', '/en/yacht-models'],
  ['/charter', '/en/charter/yacht-charter'],
  ['/charter/skipper-und-bord-service', '/en/charter/crew-charter'],
  ['/crew', '/en/contact/crew'],
  ['/reisebuero', '/en/contact/travel-agencies'],
  ['/faq', '/en/faq'],
  ['/impressum', '/en/imprint'],
  ['/datenschutz', '/en/data-privacy'],
  ['/agb', '/en/terms'],
  ['/kontakt', '/en/contact'],
  ['/yoga', '/en/yoga'],
  ['/news/charter-modelle-2027', '/en/news/charter-models-2027'],
]

/** EN-Destination-Slug → interne ID */
export const enDestSlugs: Record<string, string> = {
  croatia: 'kroatien',
  greece: 'griechenland',
  turkey: 'tuerkei',
  'balearic-islands': 'balearen',
  canaries: 'kanaren',
  'caribbean-british-virgin-islands': 'karibik-bvi',
  'caribbean-windward-islands': 'karibik-windward-islands',
  thailand: 'thailand',
  seychelles: 'seychellen',
}

/** EN-Package-Slug → interne ID. Die EN-Adresse ist /cruises/<slug> (frueher /cruises/book-now/<slug>, siehe netlify.toml). */
export const enPkgSlugs: Record<string, string> = {
  'dalmatia-croatia': 'dalmatien',
  'kornati-croatia': 'kornaten',
  greece: 'griechenland',
  'caribbean-bvi': 'karibik-bvi',
  'caribbean-grenadines': 'karibik-grenadinen',
}

/** interne Package-ID → EN-Slug */
export const enPkgPath: Record<string, string> = Object.fromEntries(Object.entries(enPkgSlugs).map(([slug, id]) => [id, slug]))

const enCruiseToDe: Record<string, string> = {
  'for-beginners': 'einsteiger', 'for-friends': 'freunde', 'for-families': 'familien', luxury: 'luxury',
}

/** Normalisiert einen Pfad auf sein DE-Pendant — gleiche Seite in beiden Sprachen ⇒ gleicher Key */
export function canonicalPath(pathname: string): string {
  if (!pathname.startsWith('/en')) return pathname
  for (const [de, en] of routePairs) {
    if (pathname === en) return de
  }
  // Packages liegen auf EN direkt unter /cruises/<slug> (wie Porto Heli); die
  // Kategorieseiten (for-beginners ...) stehen weiter unten.
  let m = pathname.match(/^\/en\/cruises\/([^/]+)$/)
  if (m && enPkgSlugs[m[1]]) return `/packages/${enPkgSlugs[m[1]]}`
  m = pathname.match(/^\/en\/destinations\/([^/]+)$/)
  if (m) return `/destinationen/${enDestSlugs[m[1]] ?? m[1]}`
  // Yachtmodelle: gleiche Modell-ID in beiden Sprachen
  m = pathname.match(/^\/en\/yacht-models\/([^/]+)$/)
  if (m) return `/yachtmodelle/${m[1]}`
  m = pathname.match(/^\/en\/cruises\/([^/]+)$/)
  if (m) return `/toerns/${enCruiseToDe[m[1]] ?? m[1]}`
  return pathname
}

export function switchLangPath(pathname: string, target: Lang): string {
  // exakte Paare zuerst
  for (const [de, en] of routePairs) {
    if (target === 'en' && pathname === de) return en
    if (target === 'de' && pathname === en) return de
  }
  // dynamische Pfade (Packages/Destinationen mit Slugs) generisch
  if (target === 'en') return pathname.startsWith('/en') ? pathname : '/en'
  return pathname.startsWith('/en') ? '/' : pathname
}

/** Deutsch/englisches Gegenstueck eines internen Pfades — oder null, wenn es
 *  fuer diese Seite kein echtes Pendant gibt. Streng, weil das Ergebnis in
 *  hreflang-Angaben landet: eine geratene Zuordnung waere dort schlechter als
 *  gar keine. */
export function langPair(pathname: string): { de: string; en: string } | null {
  const de = canonicalPath(pathname)
  if (de === pathname && pathname.startsWith('/en')) return null // nicht aufloesbar
  for (const [d, e] of routePairs) if (d === de) return { de: d, en: e }

  let m = de.match(/^\/packages\/([^/]+)$/)
  if (m) {
    const en = Object.entries(enPkgSlugs).find(([, id]) => id === m![1])?.[0]
    return en ? { de, en: `/en/cruises/${en}` } : null
  }
  m = de.match(/^\/destinationen\/([^/]+)$/)
  if (m) {
    const en = Object.entries(enDestSlugs).find(([, id]) => id === m![1])?.[0]
    return en ? { de, en: `/en/destinations/${en}` } : null
  }
  m = de.match(/^\/yachtmodelle\/([^/]+)$/)
  if (m) return { de, en: `/en/yacht-models/${m[1]}` }
  m = de.match(/^\/toerns\/([^/]+)$/)
  if (m) {
    const en = Object.entries(enCruiseToDe).find(([, id]) => id === m![1])?.[0]
    return en ? { de, en: `/en/cruises/${en}` } : null
  }
  return null
}

/** Interner Pfad der Yachtmodell-Seite (Daten: src/data/yachtModels.json) in der Sprache. Bewusst hier und nicht in
 *  src/pages/yachtmodelle/lang.ts, damit andere Seiten fuer einen Link nicht die Modelldaten mitladen. */
export const yachtModelPath = (id: string, lang: Lang) => (lang === 'en' ? `/en/yacht-models/${id}` : `/yachtmodelle/${id}`)

/** Interner Pfad der Yachtmodell-Uebersicht */
export const yachtModelsOverviewPath = (lang: Lang) => (lang === 'en' ? '/en/yacht-models' : '/yachtmodelle')

/** Vollstaendige Adresse einer Seite in der Zielsprache — inklusive
 *  Domainwechsel, weil die Sprachen auf verschiedenen Domains liegen. */
export function switchLangUrl(pathname: string, target: Lang): string {
  const internal = toInternal(pathname)
  const pair = langPair(internal)
  if (target === 'en') {
    const en = pair ? pair.en : switchLangPath(internal, 'en')
    if (istVorschau()) return `${withSlash(stripEn(en))}?sprache=en`
    return `${BASE_EN}${withSlash(stripEn(en))}`
  }
  const de = pair ? pair.de : switchLangPath(internal, 'de')
  if (istVorschau()) return `${withSlash(de)}?sprache=de`
  return `${BASE_DE}${withSlash(de)}`
}

/** UI-Wörterbuch für gemeinsame Komponenten */
export const t = {
  de: {
    nav: {
      toerns: 'Törns', charter: 'Charter', destinationen: 'Destinationen', yachten: 'Yachten',
      kontakt: 'Kontakt', planen: 'Urlaub planen',
      alleToerns: 'Alle Törns', einsteiger: 'Für Einsteiger', freunde: 'Für Freunde',
      familien: 'Für Familien', luxury: 'Luxury', kabinen: 'Kabinen-Angebote',
      urlaubsplaner: 'Urlaubsplaner', toernberichte: 'Törnberichte',
      yachtCharter: 'Yacht-Charter anfragen', skipper: 'Skipper- und Bord-Service',
      alleDest: 'Alle Destinationen', alleYachten: 'Alle Yachten',
      segelyacht: 'Segelyacht (Monohull)', segelkat: 'Segel-Katamaran',
      motoryacht: 'Motoryacht (Monohull)', motorkat: 'Motor-Katamaran',
      anfrage: 'Anfrage starten', faq: 'FAQ', team: 'Unser Team',
      reisebuero: 'Für Reisebüros/Affiliate-Partner',
    },
    common: {
      mehrErfahren: 'Mehr erfahren', zumAngebot: 'ZUM ANGEBOT', jetztBuchen: 'JETZT BUCHEN!',
      jetztAnfragen: 'Jetzt anfragen', senden: 'Senden', zurueck: 'Zurück', weiter: 'Weiter',
    },
  },
  en: {
    nav: {
      toerns: 'Cruises', charter: 'Charter', destinationen: 'Destinations', yachten: 'Yachts',
      kontakt: 'Contact', planen: 'Plan your holiday',
      alleToerns: 'All cruises', einsteiger: 'For beginners', freunde: 'For friends',
      familien: 'For families', luxury: 'Luxury', kabinen: 'Cabin offers',
      urlaubsplaner: 'Holiday planner', toernberichte: 'Trip reports',
      yachtCharter: 'Yacht charter', skipper: 'Crew charter',
      alleDest: 'All destinations', alleYachten: 'All yachts',
      segelyacht: 'Sailing yacht (monohull)', segelkat: 'Sailing catamaran',
      motoryacht: 'Motor yacht (monohull)', motorkat: 'Power catamaran',
      anfrage: 'Get a quote', faq: 'FAQ', team: 'Our team',
      reisebuero: 'For travel agencies / affiliates',
    },
    common: {
      mehrErfahren: 'Learn more', zumAngebot: 'TO THE OFFER', jetztBuchen: 'BOOK NOW!',
      jetztAnfragen: 'Get a quote', senden: 'Send', zurueck: 'Back', weiter: 'Next',
    },
  },
} as const
