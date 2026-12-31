/**
 * Eigene Buchungsstrecke für Segel-Packages (ersetzt das Planyo-Iframe).
 *
 * Schritt 1 Termin · 2 Yacht und Extras · 3 Kontakt · 4 Prüfen · 5 Bestätigung
 *
 * Preise, Termine und Zusatzprodukte kommen ausschließlich aus Planyo
 * (netlify/functions/planyo-kalender, planyo-preis). Die Komponente rechnet
 * nur Anzeigewerte, die Planyo bereits geliefert hat (z. B. Summe von Reise-
 * preis und Festpreis-Zusatzprodukten). Gebucht wird über planyo-buchen.
 * Hintergrund und Regeln: docs/planyo.md, CLAUDE.md (Planyo).
 */
import PinselTitel from './PinselTitel'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang, type Lang } from '../i18n'
import { Link } from '../router'
import { trackEvent } from '../analytics'
import { setMetaNutzerdaten } from '../metaPixel'
import { getRecaptchaToken } from '../lib/recaptcha'
import {
  ladeKalender, ladePreis, buche, abPreis, PlanyoError,
  type Auswahl, type Buchung, type Dauer, type Kalender, type Kontakt, type Preis,
} from '../lib/planyo'
import { istB } from '../lib/seite'
import { NUR_SEGELYACHT, ROUTEN, routeZu, RECHNER_EVENT, STAND_EVENT, WAHL_EVENT, type BuchungsStand, type RechnerWahl, type TerminWahl } from '../lib/direktbuchung'

/* ------------------------------------------------------------------ Texte */

type Extra = { id: string; name: string; text: string }
const EXTRAS: Record<Lang, Record<string, Extra>> = {
  de: {
    Comfort_Package: { id: 'Comfort_Package', name: 'Comfort-Package', text: 'Beibootmotor, WLAN, Bettwäsche, Endreinigung' },
    Spritpauschale: { id: 'Spritpauschale', name: 'Spritpauschale', text: 'Spritverbrauch inklusive' },
    Geb__hren_Package: { id: 'Geb__hren_Package', name: 'Gebühren-Package', text: 'Alle Anlegegebühren inklusive' },
    Premium_Yacht_Upgrade: { id: 'Premium_Yacht_Upgrade', name: 'Premium-Yacht-Upgrade', text: 'Neuwertige Yacht, höchstens 3 Jahre alt' },
    Bord_Service: { id: 'Bord_Service', name: 'Bord-Service', text: 'Frühstück und Mittagssnack, Küche wird sauber gehalten' },
  },
  en: {
    Comfort_Package: { id: 'Comfort_Package', name: 'Comfort package', text: 'Dinghy outboard, Wi-Fi, bed linen, final cleaning' },
    Spritpauschale: { id: 'Spritpauschale', name: 'Fuel flat rate', text: 'Fuel consumption included' },
    Geb__hren_Package: { id: 'Geb__hren_Package', name: 'Fees package', text: 'All mooring fees included' },
    Premium_Yacht_Upgrade: { id: 'Premium_Yacht_Upgrade', name: 'Premium yacht upgrade', text: 'Nearly new yacht, at most 3 years old' },
    Bord_Service: { id: 'Bord_Service', name: 'On-board service', text: 'Breakfast and lunch snack, galley kept clean' },
  },
}
// Istrien: Comfort-Package 120 € inklusive Sprit und Heimathafen (Paketdaten), eine eigene Spritpauschale gibt es nicht
const NUR_SPRIT_IM_COMFORT = new Set(['istrien'])
const COMFORT_MIT_SPRIT: Record<Lang, string> = {
  de: 'Beibootmotor, WLAN, Bettwäsche, Endreinigung, Sprit, Marinagebühren im Heimathafen',
  en: 'Dinghy outboard, Wi-Fi, bed linen, final cleaning, fuel, marina fees in the home port',
}
// Nur die Extras anbieten, die es für das Package gibt (Server: extras in netlify/lib/packages.mjs)
const MIT_GEBUEHREN = new Set(['griechenland'])
const gibtExtra = (pkg: string, e: string) => Object.hasOwn(EXTRAS.de, e)
  && (e !== 'Spritpauschale' || !NUR_SPRIT_IM_COMFORT.has(pkg)) && (e !== 'Geb__hren_Package' || MIT_GEBUEHREN.has(pkg))
// Englische Namen der Zusatzprodukte (Planyo liefert sie nur deutsch)
const PRODUKT_EN: Record<number, [string, string]> = {
  25643: ['SUP (stand-up paddle board)', 'Board for the whole trip, per piece'],
  25644: ['BBQ grill', 'Grill for evenings at anchor'],
  27901: ['Trip briefing with the skipper', '1 to 2 hours online before the trip'],
}
const PRODUKT_DE: Record<number, [string, string]> = {
  25643: ['SUP (Stand-Up-Paddle)', 'Board für die ganze Reise, je Stück'],
  25644: ['BBQ-Grill', 'Grill für Abende in der Bucht'],
  27901: ['Törnbesprechung mit dem Skipper', '1 bis 2 Stunden online vor der Reise'],
}

const T = {
  de: {
    eyebrow: 'Direkt buchen', titel: 'Termin wählen und buchen',
    schritte: ['Termin', 'Yacht & Extras', 'Kontakt', 'Prüfen'],
    dauer: 'Dauer', tage: 'Tage', personen: 'Personen', person: 'Person',
    proPerson: 'p.P.', ab: 'ab', laden: 'Termine werden geladen …',
    fehlerLaden: 'Termine auf Anfrage: Gerade können wir keine freien Termine anzeigen. Schreib uns, wir finden einen Termin für euch.', nochmal: 'Erneut versuchen', anfragen: 'Unverbindlich anfragen',
    keinTermin: (n: number) => `In diesem Monat gibt es keinen Starttag für ${n} Tage.`,
    nurMit: (l: string) => `nur mit ${l} Tagen`, stattdessen: (n: number) => `Stattdessen ${n} Tage`,
    nichtMit: (d: string, n: number) => `Ab ${d} ist keine Reise mit ${n} Tagen möglich, weil der Abreisetag nicht passt. Mit dieser Dauer geht es:`,
    frei: (n: number) => (n <= 4 ? `noch ${n} Plätze` : ''),
    yacht: 'Yacht', mono: 'Segelyacht', monoText: 'Einrumpfyacht mit Doppelkabinen', kat: 'Segel-Katamaran', katText: 'Mehr Platz und Stabilität',
    route: 'Route', routeFehlt: 'Bitte eine Route wählen.', extras: 'Extras', zusatz: 'Zusätzlich an Bord', kabinen: 'Einzelkabinen', kabinenText: 'Kabine für eine Person allein, je Kabine',
    nichtVerfuegbar: 'für diesen Termin nicht buchbar', inkl: 'inklusive', pauschal: 'pauschal',
    min4: 'Die Durchführung wird bestätigt, sobald mindestens 4 Personen gebucht haben.',
    min6: 'Beim Katamaran wird die Durchführung bestätigt, sobald mindestens 6 Personen gebucht haben.',
    vorname: 'Vorname', nachname: 'Nachname', email: 'E-Mail', adresse: 'Straße und Hausnummer', plz: 'PLZ', ort: 'Ort',
    land: 'Land', telefon: 'Telefon', vorwahl: 'Vorwahl', anmerkungen: 'Anmerkungen (optional)', gutschein: 'Gutscheincode (optional)',
    gutscheinPruefen: 'Prüfen', gutscheinOk: 'Gutschein gilt',
    agb: ['Ich habe die ', 'AGB', ' und die ', 'Datenschutzerklärung', ' gelesen und stimme zu.'],
    pflicht: 'Bitte alle Pflichtfelder ausfüllen.', emailFalsch: 'Bitte eine gültige E-Mail-Adresse eingeben.', agbFehlt: 'Bitte den AGB zustimmen.',
    termin: 'Termin', reise: 'Reisepreis inkl. gewählter Extras', gesamt: 'Gesamtpreis', gesamtAlle: (n: number) => `Gesamtpreis für alle ${n} Personen`, anzahlung: 'Anzahlung', rest: 'Rest bis 4 Wochen vor Reisebeginn',
    zahlungHinweis: 'Die Anzahlung zahlst du nach der Buchung online mit Karte über Stripe oder per Überweisung. Bei Online-Zahlung kann ein Zahlungsaufschlag anfallen, der vor dem Bezahlen angezeigt wird.',
    gebuchtVon: 'Gebucht von', weiter: 'Weiter', zurueck: 'Zurück', buchen: 'Verbindlich buchen', buchtGerade: 'Buchung läuft …',
    preisLaedt: 'Preis wird berechnet …', teilen: 'Termin mit der Crew teilen', teilenAuswahl: 'Auswahl mit der Crew teilen', vonCrew: 'Das hat deine Crew ausgesucht:', aendern: 'Du kannst alles noch ändern.', geteilt: 'Link kopiert',
    danke: (n: string) => `Vielen Dank, ${n}! Deine Buchung ist eingegangen.`, bestaetigungMail: (e: string) => `Die Bestätigung geht an ${e}.`,
    buchungsnr: 'Buchungsnummer', bezahlen: 'Anzahlung jetzt bezahlen', ueberweisung: 'Lieber per Überweisung? Schreib uns kurz, wir schicken dir die Bankdaten.',
    teilweise: 'Deine Buchung ist angelegt. Den Zahlungslink schicken wir dir per E-Mail.',
    fragen: 'Fragen? Wir sind für dich da.', sandbox: 'Testumgebung: Diese Buchung ging an die Planyo-Sandbox und ist nicht echt.',
    weitere: 'Neue Buchung beginnen',
    agbPfad: '/agb', dsPfad: '/datenschutz',
  },
  en: {
    eyebrow: 'Book direct', titel: 'Choose your dates and book',
    schritte: ['Dates', 'Yacht & extras', 'Contact', 'Review'],
    dauer: 'Duration', tage: 'days', personen: 'Guests', person: 'guest',
    proPerson: 'pp', ab: 'from', laden: 'Loading dates …',
    fehlerLaden: 'Dates on request: we can’t show available dates right now. Drop us a line and we’ll find dates for you.', nochmal: 'Try again', anfragen: 'Ask without obligation',
    keinTermin: (n: number) => `No start date for ${n} days in this month.`,
    nurMit: (l: string) => `only ${l} days`, stattdessen: (n: number) => `${n} days instead`,
    nichtMit: (d: string, n: number) => `A ${n}-day trip is not possible from ${d} because the return day does not fit. Available instead:`,
    frei: (n: number) => (n <= 4 ? `${n} places left` : ''),
    yacht: 'Yacht', mono: 'Sailing yacht', monoText: 'Monohull with double cabins', kat: 'Sailing catamaran', katText: 'More space and stability',
    route: 'Route', routeFehlt: 'Please choose a route.', extras: 'Extras', zusatz: 'Also on board', kabinen: 'Single cabins', kabinenText: 'Cabin for one person, per cabin',
    nichtVerfuegbar: 'not available for these dates', inkl: 'included', pauschal: 'flat',
    min4: 'The trip will be confirmed once at least 4 people have booked.',
    min6: 'For the catamaran, the trip will be confirmed once at least 6 people have booked.',
    vorname: 'First name', nachname: 'Last name', email: 'Email', adresse: 'Street address', plz: 'Postcode', ort: 'City',
    land: 'Country', telefon: 'Phone', vorwahl: 'Code', anmerkungen: 'Notes (optional)', gutschein: 'Voucher code (optional)',
    gutscheinPruefen: 'Check', gutscheinOk: 'Voucher applied',
    agb: ['I have read and agree to the ', 'terms and conditions', ' and the ', 'privacy policy', '.'],
    pflicht: 'Please fill in all required fields.', emailFalsch: 'Please enter a valid email address.', agbFehlt: 'Please accept the terms and conditions.',
    termin: 'Dates', reise: 'Trip price incl. selected extras', gesamt: 'Total', gesamtAlle: (n: number) => `Total for all ${n} guests`, anzahlung: 'Deposit', rest: 'Balance due 4 weeks before departure',
    zahlungHinweis: 'You pay the deposit after booking, online by card via Stripe or by bank transfer. An online payment surcharge may apply and is shown before you pay.',
    gebuchtVon: 'Booked by', weiter: 'Continue', zurueck: 'Back', buchen: 'Book now (binding)', buchtGerade: 'Booking …',
    preisLaedt: 'Calculating price …', teilen: 'Share with your crew', teilenAuswahl: 'Share your selection with your crew', vonCrew: 'Your crew picked this:', aendern: 'You can still change everything.', geteilt: 'Link copied',
    danke: (n: string) => `Thank you, ${n}! Your booking has been received.`, bestaetigungMail: (e: string) => `The confirmation is on its way to ${e}.`,
    buchungsnr: 'Booking number', bezahlen: 'Pay deposit now', ueberweisung: 'Prefer bank transfer? Drop us a line and we will send you the bank details.',
    teilweise: 'Your booking has been created. We will email you the payment link.',
    fragen: 'Questions? We are here for you.', sandbox: 'Test environment: this booking went to the Planyo sandbox and is not real.',
    weitere: 'Start a new booking',
    agbPfad: '/en/terms', dsPfad: '/en/data-privacy',
  },
}

const LAENDER: [string, string, string, string][] = [
  // ISO, Vorwahl, DE, EN
  ['AT', '43', 'Österreich', 'Austria'], ['DE', '49', 'Deutschland', 'Germany'], ['CH', '41', 'Schweiz', 'Switzerland'],
  ['IT', '39', 'Italien', 'Italy'], ['NL', '31', 'Niederlande', 'Netherlands'], ['BE', '32', 'Belgien', 'Belgium'],
  ['LU', '352', 'Luxemburg', 'Luxembourg'], ['FR', '33', 'Frankreich', 'France'], ['GB', '44', 'Vereinigtes Königreich', 'United Kingdom'],
  ['IE', '353', 'Irland', 'Ireland'], ['DK', '45', 'Dänemark', 'Denmark'], ['SE', '46', 'Schweden', 'Sweden'], ['NO', '47', 'Norwegen', 'Norway'],
  ['PL', '48', 'Polen', 'Poland'], ['CZ', '420', 'Tschechien', 'Czechia'], ['HU', '36', 'Ungarn', 'Hungary'], ['SK', '421', 'Slowakei', 'Slovakia'],
  ['SI', '386', 'Slowenien', 'Slovenia'], ['HR', '385', 'Kroatien', 'Croatia'], ['ES', '34', 'Spanien', 'Spain'], ['US', '1', 'USA', 'USA'],
]
const MONATE = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
const WOCHE = { de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] }
const DAUERN: Dauer[] = [7, 10, 14]
const MIN_PERSONEN = 1
const MAX_PERSONEN = 13

/* ------------------------------------------------------------------ Helfer */

const TAG = 86400000
const ausIso = (s: string) => new Date(s + 'T00:00:00Z')
const plusTage = (s: string, n: number) => new Date(ausIso(s).getTime() + n * TAG).toISOString().slice(0, 10)
const eur = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'de-AT', { style: 'currency', currency: 'EUR', maximumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2 }).format(n)
const datum = (s: string, lang: Lang, lang2 = false) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { weekday: lang2 ? 'long' : 'short', day: 'numeric', month: lang2 ? 'long' : 'numeric', year: lang2 ? 'numeric' : undefined, timeZone: 'UTC' }).format(ausIso(s))
const neueKennung = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`)

type Zustand = {
  schritt: 1 | 2 | 3 | 4 | 5
  maxSchritt: number
  monat: string // JJJJ-MM
  auswahl: Auswahl
  kontakt: Kontakt
  agb: boolean
  kennung: string | null
  buchung: Buchung | null
  gewaehlt?: boolean // Gast hat etwas gewählt (Termin, Personen, Extras): ab dann rechnet der Kostenrechner mit
}

function startZustand(pkg: string): Zustand {
  return {
    schritt: 1, maxSchritt: 1, monat: '',
    auswahl: { pkg, start: '', dauer: 7, personen: 6, yacht: 'mono', extras: ['Comfort_Package'], kabinen: 0, produkte: {}, gutschein: '' },
    kontakt: { vorname: '', nachname: '', email: '', adresse: '', plz: '', ort: '', land: 'AT', telefonVorwahl: '43', telefon: '', anmerkungen: '' },
    agb: false, kennung: null, buchung: null,
  }
}

/* ------------------------------------------------------------- Komponente */

const TEIL_PARAMETER = ['termin', 'dauer', 'personen', 'yacht', 'extras', 'kabinen', 'produkte', 'route']

function ladeZustand(pkg: string, speicherKey: string): Zustand {
  let basis = startZustand(pkg)
  if (typeof window === 'undefined') return basis
  try {
    const s = sessionStorage.getItem(speicherKey)
    if (s) basis = { ...basis, ...JSON.parse(s) }
  } catch { /* ohne Speicher weiter */ }
  const q = new URLSearchParams(window.location.search)
  const termin = q.get('termin'), dauer = Number(q.get('dauer')), pers = Number(q.get('personen'))
  if (termin && /^\d{4}-\d{2}-\d{2}$/.test(termin)) {
    basis = { ...basis, gewaehlt: true, schritt: 1, monat: termin.slice(0, 7), auswahl: { ...basis.auswahl, start: termin } }
    if (DAUERN.includes(dauer as Dauer)) basis.auswahl.dauer = dauer as Dauer
    if (pers >= MIN_PERSONEN && pers <= MAX_PERSONEN) basis.auswahl.personen = pers
    // Geteilte Auswahl („mit der Crew teilen“); alte Links enthalten nur Termin, Dauer und Personen
    if (q.has('extras')) {
      const x = basis.auswahl
      x.yacht = q.get('yacht') === 'kat' && !NUR_SEGELYACHT.has(pkg) ? 'kat' : 'mono'
      x.extras = (q.get('extras') || '').split(',').filter((e, i, alle) => gibtExtra(pkg, e) && alle.indexOf(e) === i)
      x.route = ROUTEN[pkg]?.find((r) => r.id === q.get('route'))?.planyo ?? null
      x.kabinen = Math.max(0, Math.min(5, x.personen, Math.floor(Number(q.get('kabinen'))) || 0))
      x.produkte = Object.fromEntries((q.get('produkte') || '').split(',').map((p) => p.split(':').map(Number))
        .filter(([id, n]) => Object.hasOwn(PRODUKT_DE, id) && Number.isInteger(n) && n > 0 && n <= 5))
    }
  }
  if (basis.schritt === 5 && !basis.buchung) basis.schritt = 1
  return basis
}

export default function Buchungsstrecke({ pkg, titel, id = 'buchen' }: { pkg: string; titel: string; id?: string }) {
  const lang = useLang()
  const t = T[lang]
  const speicherKey = `yu-buchung-${pkg}`
  // Gespeicherten Stand (gleicher Tab) bzw. geteilten Link gleich beim Start übernehmen
  const [z, setZ] = useState<Zustand>(() => ladeZustand(pkg, speicherKey))
  const [vonCrew] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('extras'))
  // Übernommene Auswahl aus der Adresse nehmen, sonst setzt Neuladen eigene Änderungen zurück (der Stand liegt im sessionStorage)
  useEffect(() => {
    const u = new URL(window.location.href)
    if (!u.searchParams.has('termin')) return
    TEIL_PARAMETER.forEach((p) => u.searchParams.delete(p))
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash)
  }, [])
  const [kal, setKal] = useState<Kalender | null>(null)
  const [kalFehler, setKalFehler] = useState<string | null>(null)
  const [preis, setPreis] = useState<Preis | null>(null)
  const [preisFehler, setPreisFehler] = useState<string | null>(null)
  const [preisFuer, setPreisFuer] = useState('') // Auswahl, zu der `preis` gehört: nie einen alten Betrag zur neuen Personenzahl zeigen
  const [preisLaedt, setPreisLaedt] = useState(false)
  const [hinweisTag, setHinweisTag] = useState<string | null>(null)
  const [fehler, setFehler] = useState<string | null>(null)
  const [sendet, setSendet] = useState(false)
  const [geteilt, setGeteilt] = useState(false)
  const gestartet = useRef(false)
  const oben = useRef<HTMLDivElement>(null)

  const a = z.auswahl
  const setA = (p: Partial<Auswahl>) => {
    setFehler(null) // nach einer neuen Auswahl gilt die alte Meldung nicht mehr
    setZ((v) => ({ ...v, gewaehlt: true, auswahl: { ...v.auswahl, ...p }, kennung: v.schritt === 5 ? v.kennung : null }))
  }
  const setK = (p: Partial<Kontakt>) => setZ((v) => ({ ...v, kontakt: { ...v.kontakt, ...p } }))


  useEffect(() => {
    try { sessionStorage.setItem(speicherKey, JSON.stringify(z)) } catch { /* egal */ }
  }, [z, speicherKey])

  // Solange die Strecke im Bild ist: schwebende Elemente (Kontaktleiste,
  // Trustbadge) auf dem Handy ausblenden, sonst verdecken sie die Preisleiste.
  useEffect(() => {
    const el = oben.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => document.body.classList.toggle('bs-aktiv', e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => { io.disconnect(); document.body.classList.remove('bs-aktiv') }
  }, [])

  // Kalender laden
  const kalLaden = () => {
    // Beim Vorrendern (Snapshot) kein Planyo-Aufruf: Crawler sehen „Termine werden geladen“ statt einer Fehlermeldung
    if (typeof window !== 'undefined' && window.__PRERENDER__) return
    setKalFehler(null)
    ladeKalender(pkg, lang).then(setKal).catch((e) => setKalFehler(e instanceof PlanyoError ? e.message : 'Fehler'))
  }
  useEffect(kalLaden, [pkg, lang])

  const starttage = useMemo(() => Object.keys(kal?.tage || {}).sort(), [kal])
  const buchbar = (d: string, n: Dauer) => !!kal?.tage[d]?.[n]

  // Ersten sinnvollen Monat wählen, sobald der Kalender da ist
  useEffect(() => {
    if (!kal || z.monat) return
    const erster = (a.start && kal.tage[a.start] ? a.start : starttage.find((d) => buchbar(d, a.dauer))) || starttage[0]
    if (erster) setZ((v) => ({ ...v, monat: erster.slice(0, 7) }))
  }, [kal]) // eslint-disable-line react-hooks/exhaustive-deps

  // Preis bei jeder Änderung der Auswahl neu holen (Planyo rechnet)
  const nurReise = z.schritt === 1
  const routeFehlt = !!ROUTEN[pkg] && !routeZu(pkg, a.route) // ohne Route rechnet Planyo keinen Preis
  const preisSchluessel = JSON.stringify([a.start, a.dauer, a.personen, a.yacht, a.extras, a.kabinen, a.gutschein, a.route, nurReise])
  useEffect(() => {
    if (!a.start || !buchbar(a.start, a.dauer) || routeFehlt) { setPreis(null); return }
    const ctrl = new AbortController()
    setPreisLaedt(true)
    const timer = setTimeout(() => {
      ladePreis(a, lang, ctrl.signal, nurReise)
        .then((p) => { setPreis(p); setPreisFuer(preisSchluessel); setPreisFehler(null) })
        .catch((e) => { if (e?.name !== 'AbortError') { setPreisFehler(e.message); setPreis(null) } })
        .finally(() => { if (!ctrl.signal.aborted) setPreisLaedt(false) })
    }, 250)
    return () => { clearTimeout(timer); ctrl.abort() }
  }, [preisSchluessel, kal, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const produkte = kal?.produkte || []
  const produktSumme = produkte.reduce((s, p) => s + p.preis * (a.produkte[p.id] || 0) * (p.proPerson ? a.personen : 1), 0)
  const gesamt = preis && preisFuer === preisSchluessel ? preis.reise + produktSumme : null
  // Vorschau; verbindlich sind die Werte, die Planyo nach der Buchung liefert
  const anzahlungText = String(kal?.anzahlung || '')
  const anteil = /^\s*\d+(?:[.,]\d+)?\s*%\s*$/.test(anzahlungText) ? Number(anzahlungText.replace('%', '').replace(',', '.')) / 100 : null
  const anzahlung = gesamt !== null && anteil !== null ? Math.round(gesamt * anteil * 100) / 100 : null

  // Termin aus der Leiste „Nächste freie Termine“ übernehmen (zurück auf Schritt 1)
  useEffect(() => {
    const on = (e: Event) => {
      const w = (e as CustomEvent<TerminWahl>).detail
      if (!w || w.pkg !== pkg) return
      setHinweisTag(null)
      setZ((v) => v.schritt === 5 ? v : ({ ...v, schritt: 1, gewaehlt: true, monat: w.start.slice(0, 7), kennung: null, auswahl: { ...v.auswahl, start: w.start, dauer: w.dauer } }))
    }
    window.addEventListener(WAHL_EVENT, on)
    return () => window.removeEventListener(WAHL_EVENT, on)
  }, [pkg])

  // Auswahl aus „Was kostet meine Woche wirklich?“ übernehmen
  const maxPersonen = Math.max(MIN_PERSONEN, Math.min(MAX_PERSONEN, (a.start && kal?.tage[a.start]?.[a.dauer]?.frei) || MAX_PERSONEN))
  useEffect(() => {
    const on = (e: Event) => {
      const w = (e as CustomEvent<RechnerWahl>).detail
      if (!w || w.pkg !== pkg || sendet) return
      setZ((v) => {
        if (v.schritt === 5) return v
        const personen = Math.max(MIN_PERSONEN, Math.min(maxPersonen, w.personen))
        const kabinen = w.einzelkabine ? Math.max(1, Math.min(v.auswahl.kabinen, personen)) : 0
        return { ...v, gewaehlt: true, kennung: null, auswahl: { ...v.auswahl, personen, extras: w.extras, kabinen } }
      })
    }
    window.addEventListener(RECHNER_EVENT, on)
    return () => window.removeEventListener(RECHNER_EVENT, on)
  }, [pkg, maxPersonen, sendet])

  // Stand für Buchungskarte (Desktop) und Preisleiste (Handy) der Package-Seite
  const terminOk = !!a.start && buchbar(a.start, a.dauer)
  const grundpreis = terminOk ? kal?.tage[a.start]?.[a.dauer]?.preis ?? null : null
  const katAufpreis = a.yacht === 'kat' ? preis?.optionen.kat ?? null : null
  useEffect(() => {
    const stand: BuchungsStand = {
      pkg, schritt: z.schritt, start: terminOk ? a.start : null, ende: terminOk ? plusTage(a.start, a.dauer) : null,
      dauer: a.dauer, personen: a.personen, gesamt, anzahlung,
      gewaehlt: !!z.gewaehlt && z.schritt < 5, extras: a.extras, kabinen: a.kabinen, grundpreis, katAufpreis,
    }
    window.dispatchEvent(new CustomEvent(STAND_EVENT, { detail: stand }))
  }, [pkg, z.schritt, z.gewaehlt, terminOk, a.start, a.dauer, a.personen, a.extras, a.kabinen, gesamt, anzahlung, grundpreis, katAufpreis])

  const starte = () => {
    if (gestartet.current) return
    gestartet.current = true
    // Gleiches Ereignis wie bisher beim Öffnen des Planyo-Fensters (docs/analytics.md)
    const ab = kal ? abPreis(kal) : null
    trackEvent('booking_start', { package_name: titel, package_id: pkg, value: ab ?? undefined, currency: 'EUR' })
  }

  const geheZu = (s: Zustand['schritt']) => {
    setFehler(null)
    setZ((v) => ({ ...v, schritt: s, maxSchritt: Math.max(v.maxSchritt, s) }))
    if (s <= 4) trackEvent('booking_step', { package_id: pkg, step: s })
    requestAnimationFrame(() => oben.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const kontaktFehler = (): string | null => {
    const k = z.kontakt
    if (!k.vorname || !k.nachname || !k.adresse || !k.plz || !k.ort || !k.telefon || !k.telefonVorwahl) return t.pflicht
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(k.email)) return t.emailFalsch
    if (!z.agb) return t.agbFehlt
    return null
  }

  const sperrGrund = (): string | null => {
    if (z.schritt === 1 && (!a.start || !buchbar(a.start, a.dauer))) return lang === 'en' ? 'Please choose a start date.' : 'Bitte einen Starttermin wählen.'
    if (routeFehlt) return t.routeFehlt
    if (z.schritt === 3) return kontaktFehler()
    if ((z.schritt === 2 || z.schritt === 4) && preisFehler) return preisFehler
    return null
  }

  const weiter = async () => {
    const g = sperrGrund()
    if (g) { setFehler(g); return }
    if (z.schritt < 4) {
      if (z.schritt === 3 && !z.kennung) setZ((v) => ({ ...v, kennung: neueKennung() }))
      geheZu((z.schritt + 1) as Zustand['schritt'])
      return
    }
    // Schritt 4: buchen
    if (sendet) return
    setSendet(true); setFehler(null)
    const kennung = z.kennung || neueKennung()
    if (!z.kennung) setZ((v) => ({ ...v, kennung }))
    try {
      const recaptcha = await getRecaptchaToken('buchung', lang)
      const refcode = new URLSearchParams(window.location.search).get('utm_source') || undefined
      const b = await buche({ kennung, lang, auswahl: a, kontakt: z.kontakt, agb: z.agb, recaptcha, refcode: refcode ? `web-${pkg}-${refcode}` : `web-${pkg}` })
      setZ((v) => ({ ...v, buchung: b, schritt: 5, maxSchritt: 5 }))
      if (!b.sandbox) {
        const k = z.kontakt
        setMetaNutzerdaten({ em: k.email, ph: `+${k.telefonVorwahl}${k.telefon.replace(/^0+/, "")}`, fn: k.vorname, ln: k.nachname, country: k.land })
        trackEvent('purchase', { transaction_id: b.reservationId, value: b.gesamt, currency: 'EUR', items: [{ item_id: pkg, item_name: titel, quantity: b.personen }] })
      }
      requestAnimationFrame(() => oben.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } catch (e) {
      setFehler(e instanceof PlanyoError ? e.message : (lang === 'en' ? 'Booking failed. Please try again or contact us.' : 'Die Buchung hat nicht geklappt. Bitte noch einmal versuchen oder uns kontaktieren.'))
    } finally {
      setSendet(false)
    }
  }

  const neu = () => { setZ({ ...startZustand(pkg), monat: z.monat }); gestartet.current = false }

  const teilen = async () => {
    const u = new URL(window.location.href)
    u.search = ''
    u.searchParams.set('termin', a.start); u.searchParams.set('dauer', String(a.dauer)); u.searchParams.set('personen', String(a.personen))
    // Ganze Auswahl mitgeben; Kontaktdaten und Gutschein bleiben bewusst draußen
    u.searchParams.set('yacht', a.yacht); u.searchParams.set('extras', a.extras.join(','))
    const r = routeZu(pkg, a.route)
    if (r) u.searchParams.set('route', r.id)
    if (a.kabinen) u.searchParams.set('kabinen', String(a.kabinen))
    const prod = Object.entries(a.produkte).filter(([, n]) => n > 0).map(([pid, n]) => `${pid}:${n}`).join(',')
    if (prod) u.searchParams.set('produkte', prod)
    if (istB) u.searchParams.set('seite', 'b')
    u.hash = id
    const link = u.toString()
    try {
      if (navigator.share) await navigator.share({ title: titel, url: link })
      else { await navigator.clipboard.writeText(link); setGeteilt(true); setTimeout(() => setGeteilt(false), 2500) }
    } catch { /* abgebrochen */ }
  }

  /* --------------------------------------------------------------- Ansicht */

  return (
    <section id={id} ref={oben} className="bs" aria-labelledby={`${id}-titel`} onFocusCapture={starte} onPointerDown={starte}>
      <div className="bs-kopf">
        <p className="bs-eyebrow">{t.eyebrow}</p>
        <h2 id={`${id}-titel`} className="bs-titel"><PinselTitel text={t.titel} /></h2>
        {z.schritt < 5 && (
          <ol className="bs-schritte">
            {t.schritte.map((name, i) => {
              const s = (i + 1) as Zustand['schritt']
              return (
                <li key={name}>
                  <button type="button" disabled={s > z.maxSchritt || sendet} aria-current={s === z.schritt ? 'step' : undefined}
                    className={s < z.schritt ? 'fertig' : ''} onClick={() => geheZu(s)}>
                    <span className="nr">{i + 1}</span><span className="txt">{name}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      <div className="bs-rumpf">
        <div className="bs-inhalt">
          {z.schritt === 1 && vonCrew && a.start && (
            <p className="bs-crew"><strong>{t.vonCrew}</strong> {[
              `${datum(a.start, lang)} – ${datum(plusTage(a.start, a.dauer), lang)}`, `${a.personen} ${a.personen === 1 ? t.person : t.personen}`, a.yacht === 'kat' ? t.kat : t.mono,
              ...(a.route ? [routeZu(pkg, a.route)?.name[lang] ?? a.route] : []),
              ...a.extras.map((e) => EXTRAS[lang][e]?.name || e),
              ...(a.kabinen > 0 ? [`${t.kabinen}: ${a.kabinen}`] : []),
              ...Object.entries(a.produkte).filter(([, n]) => n > 0).map(([pid, n]) => `${n > 1 ? `${n} × ` : ''}${((lang === 'en' ? PRODUKT_EN : PRODUKT_DE)[Number(pid)] || [pid])[0]}`),
            ].join(', ')}. {t.aendern}</p>
          )}
          {z.schritt === 1 && (
            <SchrittTermin
              lang={lang} kal={kal} kalFehler={kalFehler} onNochmal={kalLaden} z={z} setZ={setZ} setA={setA}
              hinweisTag={hinweisTag} setHinweisTag={setHinweisTag} buchbar={buchbar}
            />
          )}
          {z.schritt === 2 && <SchrittExtras lang={lang} a={a} setA={setA} preis={preis} produkte={produkte} />}
          {z.schritt === 3 && <SchrittKontakt lang={lang} z={z} setK={setK} setZ={setZ} setA={setA} preisFehler={preisFehler} />}
          {z.schritt === 4 && <SchrittPruefen lang={lang} z={z} preis={preis} produkte={produkte} gesamt={gesamt} anzahlung={anzahlung} titel={titel} />}
          {z.schritt === 5 && z.buchung && <SchrittFertig lang={lang} z={z} b={z.buchung} titel={titel} onNeu={neu} />}
        </div>

        {z.schritt < 5 && (
          <aside className="bs-summe" aria-live="polite">
            {a.start && buchbar(a.start, a.dauer) ? (
              <p className="bs-summe-termin">{datum(a.start, lang)} – {datum(plusTage(a.start, a.dauer), lang)} · {a.dauer} {t.tage} · {a.personen} {a.personen === 1 ? t.person : t.personen}</p>
            ) : <p className="bs-summe-termin">&nbsp;</p>}
            <div className="bs-summe-zeile">
              <span>{a.personen > 1 ? t.gesamtAlle(a.personen) : t.gesamt}</span>
              <strong>{gesamt !== null ? eur(gesamt, lang) : a.start && buchbar(a.start, a.dauer) && !preisFehler && !routeFehlt ? '…' : '–'}</strong>
            </div>
            <div className="bs-summe-zeile klein">
              <span>{t.anzahlung}{anteil !== null ? ` ${Math.round(anteil * 100)} %` : ''}</span>
              <span>{anzahlung !== null ? eur(anzahlung, lang) : '–'}</span>
            </div>
            {fehler && <p className="bs-fehler" role="alert">{fehler}</p>}
            {!fehler && preisFehler && z.schritt > 1 && <p className="bs-fehler" role="alert">{preisFehler}</p>}
            <div className="bs-nav">
              {z.schritt > 1 && <button type="button" className="btn bs-zurueck" disabled={sendet} onClick={() => geheZu((z.schritt - 1) as Zustand['schritt'])}>{t.zurueck}</button>}
              <button type="button" className="btn btn-gold bs-weiter" disabled={sendet || (z.schritt === 4 && (!preis || preisLaedt))} onClick={weiter}>
                {z.schritt === 4 ? (sendet ? t.buchtGerade : t.buchen) : t.weiter}
              </button>
            </div>
            {a.start && buchbar(a.start, a.dauer) && (
              <button type="button" className="bs-teilen" onClick={teilen}>{geteilt ? t.geteilt : z.schritt === 1 ? t.teilen : t.teilenAuswahl}</button>
            )}
          </aside>
        )}
      </div>
    </section>
  )
}

/* --------------------------------------------------------- Schritt 1 */

function SchrittTermin({ lang, kal, kalFehler, onNochmal, z, setZ, setA, hinweisTag, setHinweisTag, buchbar }: {
  lang: Lang; kal: Kalender | null; kalFehler: string | null; onNochmal: () => void; z: Zustand
  setZ: React.Dispatch<React.SetStateAction<Zustand>>; setA: (p: Partial<Auswahl>) => void
  hinweisTag: string | null; setHinweisTag: (d: string | null) => void; buchbar: (d: string, n: Dauer) => boolean
}) {
  const t = T[lang]
  const a = z.auswahl
  // Briefing Nr. 2: Kalender geladen, aber keine Starttage → derselbe Hinweis wie bei einem Ladefehler
  if (kalFehler || (kal && Object.keys(kal.tage).length === 0)) return <div className="bs-hinweis"><p>{t.fehlerLaden}</p><div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}><a href="#kontakt" className="btn btn-primary">{t.anfragen}</a><a href="tel:+4319971582" className="btn btn-ghost">+43 1 997 15 82</a><a href="https://wa.me/436602652481" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">WhatsApp</a><button type="button" className="btn btn-ghost" onClick={onNochmal}>{t.nochmal}</button></div></div>
  if (!kal || !z.monat) return <p className="bs-laedt">{t.laden}</p>

  const monate = [...new Set(Object.keys(kal.tage).map((d) => d.slice(0, 7)))].sort()
  const mi = monate.indexOf(z.monat)
  const [jahr, monat] = z.monat.split('-').map(Number)
  const ersterWt = (new Date(Date.UTC(jahr, monat - 1, 1)).getUTCDay() + 6) % 7
  const tageImMonat = new Date(Date.UTC(jahr, monat, 0)).getUTCDate()
  const ende = a.start ? plusTage(a.start, a.dauer) : ''
  const preiseMonat = Object.entries(kal.tage).filter(([d, v]) => d.startsWith(z.monat) && v[a.dauer]).map(([, v]) => v[a.dauer]!.preis)
  const waehleDauer = (n: Dauer) => {
    setHinweisTag(null)
    if (a.start && !buchbar(a.start, n)) { setHinweisTag(a.start); setA({ dauer: n, start: '' }) } else setA({ dauer: n })
  }

  return (
    <div>
      {ROUTEN[a.pkg] && (
        <div className="bs-feld">
          <span className="bs-label" id="bs-route">{t.route}</span>
          <div className="bs-optionen zwei" role="radiogroup" aria-labelledby="bs-route">
            {ROUTEN[a.pkg].map((r) => (
              <label key={r.id} className={`bs-opt${a.route === r.planyo ? ' an' : ''}`}>
                <input type="radio" name="route" checked={a.route === r.planyo} onChange={() => setA({ route: r.planyo })} />
                <span className="n">{r.name[lang]}</span>
                <span className="d">{r.text[lang]}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      <div className="bs-feld">
        <span className="bs-label">{t.dauer}</span>
        <div className="bs-segment" role="group" aria-label={t.dauer}>
          {DAUERN.map((n) => (
            <button key={n} type="button" aria-pressed={a.dauer === n} onClick={() => waehleDauer(n)}>{n} {t.tage}</button>
          ))}
        </div>
      </div>

      <div className="bs-feld">
        <div className="bs-monat">
          <button type="button" aria-label={lang === 'en' ? 'Previous month' : 'Vorheriger Monat'} disabled={mi <= 0} onClick={() => setZ((v) => ({ ...v, monat: monate[mi - 1] }))}>‹</button>
          <strong>{MONATE[lang][monat - 1]} {jahr}</strong>
          <button type="button" aria-label={lang === 'en' ? 'Next month' : 'Nächster Monat'} disabled={mi >= monate.length - 1} onClick={() => setZ((v) => ({ ...v, monat: monate[mi + 1] }))}>›</button>
        </div>
        <div className="bs-kal" role="grid">
          {WOCHE[lang].map((w) => <div key={w} className="bs-wt" aria-hidden="true">{w}</div>)}
          {Array.from({ length: ersterWt }, (_, i) => <div key={`l${i}`} />)}
          {Array.from({ length: tageImMonat }, (_, i) => {
            const d = `${z.monat}-${String(i + 1).padStart(2, '0')}`
            const k = kal.tage[d]
            const imTrip = a.start && d > a.start && d < ende
            if (k?.[a.dauer]) {
              const sel = d === a.start
              const frei = t.frei(k[a.dauer]!.frei)
              return (
                <button key={d} type="button" className={`bs-tag start${sel ? ' sel' : ''}`} aria-pressed={sel}
                  aria-label={`${datum(d, lang, true)}, ${eur(k[a.dauer]!.preis, lang)} ${t.proPerson}${frei ? `, ${frei}` : ''}`}
                  onClick={() => { setHinweisTag(null); setA({ start: d }) }}>
                  {i + 1}<small>{Math.round(k[a.dauer]!.preis)}</small>{frei && <em>{k[a.dauer]!.frei}</em>}
                </button>
              )
            }
            if (k) {
              const alt = DAUERN.filter((n) => k[n])
              return (
                <button key={d} type="button" className={`bs-tag anders${imTrip ? ' trip' : ''}`}
                  aria-label={`${datum(d, lang, true)}, ${t.nurMit(alt.join('/'))}`} onClick={() => setHinweisTag(d)}>
                  {i + 1}<small>{alt.join('/')} {lang === 'en' ? 'd' : 'T'}</small>
                </button>
              )
            }
            return <div key={d} className={`bs-tag leer${imTrip ? ' trip' : ''}`}>{i + 1}</div>
          })}
        </div>
        {!preiseMonat.length && <p className="bs-klein">{t.keinTermin(a.dauer)}</p>}
        {hinweisTag && kal.tage[hinweisTag] && (
          <div className="bs-hinweis" role="status">
            <p>{t.nichtMit(datum(hinweisTag, lang), a.dauer)}</p>
            <div className="bs-hinweis-knoepfe">
              {DAUERN.filter((n) => kal.tage[hinweisTag][n]).map((n) => (
                <button key={n} type="button" className="btn btn-primary" onClick={() => { setHinweisTag(null); setA({ dauer: n, start: hinweisTag }) }}>
                  {t.stattdessen(n)} · {eur(kal.tage[hinweisTag][n]!.preis, lang)} {t.proPerson}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bs-feld bs-zeile">
        <span className="bs-label">{t.personen}</span>
        <Stepper wert={a.personen} min={MIN_PERSONEN} max={Math.max(MIN_PERSONEN, Math.min(MAX_PERSONEN, (a.start && kal?.tage[a.start]?.[a.dauer]?.frei) || MAX_PERSONEN))} label={t.personen} onChange={(n) => setA({ personen: n, kabinen: Math.min(a.kabinen, n) })} />
      </div>
      {a.personen < 4 && <p className="bs-klein">{t.min4}</p>}
    </div>
  )
}

/* --------------------------------------------------------- Schritt 2 */

function SchrittExtras({ lang, a, setA, preis, produkte }: {
  lang: Lang; a: Auswahl; setA: (p: Partial<Auswahl>) => void; preis: Preis | null; produkte: Kalender['produkte']
}) {
  const t = T[lang]
  const opt = preis?.optionen || {}
  const extras = Object.values(EXTRAS[lang])
  const umschalten = (eid: string) => setA({ extras: a.extras.includes(eid) ? a.extras.filter((x) => x !== eid) : [...a.extras, eid] })
  // Ein Extra, das Planyo für diese Auswahl nicht zulässt (null), wird ausgeblendet.
  // Gewählte Extras werden nie automatisch entfernt: Lässt Planyo eines nicht zu,
  // scheitert schon der Gesamtpreis und der Kunde sieht Planyos Hinweis.
  const wert = (k: string) => (opt[k] === undefined ? '…' : opt[k] === null ? t.nichtVerfuegbar : opt[k] === 0 ? t.inkl : `+ ${eur(opt[k] as number, lang)}`)

  return (
    <div>
      <div className="bs-feld">
        <span className="bs-label">{t.yacht}</span>
        <div className="bs-optionen zwei">
          {(['mono', 'kat'] as const).filter((y) => y === 'mono' || !NUR_SEGELYACHT.has(a.pkg)).map((y) => (
            <label key={y} className={`bs-opt${a.yacht === y ? ' an' : ''}`}>
              <input type="radio" name="yacht" checked={a.yacht === y} onChange={() => setA({ yacht: y })} />
              <span className="n">{y === 'mono' ? t.mono : t.kat}</span>
              <span className="d">{y === 'mono' ? t.monoText : t.katText}</span>
              <span className="p">{y === 'kat' && a.yacht !== 'kat' ? wert('kat') : ''}</span>
            </label>
          ))}
        </div>
        {a.yacht === 'kat' && a.personen < 6 && <p className="bs-klein">{t.min6}</p>}
        {a.yacht === 'mono' && a.personen < 4 && <p className="bs-klein">{t.min4}</p>}
      </div>

      <div className="bs-feld">
        <span className="bs-label">{t.extras}</span>
        <div className="bs-optionen">
          {extras.filter((e) => gibtExtra(a.pkg, e.id) && opt[e.id] !== null).map((e) => (
            <label key={e.id} className={`bs-opt${a.extras.includes(e.id) ? ' an' : ''}`}>
              <input type="checkbox" checked={a.extras.includes(e.id)} onChange={() => umschalten(e.id)} />
              <span className="n">{e.name}</span>
              <span className="d">{e.id === 'Comfort_Package' && NUR_SPRIT_IM_COMFORT.has(a.pkg) ? COMFORT_MIT_SPRIT[lang] : e.text}</span>
              <span className="p">{wert(e.id)}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bs-feld">
        <span className="bs-label">{t.zusatz}</span>
        <div className="bs-optionen">
          <div className={`bs-opt menge${a.kabinen ? ' an' : ''}`}>
            <span className="n">{t.kabinen}</span>
            <span className="d">{t.kabinenText}{opt.kabine ? `: ${eur(opt.kabine, lang)}` : ''}</span>
            <Stepper wert={a.kabinen} min={0} max={Math.min(5, a.personen)} label={t.kabinen} onChange={(n) => setA({ kabinen: n })} />
          </div>
          {produkte.map((p) => {
            const [name, text] = (lang === 'en' ? PRODUKT_EN : PRODUKT_DE)[p.id] || [p.name, p.beschreibung]
            return (
              <div key={p.id} className={`bs-opt menge${a.produkte[p.id] ? ' an' : ''}`}>
                <span className="n">{name}</span>
                <span className="d">{text} · {eur(p.preis, lang)}{p.proPerson ? ` ${t.proPerson}` : ''}</span>
                <Stepper wert={a.produkte[p.id] || 0} min={0} max={p.max} label={name} onChange={(n) => setA({ produkte: { ...a.produkte, [p.id]: n } })} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------- Schritt 3 */

function SchrittKontakt({ lang, z, setK, setZ, setA, preisFehler }: {
  lang: Lang; z: Zustand; setK: (p: Partial<Kontakt>) => void; setZ: React.Dispatch<React.SetStateAction<Zustand>>
  setA: (p: Partial<Auswahl>) => void; preisFehler: string | null
}) {
  const t = T[lang]
  const k = z.kontakt
  const [code, setCode] = useState(z.auswahl.gutschein || '')
  const feld = (name: keyof Kontakt, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, voll = false) => (
    <label className={voll ? 'voll' : ''}>{label}{!extra['aria-required'] && <span aria-hidden="true"> *</span>}
      <input value={k[name]} onChange={(e) => setK({ [name]: e.target.value })} {...extra} />
    </label>
  )
  return (
    <div>
      <div className="bs-form">
        {feld('vorname', t.vorname, { autoComplete: 'given-name', required: true })}
        {feld('nachname', t.nachname, { autoComplete: 'family-name', required: true })}
        {feld('email', t.email, { type: 'email', autoComplete: 'email', required: true, inputMode: 'email' }, true)}
        {feld('adresse', t.adresse, { autoComplete: 'street-address', required: true }, true)}
        {feld('plz', t.plz, { autoComplete: 'postal-code', required: true })}
        {feld('ort', t.ort, { autoComplete: 'address-level2', required: true })}
        <label>{t.land}<span aria-hidden="true"> *</span>
          <select value={k.land} autoComplete="country" onChange={(e) => {
            const l = LAENDER.find((x) => x[0] === e.target.value)
            setK({ land: e.target.value, telefonVorwahl: l ? l[1] : k.telefonVorwahl })
          }}>
            {LAENDER.map(([iso, , de, en]) => <option key={iso} value={iso}>{lang === 'en' ? en : de}</option>)}
          </select>
        </label>
        <div className="bs-tel">
          <label>{t.vorwahl}<span aria-hidden="true"> *</span>
            <span className="bs-plus"><span aria-hidden="true">+</span><input value={k.telefonVorwahl} inputMode="numeric" autoComplete="tel-country-code" onChange={(e) => setK({ telefonVorwahl: e.target.value.replace(/\D/g, '') })} /></span>
          </label>
          <label>{t.telefon}<span aria-hidden="true"> *</span>
            <input value={k.telefon} type="tel" autoComplete="tel-national" required onChange={(e) => setK({ telefon: e.target.value })} />
          </label>
        </div>
        <label className="voll">{t.anmerkungen}
          <textarea value={k.anmerkungen} rows={3} maxLength={1500} onChange={(e) => setK({ anmerkungen: e.target.value })} />
        </label>
        <label className="voll">{t.gutschein}
          <span className="bs-gutschein">
            <input value={code} onChange={(e) => setCode(e.target.value.trim())} autoComplete="off" />
            <button type="button" className="btn" onClick={() => setA({ gutschein: code })}>{t.gutscheinPruefen}</button>
          </span>
          {z.auswahl.gutschein && !preisFehler && <span className="bs-ok">{t.gutscheinOk}</span>}
        </label>
      </div>
      <label className="bs-agb">
        <input type="checkbox" checked={z.agb} onChange={(e) => setZ((v) => ({ ...v, agb: e.target.checked }))} />
        <span>{t.agb[0]}<Link to={t.agbPfad} target="_blank">{t.agb[1]}</Link>{t.agb[2]}<Link to={t.dsPfad} target="_blank">{t.agb[3]}</Link>{t.agb[4]}</span>
      </label>
    </div>
  )
}

/* --------------------------------------------------------- Schritt 4 */

function SchrittPruefen({ lang, z, preis, produkte, gesamt, anzahlung, titel }: {
  lang: Lang; z: Zustand; preis: Preis | null; produkte: Kalender['produkte']; gesamt: number | null; anzahlung: number | null; titel: string
}) {
  const t = T[lang]
  const a = z.auswahl
  const k = z.kontakt
  const ex = EXTRAS[lang]
  return (
    <dl className="bs-pruefen">
      <div><dt>{lang === 'en' ? 'Trip' : 'Reise'}</dt><dd>{titel}</dd></div>
      <div><dt>{t.termin}</dt><dd>{datum(a.start, lang, true)} – {datum(plusTage(a.start, a.dauer), lang, true)} ({a.dauer} {t.tage})</dd></div>
      {a.route && <div><dt>{t.route}</dt><dd>{routeZu(a.pkg, a.route)?.name[lang] ?? a.route}</dd></div>}
      <div><dt>{t.personen}</dt><dd>{a.personen} · {a.yacht === 'kat' ? t.kat : t.mono}</dd></div>
      {a.extras.length > 0 && <div><dt>{t.extras}</dt><dd>{a.extras.map((e) => ex[e]?.name || e).join(', ')}</dd></div>}
      {a.kabinen > 0 && <div><dt>{t.kabinen}</dt><dd>{a.kabinen}</dd></div>}
      {a.gutschein && <div><dt>{lang === 'en' ? 'Voucher' : 'Gutschein'}</dt><dd>{a.gutschein}</dd></div>}
      <div className="sep"><dt>{t.reise}</dt><dd>{preis ? eur(preis.reise, lang) : '…'}</dd></div>
      {produkte.filter((p) => a.produkte[p.id]).map((p) => {
        const name = ((lang === 'en' ? PRODUKT_EN : PRODUKT_DE)[p.id] || [p.name])[0]
        const n = a.produkte[p.id]
        return <div key={p.id}><dt>{n > 1 ? `${n} × ` : ''}{name}</dt><dd>{eur(p.preis * n * (p.proPerson ? a.personen : 1), lang)}</dd></div>
      })}
      <div className="summe"><dt>{a.personen > 1 ? t.gesamtAlle(a.personen) : t.gesamt}</dt><dd>{gesamt !== null ? eur(gesamt, lang) : '…'}</dd></div>
      <div><dt>{t.anzahlung}</dt><dd>{anzahlung !== null ? eur(anzahlung, lang) : '…'}</dd></div>
      <p className="bs-klein">{t.zahlungHinweis}</p>
      {a.personen < 4 && <p className="bs-klein">{t.min4}</p>}
      {a.yacht === 'kat' && a.personen < 6 && <p className="bs-klein">{t.min6}</p>}
      <div className="sep"><dt>{t.gebuchtVon}</dt><dd>{k.vorname} {k.nachname}<br />{k.email}<br />+{k.telefonVorwahl} {k.telefon}</dd></div>
    </dl>
  )
}

/* --------------------------------------------------------- Schritt 5 */

declare global {
  interface Window { trustbadge?: { remove?: () => void; reInitialize?: () => void } }
}

function SchrittFertig({ lang, z, b, titel, onNeu }: { lang: Lang; z: Zustand; b: Buchung; titel: string; onNeu: () => void }) {
  const t = T[lang]
  // Trusted Shops: Bewertungseinladung mit Endbetrag inkl. Zusatzprodukten und
  // Reiseende im Format JJJJ-MM-TT. Das Trustbadge ist in der SPA schon geladen
  // und muss den Checkout-Block neu erkennen.
  useEffect(() => {
    if (b.sandbox) return
    try { window.trustbadge?.remove?.(); window.trustbadge?.reInitialize?.() } catch { /* Badge optional */ }
  }, [b])
  return (
    <div className="bs-fertig">
      <div className="bs-haken" aria-hidden="true">✓</div>
      <h3>{t.danke(`${z.kontakt.vorname} ${z.kontakt.nachname}`)}</h3>
      <p>{t.bestaetigungMail(z.kontakt.email)}</p>
      {b.sandbox && <p className="bs-sandbox">{t.sandbox}</p>}
      <dl className="bs-pruefen">
        <div><dt>{t.buchungsnr}</dt><dd><strong>{b.reservationId}</strong></dd></div>
        <div><dt>{lang === 'en' ? 'Trip' : 'Reise'}</dt><dd>{titel}</dd></div>
        <div><dt>{t.termin}</dt><dd>{datum(b.start, lang, true)} – {datum(b.ende, lang, true)}</dd></div>
        <div><dt>{t.personen}</dt><dd>{b.personen}</dd></div>
        <div className="summe"><dt>{t.gesamt}</dt><dd>{eur(b.gesamt, lang)}</dd></div>
        {b.anzahlung !== null && <div><dt>{t.anzahlung}</dt><dd><strong>{eur(b.anzahlung, lang)}</strong></dd></div>}
      </dl>
      {b.zahlungsLink ? (
        <>
          <a className="btn btn-gold bs-zahlen" href={b.zahlungsLink} rel="noopener">{t.bezahlen}</a>
          <p className="bs-klein">{t.zahlungHinweis} {t.ueberweisung}</p>
        </>
      ) : <p className="bs-klein">{t.teilweise}</p>}
      <div className="bs-kontakt">
        <strong>{t.fragen}</strong>
        <span>E-Mail: <a href="mailto:info@yacht-urlaub.net">info@yacht-urlaub.net</a></span>
        <span>{lang === 'en' ? 'Phone' : 'Telefon'}: <a href="tel:+4319971582">+43 1 997 15 82</a></span>
        <span>WhatsApp: <a href="https://wa.me/436602652481">+43 660 2652481</a></span>
      </div>
      {/* Trusted Shops Checkout-Block (unsichtbar, wird vom Trustbadge gelesen) */}
      {!b.sandbox && (
        <div id="trustedShopsCheckout" style={{ display: 'none' }}>
          <span id="tsCheckoutOrderNr">{b.reservationId}</span>
          <span id="tsCheckoutBuyerEmail">{z.kontakt.email}</span>
          <span id="tsCheckoutOrderAmount">{b.gesamt.toFixed(2)}</span>
          <span id="tsCheckoutOrderCurrency">EUR</span>
          <span id="tsCheckoutOrderPaymentType">{b.zahlungsLink ? 'CREDIT_CARD' : 'PREPAYMENT'}</span>
          <span id="tsCheckoutOrderEstDeliveryDate">{b.ende}</span>
        </div>
      )}
      <button type="button" className="btn bs-zurueck" onClick={onNeu}>{t.weitere}</button>
    </div>
  )
}

/* --------------------------------------------------------- Bausteine */

function Stepper({ wert, min, max, label, onChange }: { wert: number; min: number; max: number; label: string; onChange: (n: number) => void }) {
  return (
    <span className="bs-stepper">
      <button type="button" aria-label={`${label} −`} disabled={wert <= min} onClick={() => onChange(Math.max(min, wert - 1))}>−</button>
      <output aria-live="polite">{wert}</output>
      <button type="button" aria-label={`${label} +`} disabled={wert >= max} onClick={() => onChange(Math.min(max, wert + 1))}>+</button>
    </span>
  )
}
