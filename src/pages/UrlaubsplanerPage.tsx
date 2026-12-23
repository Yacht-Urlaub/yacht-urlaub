import { useEffect, useRef, useState } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import SEO from '../components/SEO'
import { AnchorIcon } from '../components/Icons'
import { useLang, MAIL, isEnHost, BASE_DE, BASE_EN, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'
import { trackEvent } from '../analytics'
import RecaptchaHinweis from '../components/RecaptchaHinweis'

// Optionen 1:1 vom Original-Urlaubsplaner (yacht-urlaub.net/urlaubsplaner)
// imgInnen: Innenansicht, blendet beim Hover/Fokus über die Außenansicht
// (siehe .yacht-card-Regeln im <style>-Block am Ende der Datei)
const yachtTypes = [
  { id: 'Gemütliche Segelyacht', label: 'Gemütliche Segelyacht', img: '/images/urlaubsplaner/segelyacht-aussen.webp', imgInnen: '/images/urlaubsplaner/segelyacht-innen.webp' },
  { id: 'Geräumiger Katamaran', label: 'Geräumiger Katamaran', img: '/images/urlaubsplaner/katamaran-aussen.webp', imgInnen: '/images/urlaubsplaner/katamaran-innen.webp' },
  { id: 'Luxuriöse Motoryacht', label: 'Luxuriöse Motoryacht', img: '/images/urlaubsplaner/motoryacht-aussen.webp', imgInnen: '/images/urlaubsplaner/motoryacht-innen.webp' },
]

const reviere = [
  'Kroatien', 'Griechenland', 'Italien (Festland)', 'Sardinien', 'Sizilien', 'Karibik',
  'Thailand', 'Seychellen', 'Balearen (Spanien)', 'Kanaren (Spanien)', 'Azoren (Portugal)', 'Südsee',
]

// Briefing PR 108 Nr. 33: eigene Option für Unentschlossene + kurze Empfehlung je Revier.
// Empfehlungen nur aus den Package-Tags (Packages.tsx: Kroatien Einsteiger/Familie, Griechenland Familie, Karibik Freunde).
const REVIER_BERATEN = 'Weiß ich noch nicht – bitte beraten'
const REVIER_TIPP: Record<string, { de: string; en: string }> = {
  Kroatien: { de: 'ideal für Einsteiger und Familien', en: 'ideal for beginners and families' },
  Griechenland: { de: 'gut für Familien und Freunde', en: 'good for families and friends' },
  Karibik: { de: 'für Freunde und Entdecker', en: 'for friends and explorers' },
}

const buchungsAbsichten = [
  '... so bald wie möglich buchen.',
  '... in den nächsten Wochen buchen.',
  '... derzeit noch nicht buchen. Ich erkundige mich nur.',
]

const gruppenGroessen = [
  '3 oder weniger - Bitte Link für WhatsApp-Info Gruppe zuschicken',
  '4', '5', '6', '7', '8', '9', '10', '11', '12',
  'mehr als 12, aufgeteilt auf mehrere Yachten',
]

const kommunikationsWege = ['E-Mail', 'Whatsapp', 'Facebook', 'Skype', 'Telefon/persönlich']

const erfahrenOptionen = ['Freunde und Bekannte', 'Online-Suche (Website)', 'Facebook', 'Instagram', 'Ferien-Messe', 'Sonstiges']

const steps = ['Yachtauswahl', 'Revierauswahl', 'Terminplanung', 'Crew & Kommunikation', 'Kontaktperson']

// GA4/Meta-Messung (docs/analytics.md, Abschnitt "Urlaubsplaner"): Parameterwerte sind
// sprachunabhaengig (DE und EN schreiben dieselben Werte), keine personenbezogenen Daten.
const STEP_KEYS = ['yacht', 'destination', 'dates', 'crew', 'contact']
const YACHT_KEYS: Record<string, string> = {
  'Gemütliche Segelyacht': 'segelyacht',
  'Geräumiger Katamaran': 'katamaran',
  'Luxuriöse Motoryacht': 'motoryacht',
  'Beratung gewünscht': 'beratung', // = BERATEN_ID (unten definiert)
}
const PLANNER_STARTED_KEY = 'yu_planner_started'

/** "Italien (Festland)" -> "italien", "Südsee" -> "suedsee"; mehrere Reviere kommagetrennt. */
function destinationParam(reviere: string[], sonstiges: string): string | undefined {
  const keys = reviere.map(r => r === REVIER_BERATEN ? 'beratung' :
    r.toLowerCase().replace(/\s*\(.*?\)/g, '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
  if (sonstiges.trim()) keys.push('sonstiges')
  return keys.length ? keys.join(',') : undefined
}

// Wert fuer form.yacht, wenn die "Beraten lassen"-Kachel gewaehlt wird (wie
// yachtTypes[].id immer auf Deutsch, unabhaengig von der Anzeigesprache —
// das Formular geht intern ans deutschsprachige Team).
const BERATEN_ID = 'Beratung gewünscht'

// Anzeigetexte fuer die englische Seite. Die gespeicherten Werte (value) bleiben
// deutsch — das Formular geht ans deutschsprachige Team —, nur die Beschriftung
// wird uebersetzt (Schritte 2-5 und Zusammenfassung waren auf Englisch deutsch).
const optEn: Record<string, Record<string, string>> = {
  yachts: {
    'Gemütliche Segelyacht': 'Comfortable sailing yacht', 'Geräumiger Katamaran': 'Spacious catamaran',
    'Luxuriöse Motoryacht': 'Luxurious motor yacht', [BERATEN_ID]: 'Advice wanted',
  },
  reviere: {
    [REVIER_BERATEN]: 'Not sure yet – please advise me',
    Kroatien: 'Croatia', Griechenland: 'Greece', 'Italien (Festland)': 'Italy (mainland)', Sardinien: 'Sardinia',
    Sizilien: 'Sicily', Karibik: 'Caribbean', Thailand: 'Thailand', Seychellen: 'Seychelles',
    'Balearen (Spanien)': 'Balearic Islands (Spain)', 'Kanaren (Spanien)': 'Canary Islands (Spain)',
    'Azoren (Portugal)': 'Azores (Portugal)', Südsee: 'South Seas',
  },
  gruppen: {
    '3 oder weniger - Bitte Link für WhatsApp-Info Gruppe zuschicken': '3 or fewer – please send me the link to the WhatsApp info group',
    'mehr als 12, aufgeteilt auf mehrere Yachten': 'more than 12, split across several yachts',
  },
  komm: { 'E-Mail': 'Email', Whatsapp: 'WhatsApp', 'Telefon/persönlich': 'Phone / in person' },
  erfahren: {
    'Freunde und Bekannte': 'Friends and acquaintances', 'Online-Suche (Website)': 'Online search (website)',
    'Ferien-Messe': 'Holiday fair', Sonstiges: 'Other',
  },
}

const fadeIn = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
}

// Alt-Texte je Sprache, gleiche Reihenfolge wie yachtTypes
const yachtAlt = {
  de: [
    'Segelyacht von oben auf tiefblauem Meer mit Crew auf der Badeplattform',
    'Segel-Katamaran mit großem Segel vor einer Küste bei Abendlicht',
    'Motoryacht mit Flybridge in voller Fahrt auf dem Meer',
  ],
  en: [
    'Sailing yacht seen from above on deep blue water with crew on the swim platform',
    'Sailing catamaran with a large sail off a coastline in evening light',
    'Flybridge motor yacht at speed on the open sea',
  ],
}

// Kurzfassung der Schiffstyp-Beschreibungen aus /yachten (data/yachten.ts,
// data/yachtenEn.ts) und der FAQ (pages/FaqPage.tsx, data/faqEn.ts) — bei
// inhaltlichen Aenderungen dort hier nachziehen.
const planerInfo = {
  de: {
    guideH: 'Welcher Schiffstyp passt zu mir?',
    guide: [
      ['Segelyacht (Monohull)', 'Die häufigste Bauart mit der größten Auswahl – und zugleich die günstigste Form.'],
      ['Katamaran', 'Sehr viel Platz und Komfort, gemütlich während der Fahrt.'],
      ['Motoryacht', 'Die luxuriöse Art: schnell von A nach B, mit exklusiverer Ausstattung und kraftvollen Motoren (bis zu 1000 PS und mehr).'],
    ],
    guideNote: 'Noch unsicher? Wähle „Beraten lassen“ – wir helfen bei der Wahl.',
    faqH: 'Häufige Fragen zum Urlaubsplaner',
    faq: [
      { q: 'Was kostet der Urlaubsplaner?', a: 'Nichts: Der Urlaubsplaner ist kostenlos und unverbindlich. Nach deiner Anfrage erhältst du ein Angebot und kannst deine Wunschyacht sieben Tage lang unverbindlich reservieren (Option).' },
      { q: 'Wie lange dauert der Urlaubsplaner?', a: 'Es sind nur 5 kurze Schritte: Yachtauswahl, Revierauswahl, Terminplanung, Crew & Kommunikation und deine Kontaktdaten. Danach melden wir uns persönlich bei dir.' },
      { q: 'Brauche ich Segelerfahrung oder einen Bootsführerschein?', a: 'Nein. Es werden keine Vorkenntnisse im Segeln vorausgesetzt, und für unsere Segeltörns mit Skipper ist kein Bootsführerschein erforderlich – der Skipper übernimmt die gesamte Navigation und Verantwortung an Bord.' },
      { q: 'Was unterscheidet eine Segelyacht von einer Motoryacht?', a: 'Beide Yachtarten sind motorisiert. Motoryachten bieten mehr Platz und stärkere Motoren (Geschwindigkeiten von bis zu 40 Knoten und mehr). Segelyachten sind etwas leiser während der Fahrt, günstiger und nutzen Windkraft.' },
    ],
  },
  en: {
    guideH: 'Which type of boat suits me?',
    guide: [
      ['Sailing yacht (monohull)', 'The most common type with by far the widest choice – and also the most affordable.'],
      ['Catamaran', 'Plenty of space and comfort, and pleasantly steady while underway.'],
      ['Motor yacht', 'The luxurious option: get from A to B quickly, with more exclusive fittings and powerful engines (up to 1,000 hp and more).'],
    ],
    guideNote: 'Not sure yet? Choose “Get advice” – we will help you decide.',
    faqH: 'Frequently asked questions about the holiday planner',
    faq: [
      { q: 'How much does the holiday planner cost?', a: 'Nothing: the holiday planner is free and non-binding. After your enquiry you receive an offer and can reserve your preferred yacht without obligation for seven days (option).' },
      { q: 'How long does the holiday planner take?', a: 'Just 5 short steps: choice of yacht, sailing area, schedule, crew & communication and your contact details. After that we get in touch with you personally.' },
      { q: 'Do I need sailing experience or a boating licence?', a: "No. No prior sailing experience is required, and a boating licence isn't needed for our skippered sailing trips – the skipper handles all navigation and responsibility on board." },
      { q: 'What is the difference between a sailing yacht and a motor yacht?', a: 'Both types are motorised. Motor yachts offer more space and more powerful engines (speeds of up to 40 knots and more). Sailing yachts are a little quieter underway, more affordable and use wind power.' },
    ],
  },
}

type FormData = {
  yacht: string
  reviere: string[]
  revierSonstiges: string
  beginn: string
  flexibel: boolean
  dauer: string
  buchung: string
  anmerkung: string
  personen: string
  kommunikation: string[]
  kommunikationSonstiges: string
  vorname: string
  nachname: string
  geburtsjahr: string
  email: string
  telefon: string
  newsletter: boolean
  erfahren: string
}

const inputStyle = {
  width: '100%', padding: '11px 14px', border: '1.5px solid var(--gray-mid)', borderRadius: '4px',
  fontSize: '0.9rem', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', outline: 'none', boxSizing: 'border-box',
} as const
const labelStyle = { display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '6px' } as const

const pl = {
  de: {
    tag: 'Anfrage starten – mit dem YACHT-URLAUBsplaner', h1: 'Urlaubsplaner',
    sub: 'In 5 kurzen Schritten klären wir die wichtigsten Fragen zu deinem Urlaub ab. Danach kannst du dich gemütlich zurücklehnen – den Rest der Organisation übernehmen wir! Alles natürlich unverbindlich und kostenlos!',
    steps: ['Yachtauswahl', 'Revierauswahl', 'Terminplanung', 'Crew & Kommunikation', 'Kontaktperson'],
    s1h: 'Yachtauswahl', s1sub: "Zuerst einmal zu deinem Schiffstyp: Was darf's denn sein?",
    yachts: ['Gemütliche Segelyacht', 'Geräumiger Katamaran', 'Luxuriöse Motoryacht'],
    beraten: 'Beraten lassen', beratenTag: 'Noch nicht sicher?', beratenSub: 'Wir helfen bei der Wahl',
    s2h: 'Wo willst du den Urlaub verbringen?',
    s2sub: 'Habt ihr euch in der Crew schon Gedanken über ein Urlaubsziel gemacht? Es gibt viele schöne Yacht-Urlaubsreviere auf dieser Welt. Wenn dein Wunschziel nicht dabei ist, trag deine Ideen einfach unter Sonstiges ein.',
    beratenRevier: 'Weiß ich noch nicht – bitte beraten',
    flexibel: 'Zeitraum noch flexibel (Monat statt Tag)', beginMonat: 'Wunschmonat *', wahlMonat: 'Monat wählen …',
    startInfo: '5 kurze Schritte · kostenlos und unverbindlich',
    kontaktZweck: 'Deine Kontaktdaten brauchen wir nur, um dir persönliche Vorschläge zu schicken; mit dem Absenden buchst oder kaufst du nichts.',
    multi: '(Mehrfachauswahl möglich)', other: 'Sonstiges:', otherPh: 'Dein Wunschziel oder Gedanken dazu …',
    s3h: 'Terminplanung',
    s3sub: 'Wann willst du mit deiner Crew in den Urlaub fahren? Gib bitte deinen Wunsch-Anreisetag an. Noch kein fixer Termin? Dann setz das Häkchen „Zeitraum noch flexibel“ und wähl den Monat.',
    begin: 'Beginn deines Urlaubs *',
    beginHint: 'In der Hauptsaison Juni–Sept. gilt in Europa grundsätzlich Samstag oder Mittwoch Anreise, Mindestdauer 7 Tage. Kurztrips nur in den Monaten März bis Mai bzw. Oktober möglich.',
    dauer: 'Und die Dauer in Tagen *', wish: 'Ich möchte meine Reise ... *',
    wishes: ['... so bald wie möglich buchen.', '... in den nächsten Wochen buchen.', '... derzeit noch nicht buchen. Ich erkundige mich nur.'],
    notes: 'Anmerkung/Wünsche', notesPh: 'Besondere Wünsche, alternative Termine, Erfahrung, Budget …',
    s4h: 'Crew & Kommunikation',
    s4sub: 'Es gibt viele verschiedene Kommunikationsmöglichkeiten für die Planung. Über welche Plattform tauschst du dich mit deiner Crew am ehesten aus?',
    group: 'Wieviele Personen umfasst deine Gruppe? *',
    komm: 'Wie bzw. wo soll die Planung deines Urlaubs stattfinden? (Mehrauswahl möglich)',
    s5h: 'Kontaktperson',
    s5sub: 'Sehr gut, du hast es fast geschafft! Last, but not least, wollen wir natürlich wissen, wer du bist. Du bist unsere Ansprechperson für die erste Kontaktaufnahme – natürlich alles unverbindlich und kostenlos.',
    yacht: 'Yacht', revier: 'Revier', termin: 'Termin', gruppe: 'Gruppe', tage: 'Tage',
    vn: 'Vorname *', nn: 'Nachname *', geb: 'Geburtsjahr *', gebPh: 'z.B. 1984', mail: 'E-Mail *',
    tel: 'Telefonnummer *', telPh: 'mit Ländervorwahl bitte (+49/+43/+41)', nl: 'Zum Newsletter anmelden',
    privacy: 'Yacht-Urlaub wird die Informationen, die du in diesem Formular angibst, dazu verwenden, mit dir in Kontakt zu bleiben und dir Updates und Marketing-Informationen per E-Mail zu übermitteln. Wir werden deine Informationen mit Sorgfalt und Respekt behandeln. Weitere Informationen zu unseren Datenschutzpraktiken findest du auf unserer',
    website: 'Website', found: 'Wie hast du von uns erfahren?', wahl: 'Bitte wählen …',
    submit: 'Abschicken — kostenlos & unverbindlich →', nospam: 'Wir melden uns persönlich. Kein Spam.',
    thanks: (n: string) => `Vielen Dank, ${n}!`,
    thanksSub: 'Wir haben deine Anfrage erhalten und melden uns schnellstmöglich bei dir — persönlich, ohne automatische Antwort.',
    back: '← Zurück', home: 'Zurück zur Startseite', homeHref: '/',
    dauerErr: 'Bitte eine Dauer zwischen 3 und 42 Tagen angeben.', datumErr: 'Bitte ein Datum in der Zukunft wählen.',
    nav: ['Weiter zur Revierauswahl', 'Weiter zur Terminplanung', 'Vorletzter Schritt: Kommunikation & Crew', 'Letzter Schritt: Deine Kontaktdaten'],
    altText: 'Urlaubsplaner zu langwierig? Alternativ kannst du gerne unser', altForm: 'kurzes Anfrage-Formular', altUse: 'verwenden!',
    bareboat: 'Für BAREBOAT-CHARTER Anfragen (nur Yacht ohne Skipper) bitte', bareboatForm: 'dieses Formular', bareboatUse: 'verwenden.',
    fixe: 'FIXE ROUTE BUCHEN', nurYacht: '„Nur Yacht"-Anfrage', buchHref: '/buchen', charterHref: '/charter',
    datenschutzHref: '/datenschutz',
  },
  en: {
    tag: 'Get a quote – with the YACHT-HOLIDAY planner', h1: 'Holiday planner',
    sub: 'In 5 short steps we clarify the most important questions about your holiday. Then you can sit back and relax – we take care of the rest of the organisation! All non-binding and free of charge!',
    steps: ['Choice of yacht', 'Sailing area', 'Schedule', 'Crew & communication', 'Contact person'],
    s1h: 'Choice of yacht', s1sub: 'First of all, your type of boat: what shall it be?',
    yachts: ['Comfortable sailing yacht', 'Spacious catamaran', 'Luxurious motor yacht'],
    beraten: 'Get advice', beratenTag: 'Not sure yet?', beratenSub: "We'll help you choose",
    s2h: 'Where do you want to spend your holiday?',
    s2sub: 'Have you and your crew already thought about a destination? There are many beautiful yacht sailing areas in this world. If your dream destination is not listed, just enter your thoughts under Other.',
    beratenRevier: 'Not sure yet – please advise me',
    flexibel: 'Dates still flexible (month instead of day)', beginMonat: 'Preferred month *', wahlMonat: 'Choose a month …',
    startInfo: '5 short steps · free and non-binding',
    kontaktZweck: 'We only need your contact details to send you personal suggestions; submitting does not book or buy anything.',
    multi: '(multiple selection possible)', other: 'Other:', otherPh: 'Your dream destination or thoughts …',
    s3h: 'Schedule',
    s3sub: 'When do you want to go on holiday with your crew? Please state your preferred arrival day. No fixed date yet? Tick “Dates still flexible” and choose a month.',
    begin: 'Start of your holiday *',
    beginHint: 'In high season June–Sept. in Europe arrival is generally Saturday or Wednesday, minimum duration 7 days. Short trips only possible March to May and October.',
    dauer: 'And the duration in days *', wish: 'I would like to book my trip ... *',
    wishes: ['... as soon as possible.', '... within the next weeks.', '... not yet. I am just inquiring.'],
    notes: 'Notes', notesPh: 'Special wishes, alternative dates, experience, budget …',
    s4h: 'Crew & communication',
    s4sub: 'There are many different ways to communicate for planning. Which platform do you most likely use to communicate with your crew?',
    group: 'How many people are in your group? *',
    komm: 'How or where should the planning of your holiday take place? (multiple selection possible)',
    s5h: 'Contact person',
    s5sub: 'Very good, you have almost made it! Last but not least, we would like to know who you are. You are our reference person for the first contact – all non-binding and free of charge, of course.',
    yacht: 'Yacht', revier: 'Area', termin: 'Date', gruppe: 'Group', tage: 'days',
    vn: 'First name *', nn: 'Last name *', geb: 'Year of birth *', gebPh: 'e.g. 1984', mail: 'Email *',
    tel: 'Telephone number *', telPh: 'with country code please (+49/+43/+41)', nl: 'Subscribe to the newsletter',
    privacy: 'Yacht-Holiday will use the information you provide on this form to stay in touch with you and to send you updates and marketing information by email. We will treat your information with care and respect. For more information about our privacy practices please visit our',
    website: 'website', found: 'How did you hear about us?', wahl: 'Please choose …',
    submit: 'Submit — free & non-binding →', nospam: 'We will reply personally. No spam.',
    thanks: (n: string) => `Thank you, ${n}!`,
    thanksSub: 'We have received your request and will get back to you as soon as possible — personally, without an automatic reply.',
    back: '← Back', home: 'Back to homepage', homeHref: '/en',
    dauerErr: 'Please enter a duration between 3 and 42 days.', datumErr: 'Please choose a date in the future.',
    nav: ['Continue to sailing area', 'Continue to schedule', 'Second to last step: communication & crew', 'Last step: your contact details'],
    altText: 'Holiday planner too lengthy? You are welcome to use our', altForm: 'short inquiry form', altUse: 'instead!',
    bareboat: 'For BAREBOAT charter requests (yacht only, without skipper) please use', bareboatForm: 'this form', bareboatUse: '.',
    fixe: 'BOOK A FIXED ROUTE', nurYacht: '"Yacht only" request', buchHref: '/en/book-now', charterHref: '/en/charter/yacht-charter',
    datenschutzHref: '/en/data-privacy',
  },
}

export default function UrlaubsplanerPage() {
  const lang = useLang()
  const s = pl[lang]
  const [step, setStep] = useState(0)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [form, setForm] = useState<FormData>({
    yacht: '', reviere: [], revierSonstiges: '',
    beginn: '', flexibel: false, dauer: '7', buchung: '', anmerkung: '',
    personen: '', kommunikation: [], kommunikationSonstiges: '',
    vorname: '', nachname: '', geburtsjahr: '', email: '', telefon: '',
    newsletter: false, erfahren: '',
  })

  // Beim Schrittwechsel zurueck an den Anfang des Formulars (Fortschrittsanzeige) —
  // sonst bleibt man auf Mobilgeraeten mitten/unten auf der Folgeseite stehen.
  const formTopRef = useRef<HTMLDivElement>(null)
  const prevStep = useRef(step)
  useEffect(() => {
    if (prevStep.current === step) return
    prevStep.current = step
    formTopRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }, [step])
  // Nach dem Absenden steht die Danke-Meldung oben — dorthin springen.
  useEffect(() => {
    if (sent) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [sent])

  // Messung: Revier (falls schon gewaehlt) an jedes Ereignis haengen
  const destParam = destinationParam(form.reviere, form.revierSonstiges)
  // planner_start: erste echte Interaktion, einmal pro Sitzung (Browser-Tab), nicht pro Seitenaufruf
  const startedRef = useRef(false)
  const trackStart = () => {
    if (startedRef.current) return
    startedRef.current = true
    try {
      if (sessionStorage.getItem(PLANNER_STARTED_KEY)) return
      sessionStorage.setItem(PLANNER_STARTED_KEY, '1')
    } catch {
      // sessionStorage gesperrt: dann gilt nur der Merker pro Seitenaufruf
    }
    trackEvent('planner_start')
  }
  // Jeder Schrittwechsel (weiter, zurueck, Klick auf einen abgeschlossenen Schritt) laeuft hier durch
  const goStep = (target: number) => {
    if (target === step || target < 0 || target >= STEP_KEYS.length) return
    setStep(target)
    trackEvent('planner_step', { step_number: target + 1, step_name: STEP_KEYS[target], ...(destParam ? { destination: destParam } : {}) })
  }
  const selectYacht = (id: string) => {
    trackStart()
    setForm(prev => ({ ...prev, yacht: id }))
    trackEvent('planner_yacht_select', { yacht_model: YACHT_KEYS[id] ?? id, ...(destParam ? { destination: destParam } : {}) })
  }

  const update = <K extends keyof FormData>(key: K, val: FormData[K]) => {
    trackStart()
    setForm(prev => ({ ...prev, [key]: val }))
  }

  const toggleArr = (key: 'reviere' | 'kommunikation', val: string) => {
    trackStart()
    setForm(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(v => v !== val) : [...prev[key], val],
    }))
  }

  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const dauerNum = Number(form.dauer)
  const dauerOk = Number.isInteger(dauerNum) && dauerNum >= 3 && dauerNum <= 42
  // Nr. 34: Datum bleibt Pflicht; mit „Zeitraum noch flexibel“ reicht der Monat
  const beginnOk = form.flexibel
    ? /^\d{4}-\d{2}$/.test(form.beginn) && form.beginn >= today.slice(0, 7)
    : /^\d{4}-\d{2}-\d{2}$/.test(form.beginn) && form.beginn >= today

  const canNext = () => {
    if (step === 0) return !!form.yacht
    if (step === 1) return form.reviere.length > 0 || !!form.revierSonstiges
    if (step === 2) return beginnOk && dauerOk && !!form.buchung
    if (step === 3) return !!form.personen
    return !!form.vorname && !!form.nachname && !!form.geburtsjahr && !!form.email && !!form.telefon
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setFailed(false)
    const ok = await sendForm('urlaubsplaner', {
      yacht: form.yacht,
      reviere: [...form.reviere, form.revierSonstiges && `sonstiges: ${form.revierSonstiges}`].filter(Boolean).join(', '),
      beginn: form.flexibel ? `flexibel, Monat ${form.beginn}` : form.beginn,
      dauer: form.dauer,
      buchung: form.buchung,
      anmerkung: form.anmerkung,
      personen: form.personen,
      kommunikation: [...form.kommunikation, form.kommunikationSonstiges && `sonstiges: ${form.kommunikationSonstiges}`].filter(Boolean).join(', '),
      vorname: form.vorname,
      nachname: form.nachname,
      geburtsjahr: form.geburtsjahr,
      email: form.email,
      telefon: form.telefon,
      newsletter: form.newsletter ? 'ja' : 'nein',
      erfahren: form.erfahren,
    })
    setSending(false)
    // Frueher wurde der Erfolg ungeprueft gemeldet — auch wenn nichts ankam.
    if (ok) {
      // generate_lead (form_name "urlaubsplaner") sendet sendForm bereits selbst: hier nicht doppelt zaehlen.
      trackEvent('planner_submit', { yacht_model: YACHT_KEYS[form.yacht] ?? form.yacht, ...(destParam ? { destination: destParam } : {}) })
      setSent(true)
    } else setFailed(true)
  }

  const info = planerInfo[lang]
  const en = lang === 'en'
  const loc = (group: keyof typeof optEn, v: string) => (en ? optEn[group][v] ?? v : v)
  const stepNow = en ? `Step ${step + 1} of ${s.steps.length}: ${s.steps[step]}` : `Schritt ${step + 1} von ${s.steps.length}: ${s.steps[step]}`
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${withSlash(en ? '/holiday-planner' : '/urlaubsplaner')}`
  const metaTitle = en ? 'Holiday planner – request your sailing holiday | Yacht-Holiday' : 'Urlaubsplaner – Segelurlaub unverbindlich anfragen | Yacht-Urlaub'
  const metaDesc = en
    ? 'Request your sailing holiday in 5 steps: choose sailing yacht, catamaran or motor yacht, sailing area, dates and crew – free, non-binding and with personal advice.'
    : 'Segelurlaub in 5 Schritten anfragen: Segelyacht, Katamaran oder Motoryacht, Revier, Termin und Crew wählen – kostenlos, unverbindlich und mit persönlicher Beratung.'
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: metaTitle,
      description: metaDesc,
      url: pageUrl,
      inLanguage: lang,
      image: `${base}/images/urlaubsplaner/og-urlaubsplaner.jpg`,
      isPartOf: { '@type': 'WebSite', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: en ? 'Home' : 'Startseite', item: `${base}/` },
        { '@type': 'ListItem', position: 2, name: s.h1, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: en ? 'Request a sailing holiday with the holiday planner' : 'Segelurlaub mit dem Urlaubsplaner anfragen',
      description: metaDesc,
      totalTime: 'PT5M',
      step: s.steps.map((st, i) => ({ '@type': 'HowToStep', position: i + 1, name: st })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: info.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]

  return (
    <main className="seite-klar" style={{ paddingTop: '72px', minHeight: '100vh', background: 'var(--gray-light)' }}>
      <SEO
        title={metaTitle}
        description={metaDesc}
        image="/images/urlaubsplaner/og-urlaubsplaner.jpg"
        schema={schema}
      />

      {/* Hero */}
      <div style={{ background: 'var(--navy)', padding: '3.5rem 0 3rem' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--blue-light)', fontSize: '0.95rem', marginBottom: '0.75rem', fontWeight: 600 }}>
            {s.tag}
          </p>
          <h1 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(2rem, 5vw, 3rem)', color: '#fff', marginBottom: '0.75rem' }}>
            {s.h1}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.95rem', maxWidth: '560px', margin: '0 auto' }}>
            {s.sub}
          </p>
          <p className="planer-startinfo">{s.startInfo}</p>
        </div>
      </div>

      {sent ? (
        <div className="container" style={{ maxWidth: '640px', padding: '5rem 1.5rem', textAlign: 'center' }}>
          <div style={{ marginBottom: '1.5rem', color: 'var(--blue)', display: 'flex', justifyContent: 'center' }}><AnchorIcon size={56} /></div>
          <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '2rem', marginBottom: '1rem' }}>
            {s.thanks(form.vorname)}
          </h2>
          <p style={{ color: 'var(--gray)', fontSize: '1rem', lineHeight: 1.8, marginBottom: '2rem' }}>
            {s.thanksSub}
          </p>
          <a href={s.homeHref} className="btn btn-primary">{s.home}</a>
        </div>
      ) : (
        <div className="container" style={{ maxWidth: step === 0 ? '1136px' : '860px', padding: '3rem 1.5rem 5rem', transition: 'max-width 0.3s' }}>

          {/* Progress */}
          <div ref={formTopRef} className="planer-stepper" style={{ display: 'flex', justifyContent: 'center', gap: 0, marginBottom: '3rem', scrollMarginTop: '96px' }}>
            {s.steps.map((st, i) => (
              <div key={st} style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                {(() => {
                  const dot = (
                    <>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: i < step ? 'var(--blue)' : i === step ? 'var(--navy)' : 'var(--gray-mid)',
                        color: i <= step ? '#fff' : 'var(--gray)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: '0.85rem',
                        transition: 'all 0.3s',
                        boxShadow: i === step ? '0 0 0 3px rgba(2,132,199,0.25)' : 'none',
                      }}>
                        {i < step ? '✓' : i + 1}
                      </div>
                      <span className="planer-step-label" style={{ fontSize: '0.66rem', marginTop: '4px', color: i === step ? 'var(--navy)' : 'var(--gray)', fontWeight: i === step ? 700 : 400, whiteSpace: 'nowrap' }}>
                        {st}
                      </span>
                    </>
                  )
                  // Bereits abgeschlossene Schritte sind per Tastatur/Screenreader anspringbar
                  return i < step ? (
                    <button type="button" className="planer-step-btn" onClick={() => goStep(i)}
                      aria-label={en ? `Back to step ${i + 1}: ${st}` : `Zurück zu Schritt ${i + 1}: ${st}`}>
                      {dot}
                    </button>
                  ) : (
                    <div aria-current={i === step ? 'step' : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      {dot}
                    </div>
                  )
                })()}
                {i < steps.length - 1 && (
                  <div className="planer-connector" style={{ width: '44px', height: '2px', background: i < step ? 'var(--blue)' : 'var(--gray-mid)', margin: '0 4px', marginBottom: '18px', transition: 'background 0.3s' }} />
                )}
              </div>
            ))}
          </div>

          {/* Aktueller Schritt als Text: fuer Screenreader (live) und auf Mobil sichtbar,
              wo die Schrittnamen in der Anzeige ausgeblendet sind. */}
          <p className="planer-step-now" role="status" aria-live="polite">{stepNow}</p>

          <AnimatePresence mode="wait">

            {/* Schritt 1: Yachtauswahl */}
            {step === 0 && (
              <m.div key="step0" {...fadeIn}>
                <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.6rem', marginBottom: '0.5rem', textAlign: 'center' }}>
                  {s.s1h}
                </h2>
                <p style={{ color: 'var(--gray)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.9rem' }}>
                  {s.s1sub}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }} className="planer-dest-grid">
                  {yachtTypes.map(y => (
                    <button
                      key={y.id}
                      className="yacht-card"
                      aria-pressed={form.yacht === y.id}
                      onClick={() => selectYacht(y.id)}
                      style={{
                        position: 'relative', overflow: 'hidden', border: '3px solid',
                        borderColor: form.yacht === y.id ? 'var(--blue)' : 'transparent',
                        borderRadius: '6px', cursor: 'pointer', background: 'none', padding: 0,
                        outline: 'none', aspectRatio: '4/3',
                        boxShadow: form.yacht === y.id ? '0 0 0 2px var(--blue)' : '0 2px 12px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s',
                      }}
                    >
                      <img src={y.img} alt={yachtAlt[lang][yachtTypes.indexOf(y)]} width={800} height={600} decoding="async"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        onError={e => { (e.target as HTMLImageElement).src = '/images/Front.jpg' }} />
                      <img src={y.imgInnen} alt="" aria-hidden="true" width={800} height={600} loading="lazy" decoding="async" className="yacht-card-innen"
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                      <div style={{
                        position: 'absolute', inset: 0,
                        // Nur ein schmaler, neutraler Verlauf hinter der Beschriftung — kein
                        // blauer Schleier ueber dem Foto (Auswahl zeigt Rahmen + Haken).
                        background: 'linear-gradient(to top, rgba(7,27,47,0.72) 0%, rgba(7,27,47,0) 42%)',
                        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '1rem',
                        transition: 'background 0.2s',
                      }}>
                        <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', textAlign: 'left', lineHeight: 1.2, textShadow: '0 1px 6px rgba(0,0,0,0.55)' }}>{s.yachts[yachtTypes.indexOf(y)]}</span>
                        {form.yacht === y.id && (
                          <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--blue)', color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>✓</span>
                        )}
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="yacht-card yacht-card-beraten"
                    aria-pressed={form.yacht === BERATEN_ID}
                    onClick={() => selectYacht(BERATEN_ID)}
                    style={{
                      position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      gap: '0.85rem', aspectRatio: '4/3', borderRadius: '6px', padding: '1.5rem 1rem',
                      border: '3px solid', borderColor: form.yacht === BERATEN_ID ? 'var(--blue)' : 'transparent',
                      background: 'var(--navy)', cursor: 'pointer', outline: 'none',
                      boxShadow: form.yacht === BERATEN_ID ? '0 0 0 2px var(--blue)' : '0 2px 12px rgba(7,27,47,0.18)',
                      transition: 'all 0.2s', textAlign: 'center',
                    }}
                  >
                    <span style={{
                      width: '52px', height: '52px', borderRadius: '50%', background: '#0f2d47',
                      border: '1px solid rgba(14,165,233,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--blue-light)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-4 3.5V17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                        <path d="M10 7.8a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.6" />
                        <circle cx="12" cy="13.9" r="0.6" fill="var(--blue-light)" stroke="none" />
                      </svg>
                    </span>
                    <span className="yacht-beraten-text" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="yacht-beraten-tag" style={{
                        color: 'var(--blue-light)', border: '1px solid rgba(14,165,233,0.55)', borderRadius: '999px',
                        padding: '0.15rem 0.7rem', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1.4,
                      }}>{s.beratenTag}</span>
                      <span className="yacht-beraten-title" style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.2, fontFamily: 'inherit' }}>{s.beraten}</span>
                      <span className="yacht-beraten-sub" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', lineHeight: 1.4 }}>{s.beratenSub}</span>
                    </span>
                    {form.yacht === BERATEN_ID && (
                      <span style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--blue)', color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>✓</span>
                    )}
                  </button>
                </div>
              </m.div>
            )}

            {/* Schritt 2: Revierauswahl */}
            {step === 1 && (
              <m.div key="step1" {...fadeIn}>
                <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.6rem', marginBottom: '0.5rem', textAlign: 'center' }}>
                  {s.s2h}
                </h2>
                <p style={{ color: 'var(--gray)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.9rem', maxWidth: '620px', marginLeft: 'auto', marginRight: 'auto' }}>
                  {s.s2sub} <strong>{s.multi}</strong>
                </p>
                <div style={{ background: '#fff', borderRadius: '8px', padding: '2rem', boxShadow: '0 2px 20px rgba(0,0,0,0.07)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', marginBottom: '1.5rem' }} className="planer-revier-grid">
                    {reviere.map(r => (
                      <button key={r} type="button" aria-pressed={form.reviere.includes(r)} onClick={() => toggleArr('reviere', r)} style={{
                        padding: '11px 10px', borderRadius: '4px', border: '2px solid',
                        borderColor: form.reviere.includes(r) ? 'var(--blue)' : 'var(--gray-mid)',
                        background: form.reviere.includes(r) ? 'var(--blue-pale)' : '#fff',
                        color: form.reviere.includes(r) ? 'var(--blue)' : 'var(--text)',
                        fontSize: '0.85rem', fontWeight: form.reviere.includes(r) ? 700 : 400,
                        cursor: 'pointer', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif',
                        transition: 'all 0.15s',
                      }}>
                        {form.reviere.includes(r) ? '✓ ' : ''}{loc('reviere', r)}
                        {REVIER_TIPP[r] && <small style={{ display: 'block', fontSize: '0.72rem', fontWeight: 400, color: 'var(--gray)', marginTop: '2px' }}>{REVIER_TIPP[r][lang]}</small>}
                      </button>
                    ))}
                  </div>
                  <button type="button" aria-pressed={form.reviere.includes(REVIER_BERATEN)} onClick={() => toggleArr('reviere', REVIER_BERATEN)} style={{
                    width: '100%', padding: '12px 10px', borderRadius: '4px', border: '2px dashed', marginBottom: '1.5rem',
                    borderColor: form.reviere.includes(REVIER_BERATEN) ? 'var(--blue)' : 'var(--gray-mid)',
                    background: form.reviere.includes(REVIER_BERATEN) ? 'var(--blue-pale)' : '#fff',
                    color: form.reviere.includes(REVIER_BERATEN) ? 'var(--blue)' : 'var(--text)',
                    fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif',
                  }}>
                    {form.reviere.includes(REVIER_BERATEN) ? '✓ ' : ''}{s.beratenRevier}
                  </button>
                  <label htmlFor="urp-revierSonstiges" style={labelStyle}>{s.other}</label>
                  <input id="urp-revierSonstiges" type="text" value={form.revierSonstiges} onChange={e => update('revierSonstiges', e.target.value)}
                    placeholder={s.otherPh} style={inputStyle} />
                </div>
              </m.div>
            )}

            {/* Schritt 3: Terminplanung */}
            {step === 2 && (
              <m.div key="step2" {...fadeIn}>
                <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.6rem', marginBottom: '0.5rem', textAlign: 'center' }}>
                  {s.s3h}
                </h2>
                <p style={{ color: 'var(--gray)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.9rem', maxWidth: '620px', marginLeft: 'auto', marginRight: 'auto' }}>
                  {s.s3sub}
                </p>

                <div style={{ background: '#fff', borderRadius: '8px', padding: '2.5rem', boxShadow: '0 2px 20px rgba(0,0,0,0.07)', maxWidth: '560px', margin: '0 auto' }}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label htmlFor="urp-beginn" style={labelStyle}>{form.flexibel ? s.beginMonat : s.begin}</label>
                    {form.flexibel ? (
                      // Monatsauswahl als Liste: type="month" fehlt in Safari/Firefox am Desktop
                      <select id="urp-beginn" required value={form.beginn} onChange={e => update('beginn', e.target.value)}
                        aria-describedby="urp-beginn-hint" style={inputStyle}>
                        <option value="">{s.wahlMonat}</option>
                        {Array.from({ length: 18 }, (_, i) => {
                          const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
                          const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
                          return <option key={v} value={v}>{new Intl.DateTimeFormat(en ? 'en-GB' : 'de-AT', { month: 'long', year: 'numeric' }).format(d)}</option>
                        })}
                      </select>
                    ) : (
                      <input id="urp-beginn" type="date" required min={today} value={form.beginn} onChange={e => update('beginn', e.target.value)}
                        aria-invalid={!!form.beginn && !beginnOk} aria-describedby="urp-beginn-hint" style={inputStyle} />
                    )}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', color: '#444', cursor: 'pointer', marginTop: '0.6rem' }}>
                      <input type="checkbox" checked={form.flexibel} onChange={e => setForm(f => ({ ...f, flexibel: e.target.checked, beginn: e.target.checked ? f.beginn.slice(0, 7) : '' }))} />
                      {s.flexibel}
                    </label>
                    <p id="urp-beginn-hint" style={{ color: 'var(--gray)', fontSize: '0.74rem', marginTop: '5px', lineHeight: 1.5 }}>
                      {s.beginHint}
                    </p>
                    {!!form.beginn && !beginnOk && <p role="alert" style={{ color: '#c53030', fontSize: '0.78rem', marginTop: '4px' }}>{s.datumErr}</p>}
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label htmlFor="urp-dauer" style={labelStyle}>{s.dauer}</label>
                    <input id="urp-dauer" type="number" inputMode="numeric" min={3} max={42} required value={form.dauer} onChange={e => update('dauer', e.target.value)}
                      aria-invalid={!dauerOk} style={inputStyle} />
                    {!dauerOk && <p role="alert" style={{ color: '#c53030', fontSize: '0.78rem', marginTop: '4px' }}>{s.dauerErr}</p>}
                  </div>

                  <div style={{ marginBottom: '1.25rem' }} role="radiogroup" aria-labelledby="urp-wish-label">
                    <span id="urp-wish-label" style={labelStyle}>{s.wish}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {(lang === 'en' ? s.wishes : buchungsAbsichten).map(b => (
                        <label key={b} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: '#444', cursor: 'pointer' }}>
                          <input type="radio" name="buchung" checked={form.buchung === b} onChange={() => update('buchung', b)} />
                          {b}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="urp-anmerkung" style={labelStyle}>{s.notes}</label>
                    <textarea id="urp-anmerkung" rows={4} value={form.anmerkung} onChange={e => update('anmerkung', e.target.value)}
                      placeholder={s.notesPh}
                      style={{ ...inputStyle, resize: 'vertical' }} />
                  </div>
                </div>
              </m.div>
            )}

            {/* Schritt 4: Crew & Kommunikation */}
            {step === 3 && (
              <m.div key="step3" {...fadeIn}>
                <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.6rem', marginBottom: '0.5rem', textAlign: 'center' }}>
                  {s.s4h}
                </h2>
                <p style={{ color: 'var(--gray)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.9rem', maxWidth: '620px', marginLeft: 'auto', marginRight: 'auto' }}>
                  {s.s4sub}
                </p>

                <div style={{ background: '#fff', borderRadius: '8px', padding: '2.5rem', boxShadow: '0 2px 20px rgba(0,0,0,0.07)', maxWidth: '560px', margin: '0 auto' }}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label htmlFor="urp-personen" style={labelStyle}>{s.group}</label>
                    <select id="urp-personen" required value={form.personen} onChange={e => update('personen', e.target.value)} style={inputStyle}>
                      <option value="">{s.wahl}</option>
                      {gruppenGroessen.map(g => <option key={g} value={g}>{loc('gruppen', g)}</option>)}
                    </select>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }} role="group" aria-labelledby="urp-komm-label">
                    <span id="urp-komm-label" style={labelStyle}>{s.komm}</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      {kommunikationsWege.map(k => (
                        <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: '#444', cursor: 'pointer' }}>
                          <input type="checkbox" checked={form.kommunikation.includes(k)} onChange={() => toggleArr('kommunikation', k)} />
                          {loc('komm', k)}
                        </label>
                      ))}
                    </div>
                  </div>

 <label htmlFor="urp-kommunikationSonstiges" style={labelStyle}>{s.other}</label>
                  <input id="urp-kommunikationSonstiges" type="text" value={form.kommunikationSonstiges} onChange={e => update('kommunikationSonstiges', e.target.value)} style={inputStyle} />
                </div>
              </m.div>
            )}

            {/* Schritt 5: Kontaktperson */}
            {step === 4 && (
              <m.div key="step4" {...fadeIn}>
                <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.6rem', marginBottom: '0.5rem', textAlign: 'center' }}>
                  {s.s5h}
                </h2>
                <p style={{ color: 'var(--gray)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.9rem', maxWidth: '620px', marginLeft: 'auto', marginRight: 'auto' }}>
                  {s.s5sub}
                </p>
                <p className="planer-zweck">{s.kontaktZweck}</p>

                {/* Zusammenfassung */}
                <div style={{ background: 'var(--navy)', borderRadius: '6px', padding: '1.25rem 1.75rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
                  <div>
                    <span style={{ color: 'var(--gold)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{s.yacht}</span>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', marginTop: '2px' }}>{loc('yachts', form.yacht)}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--gold)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{s.revier}</span>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', marginTop: '2px' }}>
                      {[...form.reviere.map(r => loc('reviere', r)), form.revierSonstiges].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--gold)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{s.termin}</span>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', marginTop: '2px' }}>{form.flexibel && /^\d{4}-\d{2}$/.test(form.beginn) ? `${s.flexibel.split(' (')[0]}: ${new Intl.DateTimeFormat(en ? 'en-GB' : 'de-AT', { month: 'long', year: 'numeric' }).format(new Date(+form.beginn.slice(0, 4), +form.beginn.slice(5, 7) - 1, 1))}` : form.beginn} · {form.dauer} {s.tage}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--gold)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{s.gruppe}</span>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', marginTop: '2px' }}>{loc('gruppen', form.personen)}</p>
                  </div>
                </div>

                <form
                  data-form-name="urlaubsplaner"
                  onSubmit={handleSubmit}
                  style={{ background: '#fff', borderRadius: '8px', padding: '2.5rem', boxShadow: '0 2px 20px rgba(0,0,0,0.07)', maxWidth: '560px', margin: '0 auto' }}
                >

                  <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label htmlFor="urp-vorname" style={labelStyle}>{s.vn}</label>
                      <input id="urp-vorname" type="text" name="vorname" autoComplete="given-name" required value={form.vorname} onChange={e => update('vorname', e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="urp-nachname" style={labelStyle}>{s.nn}</label>
                      <input id="urp-nachname" type="text" name="nachname" autoComplete="family-name" required value={form.nachname} onChange={e => update('nachname', e.target.value)} style={inputStyle} />
                    </div>
                  </div>

                  <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label htmlFor="urp-geburtsjahr" style={labelStyle}>{s.geb}</label>
                      <input id="urp-geburtsjahr" type="number" name="geburtsjahr" inputMode="numeric" autoComplete="bday-year" required min={1920} max={2010} placeholder={s.gebPh} value={form.geburtsjahr} onChange={e => update('geburtsjahr', e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="urp-email" style={labelStyle}>{s.mail}</label>
                      <input id="urp-email" type="email" name="email" autoComplete="email" required value={form.email} onChange={e => update('email', e.target.value)} style={inputStyle} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label htmlFor="urp-telefon" style={labelStyle}>{s.tel}</label>
                    <input id="urp-telefon" type="tel" name="telefon" autoComplete="tel" required placeholder={s.telPh} value={form.telefon} onChange={e => update('telefon', e.target.value)} style={inputStyle} />
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.85rem', color: '#444', cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.newsletter} onChange={e => update('newsletter', e.target.checked)} style={{ marginTop: '3px' }} />
                      {s.nl}
                    </label>
                    <p style={{ color: 'var(--gray)', fontSize: '0.7rem', lineHeight: 1.5, marginTop: '0.4rem' }}>
                      {s.privacy} <a href={s.datenschutzHref} style={{ color: 'var(--blue)' }}>{s.website}</a>.
                    </p>
                  </div>

                  <div style={{ marginBottom: '1.75rem' }}>
                    <label htmlFor="urp-erfahren" style={labelStyle}>{s.found}</label>
                    <select id="urp-erfahren" value={form.erfahren} onChange={e => update('erfahren', e.target.value)} style={inputStyle}>
                      <option value="">{s.wahl}</option>
                      {erfahrenOptionen.map(o => <option key={o} value={o}>{loc('erfahren', o)}</option>)}
                    </select>
                  </div>

                  {failed && (
                    <p style={{ fontSize: '0.82rem', color: '#e53e3e', marginBottom: '0.75rem', lineHeight: 1.5 }}>
                      {lang === 'en'
                        ? `Your request could not be sent. Please try again or email us at ${MAIL.en}.`
                        : 'Deine Anfrage konnte nicht gesendet werden. Bitte versuch es noch einmal oder schreib an info@yacht-urlaub.net.'}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={!canNext() || sending}
                    className="btn btn-primary"
                    style={{ width: '100%', fontSize: '0.85rem', padding: '14px', whiteSpace: 'normal', lineHeight: 1.3, opacity: canNext() && !sending ? 1 : 0.5, cursor: canNext() && !sending ? 'pointer' : 'not-allowed' }}
                  >
                    {sending ? '…' : s.submit}
                  </button>
                  <RecaptchaHinweis align="center" />
                  <p style={{ color: 'var(--gray)', fontSize: '0.75rem', marginTop: '0.75rem', textAlign: 'center' }}>
                    {s.nospam}
                  </p>
                </form>
              </m.div>
            )}

          </AnimatePresence>

          {/* Nav Buttons */}
          {step < 4 && (
            <div className="planer-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2.5rem', maxWidth: step === 0 ? '1136px' : '860px', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => goStep(step - 1)}
                disabled={step === 0}
                style={{
                  background: 'none', border: '1.5px solid var(--gray-mid)', color: 'var(--gray)',
                  padding: '11px 24px', borderRadius: '4px', cursor: step === 0 ? 'not-allowed' : 'pointer',
                  opacity: step === 0 ? 0.4 : 1, fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '0.85rem',
                  transition: 'all 0.2s',
                }}
              >
                {s.back}
              </button>
              <button
                type="button"
                onClick={() => goStep(step + 1)}
                disabled={!canNext()}
                className="btn btn-primary"
                style={{ fontSize: '0.85rem', padding: '11px 32px', opacity: canNext() ? 1 : 0.5, cursor: canNext() ? 'pointer' : 'not-allowed' }}
              >
                {s.nav[step]} →
              </button>
            </div>
          )}
          {step === 4 && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '1rem', maxWidth: '560px', margin: '1rem auto 0' }}>
              <button
                type="button"
                onClick={() => goStep(3)}
                style={{
                  background: 'none', border: '1.5px solid var(--gray-mid)', color: 'var(--gray)',
                  padding: '11px 24px', borderRadius: '4px', cursor: 'pointer',
                  fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '0.85rem',
                }}
              >
                {s.back}
              </button>
            </div>
          )}

            {/* Entscheidungshilfe (nur Schritt 1, passt nur zur Schiffstyp-Auswahl) + FAQ (alle
          Schritte): sichtbar im DOM (details/summary), dieselben Fragen stehen im
          FAQPage-Schema (siehe schema oben). Bewusst UNTER der Navigation: sonst rutscht der
          Weiter-Button hinter die Texte; die FAQ bleibt in allen Schritten sichtbar, weil das
          FAQPage-Schema sonst in den Folgeschritten keinen sichtbaren Inhalt haette. */}
            {step === 0 && (
              <section aria-labelledby="urp-typen" style={{ marginTop: '3rem' }}>
                <h2 id="urp-typen" style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.2rem', marginBottom: '1rem', textAlign: 'center' }}>{info.guideH}</h2>
                <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', margin: 0 }}>
                  {info.guide.map(([term, text]) => (
                    <div key={term} style={{ background: '#fff', borderRadius: '6px', padding: '1.1rem 1.25rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                      <dt style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.3rem' }}>{term}</dt>
                      <dd style={{ margin: 0, color: 'var(--gray)', fontSize: '0.88rem', lineHeight: 1.65 }}>{text}</dd>
                    </div>
                  ))}
                </dl>
                <p style={{ textAlign: 'center', color: 'var(--gray)', fontSize: '0.88rem', marginTop: '1rem' }}>{info.guideNote}</p>
              </section>
            )}

            <section aria-labelledby="urp-faq" style={{ marginTop: step === 0 ? '2.5rem' : '3rem' }}>
              <h2 id="urp-faq" style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.2rem', marginBottom: '1rem', textAlign: 'center' }}>{info.faqH}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxWidth: '760px', margin: '0 auto' }}>
                {info.faq.map(f => (
                  <details key={f.q} style={{ background: '#fff', border: '1px solid var(--gray-mid)', borderRadius: '6px', padding: '0.9rem 1.1rem' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--navy)', lineHeight: 1.4 }}>{f.q}</summary>
                    <p style={{ margin: '0.6rem 0 0', color: 'var(--gray)', fontSize: '0.9rem', lineHeight: 1.7 }}>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>

        </div>
      )}

      <style>{`
        .urp-sr, .planer-step-now { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .planer-step-btn { display: flex; flex-direction: column; align-items: center; background: none; border: 0; padding: 0; cursor: pointer; font: inherit; color: inherit; }
        .planer-step-btn:focus-visible { outline: 3px solid var(--blue-light); outline-offset: 3px; border-radius: 6px; }
        .yacht-card-innen { opacity: 0; transition: opacity 0.35s ease; }
        .yacht-card:hover .yacht-card-innen, .yacht-card:focus-visible .yacht-card-innen { opacity: 1; }
        .yacht-card:focus-visible { outline: 3px solid var(--blue-light); outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .yacht-card-innen { transition: none; } }
        @media (max-width: 900px) {
          .planer-dest-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .planer-revier-grid { grid-template-columns: 1fr 1fr !important; }
          .planer-connector { width: 20px !important; }
          .planer-step-label { display: none !important; }
          .planer-step-now { position: static; width: auto; height: auto; overflow: visible; clip: auto; white-space: normal;
            text-align: center; font-size: 0.82rem; font-weight: 600; color: var(--navy); margin: -1.25rem 0 1.5rem; }
          .yacht-card-innen { display: none !important; }
        }
        @media (max-width: 480px) {
          /* Zwei Kacheln pro Zeile statt einer Spalte: Auswahl und Weiter-Button bleiben
             auf dem Handy dicht beieinander. "Beraten lassen" laeuft kompakt ueber die ganze Breite. */
          .planer-dest-grid { grid-template-columns: 1fr 1fr !important; gap: 0.6rem !important; }
          .yacht-card-beraten { padding: 0.6rem !important; gap: 0.4rem !important; }
          .yacht-card-beraten > span:first-child { width: 36px !important; height: 36px !important; }
          .yacht-card-beraten svg { width: 20px; height: 20px; }
          .yacht-beraten-text { gap: 0.15rem !important; }
          .yacht-beraten-tag { font-size: 0.66rem !important; padding: 0.1rem 0.55rem !important; }
          .yacht-beraten-title { font-size: 0.88rem !important; }
          .yacht-beraten-sub { font-size: 0.7rem !important; line-height: 1.3 !important; }
          .planer-revier-grid { grid-template-columns: 1fr !important; }
          .form-grid-2 { grid-template-columns: 1fr !important; }
          .planer-connector { width: 14px !important; }
          .planer-stepper { margin-bottom: 2rem !important; }
          .planer-nav .btn { white-space: normal !important; text-align: center; }
        }
      `}</style>
    </main>
  )
}
