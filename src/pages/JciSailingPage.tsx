/**
 * JCI Sail Retreat 2027 – eigenstaendige Landingpage (NUR Englisch, NUR yacht-holiday.net).
 * EN https://www.yacht-holiday.net/jci-sailing/  (intern /en/jci-sailing)
 *
 * Bewusst abweichend vom restlichen Auftritt (Betreiber-Vorgabe):
 * - Kein Deutsch, kein Sprachumschalter, kein hreflang (kein Eintrag in routePairs). Steht nur in sitemap-en.xml;
 *   auf yacht-urlaub.net leitet public/_redirects (generiert) auf die EN-Domain um.
 * - Eigener Kopf (JCI-Logo + Anker-Navigation) und eigener Fuss (nur Terms, Imprint und "organized by"-Link mit Yacht-Holiday-Logo, daneben JCI-Logo + "JCI Austria Sail Retreat"):
 *   Navbar, Footer, "Anfrage"-Sektion, Schnellkontakt, WhatsApp und Popup werden in App.tsx fuer diese Route ausgeblendet.
 * - Design 1:1 aus der Vorlage jci-sailing.netlify.app (Montserrat + Source Sans 3, selbst gehostet unter /fonts, keine Google-Fonts-Anfrage).
 * - Preise: eine Quelle (COST), daraus rechnen sich Karten, Kostenaufstellung, Pro-Kopf-Preis und Formular-Summe.
 *   Kein Product-/Offer-Schema (Event-Seite, Preise gelten fuer genau diesen Termin, kein Preisstand-Datum in den Daten);
 *   stattdessen Event-Schema ohne Offer. Siehe EXCLUDE in scripts/check-schema.cjs.
 * - Anfrage: sendForm('jci-sailing-anfrage') -> Mail ans Team + englische Eingangsbestaetigung (netlify/functions/contact.mjs).
 *   Einwilligung (Datenschutz) als Pflicht-Checkbox; GA4 nur ueber sendForm (generate_lead, nach Einwilligung, ohne Feldinhalte).
 * - Markennennung: "yacht-urlaub" der Vorlage ist im Text durch "Yacht-Holiday" ersetzt (EN-Marke).
 */
import { Fragment, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { BASE_EN, MAIL, linkHref } from '../i18n'
import { sendForm } from '../lib/sendForm'

const IMG = '/images/jci-sailing'
// Kontakt: gleiche WhatsApp-Nummer und EN-Adresse wie im restlichen Auftritt (siehe MAIL.en in i18n.ts)
const WA_NUMBER = '436602652481'
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Hello, I have a question regarding JCI Sailing Athens.')}`
const MAIL_LINK = `mailto:${MAIL.en}?subject=${encodeURIComponent('Question regarding JCI Sailing Athens')}`

// ── Preise: einzige Quelle (EUR, Bali 4.8, Alimos, 11–18 Sep 2027) ────────────────────────────────────────────────
// Hostess: EUR 250 je Tag. Bei der Kabinenbuchung ist sie automatisch im Preis (Yacht + Hostess, geteilt durch 10 Gaeste),
// bei der ganzen Yacht ist sie optional (Zuschlag je Yacht, geteilt durch die Gruppengroesse).
const HOSTESS_PER_DAY = 250
const HOSTESS_DAYS = 7 // 11.–18. Sep 2027 (7 Naechte)
const COST = { yacht: 15200, hostess: HOSTESS_PER_DAY * HOSTESS_DAYS, deposit: 4000 }
const FULL = 10 // Gaeste je Yacht
const PP_FULL = (COST.yacht + COST.hostess) / FULL // Kabine je Person inkl. Hostess
const eur = (v: number) => '€ ' + Math.round(v).toLocaleString('en-US')

const CSS = `
.jci-root{font-family:'Source Sans 3',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1B1838;background:#fff;line-height:1.5;-webkit-font-smoothing:antialiased}
.jci-root *{box-sizing:border-box}
.jci-root a{text-decoration:none}
.jci-root section{scroll-margin-top:72px}
.jci-root img{max-width:100%}
.jci-root button,.jci-root input,.jci-root select,.jci-root textarea{font-family:inherit}
.jci-root a,.jci-root button{transition:background-color .15s,color .15s}
.jci-root :focus-visible{outline:3px solid #0097D7;outline-offset:2px}
.jci-root .jh1:hover{background:#1B1838 !important;color:#fff !important}
.jci-root .jh2:hover{background:#5CC1BE !important;color:#1B1838 !important}
.jci-root .jh3:hover{color:#5CC1BE !important}
.jci-root .jh4:hover{background:#0097D7 !important;color:#fff !important}
.jci-root .jh5:hover{background:#fff !important;color:#1B1838 !important}
.jci-root .jh6:hover{background:#1B1838 !important}
@font-face{font-family:'Montserrat';font-style:normal;font-weight:500 800;font-display:swap;src:url(/fonts/montserrat-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Montserrat';font-style:normal;font-weight:500 800;font-display:swap;src:url(/fonts/montserrat-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;src:url(/fonts/source-sans-3-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;src:url(/fonts/source-sans-3-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@media (max-width:640px){.jci-root section{padding-left:20px!important;padding-right:20px!important;padding-top:72px!important;padding-bottom:72px!important}.jci-root header{position:static!important}.jci-root header>div{padding-left:20px!important;padding-right:20px!important}}
`

const SCHEMA_DESC = 'A one-week JCI sailing retreat on two Bali 4.8 catamarans through the Saronic Gulf, Greece: peer masterminds on deck, business networking and twinning, with licensed skippers on board.'

const reasons = [
  { n: 'Business', title: 'A network that lasts', text: 'Crews are mixed by country, chapter and industry. Seven days with the same people gets you past the business-card stage.' },
  { n: 'International cooperation', title: 'Chapters meet chapters', text: 'Bring your LOM, meet chapters from other countries, and explore twinning opportunities on board.' },
  { n: 'Individual development', title: 'Leadership in practice', text: 'Sailing needs shared decisions, clear roles and trust. The masterminds build on what happens on board each day.' },
  { n: 'Open to all', title: 'No sailing skills needed', text: 'Every boat has a licensed skipper. You can help on deck as much or as little as you want.' },
]
const highlights = [
  { place: 'Epidaurus', date: 'Mon 13 Sep', text: 'From the harbour of Palaia Epidavros a short ride inland to the ancient theatre, a UNESCO World Heritage site.', points: ['The best-preserved theatre of ancient Greece', 'Famous acoustics: a whisper on stage carries to the top row', 'Group photo on the steps, then dinner by the harbour'] },
  { place: 'Poros', date: 'Tue 14 Sep', text: 'The boats glide through a channel only a few hundred metres wide, right past the town’s waterfront.', points: ['Walk up to the clock tower for the view over the channel', 'Lemon groves on the mainland side, a short water-taxi hop', 'Evening: pitch night on the waterfront for the whole fleet'] },
  { place: 'Hydra', date: 'Wed 15 Sep', text: 'No cars, no scooters: just donkeys, water taxis and stone captains’ houses around a horseshoe harbour.', points: ['1:1 networking walks along the coastal path to Kamini', 'Time for twinning talks between chapters', 'Fleet dinner in the harbour as the lights come on'] },
]
const dayPlan = [
  { time: '08:00', text: 'Morning swim and breakfast on board' },
  { time: '09:30 – 12:30', text: 'Mastermind session on deck, under sail' },
  { time: '13:00', text: 'Lunch on board or at a taverna' },
  { time: '14:00 – 17:00', text: 'Island stop: snorkelling, hiking or exploring' },
  { time: '19:30', text: 'Dinner in the harbour, crews mix' },
]
const days = [
  { date: '11 Sep', weekday: 'Saturday', place: 'Athens', color: '#0097D7', text: 'Arrival and boarding at the marina. Crew introductions and welcome dinner for the whole fleet.' },
  { date: '12 Sep', weekday: 'Sunday', place: 'Aegina · Perdika', color: '#1B1838', text: 'First passage across the gulf. Mastermind kick-off on deck, evening in the fishing village of Perdika.' },
  { date: '13 Sep', weekday: 'Monday', place: 'Epidavros', color: '#5CC1BE', text: 'Across to the Peloponnese. Afternoon trip to the ancient theatre of Epidaurus, evening in the small harbour of Palaia Epidavros.' },
  { date: '14 Sep', weekday: 'Tuesday', place: 'Poros', color: '#1B1838', text: 'Through the narrow channel into Poros. Pitch night on the waterfront for the whole fleet.' },
  { date: '15 Sep', weekday: 'Wednesday', place: 'Hydra', color: '#5CC1BE', text: 'The car-free island. 1:1 walks on the coastal path, fleet dinner in the stone harbour.' },
  { date: '16 Sep', weekday: 'Thursday', place: 'Dokos · Ermioni', color: '#1B1838', text: 'Swim and lunch at anchor off Dokos, final mastermind round, evening in Ermioni.' },
  { date: '17 Sep', weekday: 'Friday', place: 'Return towards Athens', color: '#1B1838', text: 'Longer passage back, closing session on board and farewell evening for the whole fleet.' },
  { date: '18 Sep', weekday: 'Saturday', place: 'Athens', color: '#0097D7', text: 'Disembarkation in the morning.' },
]
const boatSpecs = [
  { k: 'Model', v: 'Bali 4.8 catamaran' }, { k: 'Length', v: '49 ft' }, { k: 'Cabins', v: '6 double cabins, own bathrooms' },
  { k: 'Guests', v: 'up to 10 + skipper' }, { k: 'On board', v: 'A/C, generator, watermaker, dishwasher' }, { k: 'Extras', v: 'Flybridge, dinghy with outboard' },
]
const skippers = [
  { name: 'Manuel', flagSrc: `${IMG}/flag-at.svg`, country: 'Austria', role: 'Founder & organisation', src: `${IMG}/team-manuel.webp`, alt: 'Manuel, founder and organiser of the Yacht-Holiday team' },
  { name: 'Julian', flagSrc: `${IMG}/flag-de.svg`, country: 'Germany', role: 'Skipper', src: `${IMG}/team-julian.webp`, alt: 'Julian, skipper' },
  { name: 'Mauricio', flagSrc: `${IMG}/flag-pt.svg`, country: 'Portugal', role: 'Skipper', src: `${IMG}/team-mauricio.webp`, alt: 'Mauricio, skipper' },
  { name: 'Rebecca', flagSrc: `${IMG}/flag-us.svg`, country: 'USA', role: 'Hostess', src: `${IMG}/team-rebecca.webp`, alt: 'Rebecca, hostess' },
]
const faqs = [
  { q: 'I have never sailed. Can I join?', a: 'Yes. Every boat has a licensed Yacht-Holiday skipper who sails the boat. You help on deck as much or as little as you want, and the skippers are happy to teach.' },
  { q: 'What about seasickness?', a: 'Catamarans are much more stable than monohulls, the Saronic Gulf is sheltered, and daily passages are only two to four hours. If you know you get seasick, bring your usual remedy and tell your skipper.' },
  { q: 'I am coming on my own. Who do I share a cabin with?', a: 'Most guests come alone. Up to ten guests sail on each boat, and we match cabin mates with you before departure. Tell us your preferences in the form.' },
  { q: 'What does the week cost in total?', a: 'Your berth (hostess included) plus roughly € 600 for the on-board kitty (food, drinks, fuel, harbour fees), plus flights and anything ashore. The full breakdown is in the Prices & booking section.' },
  { q: 'Can we book the whole yacht?', a: `Yes. A whole yacht takes up to 10 guests plus the skipper, for a fixed price per yacht. A hostess is optional for ${eur(HOSTESS_PER_DAY)} a day (${eur(COST.hostess)} for the week); on shared-cabin bookings she is always included. Ideal for a chapter, a board, a company team or a group of friends. Choose “Whole yacht” in the form.` },
  { q: 'How do I get to the marina?', a: 'Alimos Marina is in the south of Athens, about 40 minutes by taxi from Athens airport. Boarding is on Saturday 11 September from 16:30.' },
  { q: 'How does payment work?', a: 'You first send a non-binding request. Once we confirm your place, you pay 50 % right away and the remaining 50 % six weeks before departure, by 31 July 2027.' },
  { q: 'What if a boat isn’t full?', a: 'Not your problem. The shared-cabin price per person is fixed, even if fewer than 10 guests end up on your boat.' },
]

type Form = { first: string; last: string; email: string; phone: string; country: string; lom: string; berths: string; mode: 'cabin' | 'yacht'; group: string; exp: string; twin: boolean; msg: string }
const EMPTY: Form = { first: '', last: '', email: '', phone: '', country: '', lom: '', berths: '1', mode: 'cabin', group: '10', exp: 'none', twin: false, msg: '' }
const EXP_LABEL: Record<string, string> = { none: 'None, first time', some: 'Some', skipper: 'Licensed skipper' }

function goBook() {
  const el = document.getElementById('book')
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' })
}

export default function JciSailingPage() {
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [consent, setConsent] = useState(false)
  const [guests, setGuests] = useState(10)
  const [hostess, setHostess] = useState(false)
  const [form, setForm] = useState<Form>(EMPTY)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm(f => ({ ...f, [k]: v }))

  const yacht = form.mode === 'yacht'
  const isCabin = !yacht
  const isYacht = yacht
  const notSent = !sent
  const hsY = yacht && hostess
  const yTotal = COST.yacht + (hsY ? COST.hostess : 0)
  const total = yacht ? eur(yTotal) : eur(PP_FULL * parseInt(form.berths, 10))
  const sel = (on: boolean) => ({ pressed: (on ? 'true' : 'false') as 'true' | 'false', border: on ? '#0097D7' : '#E6E8EF', bg: on ? '#EAF6FC' : '#fff' })
  const pill = (on: boolean) => ({ pressed: (on ? 'true' : 'false') as 'true' | 'false', border: on ? '#5CC1BE' : '#3A3664', bg: on ? '#5CC1BE' : 'transparent', color: on ? '#1B1838' : '#fff' })

  const boatTotal = yacht ? eur(yTotal) : eur(PP_FULL)
  const costTitle = yacht ? 'Whole yacht · 11–18 Sep 2027' : 'Shared cabin · 11–18 Sep 2027'
  const totalLabel = yacht ? 'Price per yacht' : 'Price per person'
  const modeLabel = yacht ? 'whole yacht' : 'shared cabin'
  const ppPrice = yacht ? eur(yTotal / guests) : eur(PP_FULL)
  const ppNote = !yacht
    ? 'Fixed price, even if your boat isn’t full.'
    : 'Same price per yacht, however many of you come.' + (hostess ? ' Hostess included.' : ' Add a hostess (' + eur(HOSTESS_PER_DAY) + ' a day) for ' + eur(COST.hostess / guests) + ' per person.')
  const boatLabel = yacht ? 'a whole yacht' : (form.berths === '2' ? 'a shared cabin for two' : 'a berth in a shared cabin')
  const firstName = form.first

  const modeOptions = [
    { label: 'Shared cabin', desc: 'Come on your own or as two, join a mixed crew. Hostess on board included.', price: eur(PP_FULL), unit: 'per person, fixed', ...sel(!yacht), pick: () => set('mode', 'cabin') },
    { label: 'Whole yacht', desc: 'Your chapter, team or friends, up to 10 guests. Hostess optional.', price: eur(COST.yacht), unit: 'per yacht', ...sel(yacht), pick: () => set('mode', 'yacht') },
  ]
  const costRows = [
    { label: 'Bali 4.8 catamaran for 7 nights', note: 'Fully equipped, A/C, generator, watermaker' },
    { label: 'Licensed skipper', note: 'From the Yacht-Holiday team' },
    { label: 'All obligatory extras', note: 'Service pack, cleaning, dinghy with outboard' },
    { label: 'Programme & networking evenings', note: 'Masterminds, pitch night, fleet dinners' },
    ...(hsY ? [{ label: 'Hostess', note: 'Breakfast, lunch and boat upkeep, ' + eur(HOSTESS_PER_DAY) + ' a day · ' + eur(COST.hostess) + ' per yacht' }] : []),
    ...(isCabin ? [{ label: 'Hostess on board', note: 'Included in every shared-cabin price: breakfast, lunch and boat upkeep' }] : []),
  ]
  const hostOpts = [false, true].map(v => ({ label: v ? 'With hostess' : 'Without hostess', ...pill(hostess === v), pick: () => setHostess(v) }))
  const guestOpts = [10, 9, 8].map(x => ({ label: x + ' guests', ...pill(guests === x), pick: () => setGuests(x) }))
  const extras = [
    { label: 'On-board kitty', note: 'Food & drinks on board, fuel, harbour and mooring fees, the skipper’s meals. Paid into a shared crew kitty.', amount: 'approx. € 600' },
    { label: 'Security deposit', note: 'Up to ' + eur(COST.deposit) + ' per yacht, refundable after check-out.', amount: yacht ? eur(COST.deposit / guests) : eur(COST.deposit / FULL) },
    { label: 'Flights & transfer', note: 'To Athens and to Alimos Marina', amount: 'own cost' },
    { label: 'Epidaurus excursion', note: 'Taxi or bus from the harbour and entrance ticket to the ancient site', amount: 'own cost' },
    { label: 'Dinners ashore & travel insurance', note: 'As you like', amount: 'own cost' },
  ]
  const onText = (k: 'first' | 'last' | 'email' | 'phone' | 'country' | 'lom' | 'berths' | 'group' | 'exp' | 'msg') =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(k, e.target.value)
  const on = { first: onText('first'), last: onText('last'), email: onText('email'), phone: onText('phone'), country: onText('country'), lom: onText('lom'), berths: onText('berths'), group: onText('group'), exp: onText('exp'), msg: onText('msg') }
  const toggleTwin = (e: ChangeEvent<HTMLInputElement>) => set('twin', e.target.checked)
  const trainerContact = () => { set('msg', 'I am a certified JCI trainer and would like to deliver a course on board. My course(s): '); goBook() }
  const addHostessToYacht = () => { set('mode', 'yacht'); setHostess(true); goBook() }
  const reset = () => { setSent(false); setForm(EMPTY); setHostess(false); setGuests(10); setConsent(false) }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setSendError('')
    setSending(true)
    // Das Formular geht ans (deutschsprachige) Team: Feldnamen siehe LABELS in netlify/functions/contact.mjs
    const ok = await sendForm('jci-sailing-anfrage', {
      vorname: form.first.trim(),
      nachname: form.last.trim(),
      email: form.email.trim(),
      telefon: form.phone.trim(),
      land: form.country.trim(),
      lom: form.lom.trim(),
      jciBuchung: yacht ? 'Whole yacht' : 'Shared cabin',
      jciPlaetze: yacht ? '' : (form.berths === '2' ? '2 (one cabin)' : '1 (cabin mate wanted)'),
      jciGruppe: yacht ? ({ '10': '10 people', '9': '9 people', '8': '8 people', '7': 'fewer than 8' } as Record<string, string>)[form.group] : '',
      jciHostess: yacht ? (hostess ? 'yes' : 'no') : 'included (cabin booking)',
      jciErfahrung: EXP_LABEL[form.exp],
      jciTwinning: form.twin ? 'yes' : 'no',
      geschaetzterPreis: total,
      nachricht: form.msg.trim(),
      sprache: 'en',
    })
    setSending(false)
    if (ok) { setSent(true); document.getElementById('book')?.scrollIntoView() }
    else setSendError('Sorry, your request could not be sent. Please try again or write to office@yacht-holiday.net.')
  }

  const contactLinks = (
    <div style={{ display: 'flex', gap: '12px 28px', flexWrap: 'wrap', alignItems: 'center', fontSize: '17px' }}>
      <a href={WA_LINK} target="_blank" rel="noopener noreferrer" style={{ color: '#0079AD', fontWeight: 600, textDecoration: 'underline' }}>WhatsApp +43 660 2652481</a>
      <a href={MAIL_LINK} style={{ color: '#0079AD', fontWeight: 600, textDecoration: 'underline' }}>{MAIL.en}</a>
    </div>
  )

  const pageUrl = `${BASE_EN}/jci-sailing/`
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'JCI Sail Retreat 2027',
    description: SCHEMA_DESC,
    startDate: '2027-09-11',
    endDate: '2027-09-18',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    inLanguage: 'en',
    url: pageUrl,
    image: [`${BASE_EN}${IMG}/hero-bali48.webp`, `${BASE_EN}${IMG}/bali48-sailing.webp`, `${BASE_EN}${IMG}/networking-deck.webp`],
    location: { '@type': 'Place', name: 'Alimos Marina, Athens, Saronic Gulf', address: { '@type': 'PostalAddress', addressLocality: 'Athens', addressCountry: 'GR' } },
    organizer: { '@type': 'Organization', name: 'Yacht-Holiday', url: `${BASE_EN}/` },
  }

  return (
    <>
      <SEO
        title="JCI Sail Retreat 2027: Sailing Week in Greece, 11–18 Sept"
        description="Seven nights on two Bali 4.8 catamarans in the Saronic Gulf: peer masterminds, business networking and twinning at sea. 11–18 Sept 2027 from Athens, 20 berths."
        image={`${IMG}/og-jci-sailing.jpg`}
        schema={schema}
        brandSuffix={false}
      />
      <style>{CSS}</style>
      <div className="jci-root">
            <header style={{ position: "sticky", top: "0", zIndex: 20, background: "rgba(255,255,255,.96)", backdropFilter: "blur(8px)", borderBottom: "1px solid #E6E8EF" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "24px", flexWrap: "wrap" }}>
      <a href="#top" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
      <img src="/images/jci-sailing/jci-logo.png" alt="JCI" width="85" height="34" style={{ height: "34px", width: "auto", display: "block" }} />
      <span style={{ width: "1px", height: "26px", background: "#D5D8E2" }}></span>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px", letterSpacing: ".08em", textTransform: "uppercase", color: "#1B1838" }}>Sail Retreat 2027</span>
      </a>
      <nav style={{ display: "flex", alignItems: "center", gap: "26px", flexWrap: "wrap", fontFamily: "Montserrat,sans-serif", fontWeight: 600, fontSize: "14px" }}>
      <a href="#why" style={{ color: "#1B1838" }}>Why sail</a>
      <a href="#programme" style={{ color: "#1B1838" }}>Programme</a>
      <a href="#route" style={{ color: "#1B1838" }}>Route</a>
      <a href="#chapters" style={{ color: "#1B1838" }}>Twinning</a>
      <a href="#boats" style={{ color: "#1B1838" }}>Boats</a>
      <a href="#book" style={{ color: "#1B1838" }}>Prices</a>
      <a href="#book" style={{ background: "#0097D7", color: "#fff", padding: "11px 20px", borderRadius: "999px" }} className="jh1">Reserve a berth</a>
      </nav>
      </div>
      </header>
      <section id="top" data-screen-label="Hero" style={{ background: "#1B1838", color: "#fff", position: "relative", overflow: "hidden" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "72px 28px 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,460px),1fr))", gap: "56px", alignItems: "end" }}>
      <div style={{ paddingBottom: "72px", display: "flex", flexDirection: "column", gap: "28px" }}>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#5CC1BE" }}>11–18 September 2027</span>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#8C89A8" }}>· Athens, Greece</span>
      </div>
      <h1 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(44px,6.4vw,84px)", lineHeight: "1", letterSpacing: "-.025em", textWrap: "balance" }}>One week, two boats, a crew from around the world.</h1>
      <p style={{ margin: "0", maxWidth: "520px", fontSize: "20px", lineHeight: "1.55", color: "#C9C7DC", textWrap: "pretty" }}>A JCI sailing retreat through the Saronic Gulf. Peer masterminds on deck, business networking all week, Hydra, Poros and Epidaurus. Come on your own, or bring your chapter and explore twinning opportunities at sea.</p>
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
      <a href="#book" style={{ background: "#0097D7", color: "#fff", padding: "17px 30px", borderRadius: "999px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "16px" }} className="jh2">Choose your place</a>
      <a href="#programme" style={{ color: "#fff", padding: "17px 6px", fontFamily: "Montserrat,sans-serif", fontWeight: 600, fontSize: "16px", borderBottom: "2px solid #5CC1BE" }} className="jh3">See the week</a>
      </div>
      
      <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "16px", color: "#C9C7DC" }}>
      <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#5CC1BE" }}></span>
      <span>7 nights aboard · 6 harbours · limited to <strong style={{ color: "#fff" }}>20 berths</strong> on two catamarans</span>
      </div>
      
      </div>
      <div style={{ position: "relative", height: "clamp(280px,36vw,460px)", alignSelf: "end" }}>
      <div style={{ position: "absolute", inset: "0 0 0 0", borderRadius: "28px 28px 0 0", overflow: "hidden" }}>
      <img src="/images/jci-sailing/hero-bali48.webp" alt="Bali 4.8 catamaran under sail in the Saronic Gulf, Greece" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} />
      </div>
      </div>
      </div>
      <div style={{ height: "6px", background: "linear-gradient(90deg,#0097D7 0 50%,#5CC1BE 50% 100%)" }}></div>
      </section>
      <section id="why" data-screen-label="Why sail" style={{ padding: "112px 28px" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "64px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "48px", alignItems: "end" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#0097D7" }}>Why sail</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em", textWrap: "balance" }}>A conference ends at the coffee break. A boat doesn't.</h2>
      </div>
      <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.6", color: "#4A4766", textWrap: "pretty" }}>On a yacht you share a galley, a night watch and a few square metres of deck with people from other chapters and other continents. By the time you're back in Athens, you have a handful of contacts you actually know, and who know you.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,270px),1fr))", gap: "20px" }}>
      {reasons.map((r, i_r) => (<Fragment key={i_r}>
      <div style={{ background: "#F4F6FA", borderRadius: "22px", padding: "30px 28px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "15px", color: "#0097D7" }}>{r.n}</span>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "21px", lineHeight: "1.25" }}>{r.title}</h3>
      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#4A4766" }}>{r.text}</p>
      </div>
      </Fragment>))}
      </div>
      <figure style={{ margin: "0", borderLeft: "4px solid #5CC1BE", padding: "6px 0 6px 28px", display: "flex", flexDirection: "column", gap: "10px", maxWidth: "820px" }}>
      <blockquote style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "clamp(22px,2.6vw,30px)", lineHeight: "1.3", letterSpacing: "-.01em", color: "#1B1838" }}>“That the brotherhood of man transcends the sovereignty of nations.”</blockquote>
      <figcaption style={{ fontSize: "16px", color: "#5A5775" }}>From the JCI Creed. Two boats, mixed crews, one week. This is that line, lived on deck.</figcaption>
      </figure>
      </div>
      </section>
      <section id="programme" data-screen-label="Programme" style={{ padding: "112px 28px", background: "#F4F6FA" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "56px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "760px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#0097D7" }}>Programme</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em", textWrap: "balance" }}>Masterminds, networking and three harbours worth the trip.</h2>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "24px" }}>
      <div style={{ background: "#fff", borderRadius: "24px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ aspectRatio: "16/9" }}><img src="/images/jci-sailing/deck-cockpit.webp" alt="Crew talking in the cockpit of a catamaran during a mastermind session" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} /></div>
      <div style={{ padding: "30px 30px 34px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#0097D7" }}>Mornings on deck</span>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "24px" }}>Peer masterminds</h3>
      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A4766" }}>Each crew forms a mastermind group. Every member brings one real challenge from business, career or chapter leadership, and the crew works on it together during the morning sail.</p>
      </div>
      </div>
      <div style={{ background: "#fff", borderRadius: "24px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ aspectRatio: "16/9" }}><img src="/images/jci-sailing/bali48-sailing.webp" alt="Bali 4.8 catamaran sailing between two Greek islands" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} /></div>
      <div style={{ padding: "30px 30px 34px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#0097D7" }}>Between the harbours</span>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "24px" }}>Sea days</h3>
      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A4766" }}>Two to four hours under sail a day, swim stops in quiet bays, and a hand on the helm for anyone who wants it. The skippers teach as much or as little sailing as you like.</p>
      </div>
      </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "24px" }}>
      <div style={{ background: "#fff", borderRadius: "24px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ aspectRatio: "16/9" }}><img src="/images/jci-sailing/networking-deck.webp" alt="Guests networking and having a sundowner on deck" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} /></div>
      <div style={{ padding: "30px 30px 34px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#5CC1BE" }}>All week long</span>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "24px" }}>Business networking</h3>
      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A4766" }}>Networking is built into every day, not squeezed into a coffee break:</p>
      <ul style={{ margin: "0", paddingLeft: "18px", fontSize: "16px", lineHeight: "1.6", color: "#4A4766", display: "flex", flexDirection: "column", gap: "4px" }}>
      <li><strong style={{ color: "#1B1838" }}>Sat:</strong> welcome dinner with 60-second intros</li>
      <li><strong style={{ color: "#1B1838" }}>Mid-week:</strong> boat swap, a few guests change crews</li>
      <li><strong style={{ color: "#1B1838" }}>Poros:</strong> pitch night on the waterfront</li>
      <li><strong style={{ color: "#1B1838" }}>Hydra:</strong> 1:1 walks on the coastal path</li>
      <li><strong style={{ color: "#1B1838" }}>Fri:</strong> closing circle, who follows up with whom</li>
      </ul>
      </div>
      </div>
      <div style={{ background: "#fff", borderRadius: "24px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ aspectRatio: "16/9" }}><img src="/images/jci-sailing/bali48-deck-crew.webp" alt="Crew sailing the Bali 4.8 together on deck" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} /></div>
      <div style={{ padding: "30px 30px 34px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#0097D7" }}>JCI Skills Development</span>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "24px" }}>A JCI course on deck</h3>
      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A4766" }}>We invite a certified JCI trainer to deliver an official JCI course on the flybridge, such as Effective Leadership or Networking. Then you put it into practice: each day one guest is first mate, plans the passage and leads the crew into harbour.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", borderTop: "1px solid #E6E8EF", paddingTop: "14px", marginTop: "4px" }}>
      <span style={{ fontSize: "15px", lineHeight: "1.55", color: "#1B1838", fontWeight: 600 }}>Certified JCI trainer? Deliver your course at sea and log the training hours.</span>
      <button type="button" onClick={trainerContact} style={{ alignSelf: "start", border: "2px solid #0097D7", background: "#fff", color: "#0079AD", cursor: "pointer", padding: "11px 20px", borderRadius: "999px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "15px" }} className="jh4">I'm a trainer, get in touch</button>
      </div>
      </div>
      </div>
      </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "24px" }}>
      {highlights.map((hl, i_hl) => (<Fragment key={i_hl}>
      <div style={{ background: "#1B1838", color: "#fff", borderRadius: "24px", padding: "30px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "28px" }}>{hl.place}</h3>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#5CC1BE" }}>{hl.date}</span>
      </div>
      <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#C9C7DC" }}>{hl.text}</p>
      <ul style={{ margin: "0", padding: "14px 0 0 18px", borderTop: "1px solid #3A3664", fontSize: "15px", lineHeight: "1.6", color: "#fff", display: "flex", flexDirection: "column", gap: "4px" }}>
      {hl.points.map((pt, i_pt) => (<Fragment key={i_pt}>
      <li>{pt}</li>
      </Fragment>))}
      </ul>
      </div>
      </Fragment>))}
      </div>
      <div style={{ background: "#fff", borderRadius: "24px", padding: "clamp(24px,4vw,40px)", display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "16px", flexWrap: "wrap" }}>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "24px" }}>A typical day on board</h3>
      <span style={{ fontSize: "15px", color: "#5A5775" }}>Adjusted daily to wind, weather and the crew.</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,180px),1fr))", gap: "20px" }}>
      {dayPlan.map((t, i_t) => (<Fragment key={i_t}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", borderTop: "3px solid #0097D7", paddingTop: "14px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "16px" }}>{t.time}</span>
      <span style={{ fontSize: "15px", lineHeight: "1.5", color: "#4A4766" }}>{t.text}</span>
      </div>
      </Fragment>))}
      </div>
      <div style={{ display: "flex", gap: "18px", alignItems: "flex-start", flexWrap: "wrap", background: "#EAF6FC", borderLeft: "4px solid #5CC1BE", borderRadius: "16px", padding: "20px 24px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 360px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".1em", textTransform: "uppercase", color: "#0079AD" }}>Included with a cabin · optional with a whole yacht</span>
      <strong style={{ fontFamily: "Montserrat,sans-serif", fontSize: "19px" }}>A hostess on board</strong>
      <span style={{ fontSize: "15px", lineHeight: "1.6", color: "#4A4766" }}>She shops, prepares breakfast and lunch and keeps the boat tidy, so your crew has more time for masterminds, swimming and networking. Her meals come from the on-board kitty. She is included in every shared-cabin price. With a whole yacht you can add her or leave her out.</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px", flex: "0 0 auto" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "22px" }}>{eur(HOSTESS_PER_DAY)} a day</span>
      <span style={{ fontSize: "14px", color: "#5A5775" }}>{eur(COST.hostess)} per yacht ({HOSTESS_DAYS} days)</span>
      <button type="button" onClick={addHostessToYacht} style={{ marginTop: "8px", border: "0", background: "none", padding: "0", cursor: "pointer", fontWeight: 600, fontSize: "15px", color: "#0079AD", textDecoration: "underline" }}>Add to a whole yacht →</button>
      </div>
      </div>
      </div>
      </div>
      </section>
      <section id="chapters" data-screen-label="Twinning" style={{ padding: "112px 28px", background: "#1B1838", color: "#fff" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,440px),1fr))", gap: "56px", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#5CC1BE" }}>For local presidents</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em", textWrap: "balance" }}>Bring your chapter. Explore twinning at sea.</h2>
      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#C9C7DC", textWrap: "pretty" }}>Book a whole yacht for your LOM, or come with a few members. A week at sea with chapters from other countries is the easiest way to explore twinning opportunities: you get to know the people first, and the partnership can follow.</p>
      <a href="#book" style={{ alignSelf: "start", background: "#5CC1BE", color: "#1B1838", padding: "15px 26px", borderRadius: "999px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "16px" }} className="jh5">See how to book</a>
      </div>
      <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "14px" }}>
      <li style={{ background: "#26224A", borderRadius: "20px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "4px" }}><strong style={{ fontFamily: "Montserrat,sans-serif", fontSize: "18px" }}>Meet potential partner chapters</strong><span style={{ fontSize: "16px", lineHeight: "1.55", color: "#C9C7DC" }}>Seven days with members from other countries, not just a coffee break at a conference.</span></li>
      <li style={{ background: "#26224A", borderRadius: "20px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "4px" }}><strong style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "18px" }}>Twinning talks on board</strong><span style={{ fontSize: "16px", lineHeight: "1.55", color: "#C9C7DC" }}>Time and space to discuss joint projects, visits and ideas with chapters that fit yours.</span></li>
      <li style={{ background: "#26224A", borderRadius: "20px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "4px" }}><strong style={{ fontFamily: "Montserrat,sans-serif", fontSize: "18px" }}>Looking for a partner chapter?</strong><span style={{ fontSize: "16px", lineHeight: "1.55", color: "#C9C7DC" }}>Tick “twinning” in the form and we will help you connect with interested chapters on board.</span></li>
      </ul>
      </div>
      </section>
      <section id="route" data-screen-label="Route" style={{ padding: "112px 28px" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,460px),1fr))", gap: "64px", alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#0097D7" }}>Route</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em", textWrap: "balance" }}>Athens and the Saronic Gulf.</h2>
      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#4A4766", textWrap: "pretty" }}>Short daily passages of two to four hours, so there is time for the programme and for the islands. The skippers adjust the route to wind and weather.</p>
      <div style={{ borderRadius: "24px", overflow: "hidden", aspectRatio: "1000/1243", background: "#DDEFF8", border: "1px solid #D5E6EF" }}>
      <img src="/images/jci-sailing/route-map.webp" alt="Route map: Athens (Alimos), Aegina and Perdika, Epidavros, Poros, Hydra, Dokos and Ermioni" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "contain" }} />
      </div>
      </div>
      <ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column" }}>
      {days.map((d, i_d) => (<Fragment key={i_d}>
      <li style={{ display: "grid", gridTemplateColumns: "92px 1fr", gap: "24px", padding: "26px 0", borderTop: "1px solid #E6E8EF" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "22px" }}>{d.date}</span>
      <span style={{ fontSize: "14px", color: "#5A5775" }}>{d.weekday}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "20px", color: `${d.color}` }}>{d.place}</span>
      <span style={{ fontSize: "16px", lineHeight: "1.55", color: "#4A4766" }}>{d.text}</span>
      </div>
      </li>
      </Fragment>))}
      </ol>
      </div>
      </section>
      <section id="boats" data-screen-label="Boats" style={{ padding: "112px 28px", background: "#1B1838", color: "#fff" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "48px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "48px", alignItems: "end" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#5CC1BE" }}>The boats</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em", textWrap: "balance" }}>Two identical Bali 4.8 catamarans.</h2>
      </div>
      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#C9C7DC", textWrap: "pretty" }}>Same model, same route, each with its own skipper. A forward lounge and a dining table for the whole crew, a flybridge for the views, and plenty of room for mastermind sessions.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "24px" }}>
      <div style={{ height: "300px", borderRadius: "26px", overflow: "hidden" }}><img src="/images/jci-sailing/bali48-lounge.webp" alt="Forward lounge of the Bali 4.8 catamaran" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} /></div>
      <div style={{ height: "300px", borderRadius: "26px", overflow: "hidden" }}><img src="/images/jci-sailing/bali48-saloon.webp" alt="Saloon of the Bali 4.8 catamaran" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,180px),1fr))", gap: "20px", borderTop: "1px solid #3A3664", paddingTop: "28px" }}>
      {boatSpecs.map((s, i_s) => (<Fragment key={i_s}>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}><span style={{ fontSize: "14px", color: "#A9A6C4" }}>{s.k}</span><span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "17px" }}>{s.v}</span></div>
      </Fragment>))}
      </div>
      </div>
      </section>
      <section id="hosts" data-screen-label="Hosts" style={{ padding: "112px 28px" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "56px" }}>
      
      <div style={{ background: "#F4F6FA", borderRadius: "24px", padding: "clamp(24px,4vw,36px)", display: "flex", flexDirection: "column", gap: "18px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "22px" }}>Your crew from Yacht-Holiday</h3>
      <span style={{ fontSize: "16px", lineHeight: "1.55", color: "#4A4766" }}>Licensed skippers, experienced in Greek waters and used to guests who have never sailed before. And the people who plan the week with you.</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: "20px" }}>
      {skippers.map((k, i_k) => (<Fragment key={i_k}>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ aspectRatio: "4/5", borderRadius: "20px", overflow: "hidden", background: "#1B1838" }}>
      
      <img src={k.src} alt={k.alt} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} />
      
      
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      <span style={{ display: "flex", alignItems: "center", gap: "10px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "18px" }}><img src={k.flagSrc} alt={k.country} style={{ width: "28px", height: "19px", borderRadius: "3px", boxShadow: "0 0 0 1px rgba(27,24,56,.15)", objectFit: "cover" }} />{k.name}</span>
      <span style={{ fontSize: "15px", color: "#4A4766" }}>{k.role}</span>
      </div>
      </div>
      </Fragment>))}
      </div>
      </div>
      </div>
      </section>
      <section id="book" data-screen-label="Book" style={{ padding: "112px 28px", background: "#F4F6FA" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "40px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "760px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#0097D7" }}>Prices &amp; booking</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em", textWrap: "balance" }}>A cabin, or the whole yacht.</h2>
      <p style={{ margin: "0", fontSize: "17px", lineHeight: 1.55, color: "#4A4766" }}><strong>A hostess is on board with every shared-cabin booking and is already included in the price per person.</strong> If you book a whole yacht, you can add her for {eur(HOSTESS_PER_DAY)} a day, or leave her out. That is why the two prices are not simply ten times apart.</p>
      <p style={{ margin: "0", fontSize: "17px", lineHeight: 1.55, color: "#4A4766" }}>Questions before you book? Write to us:</p>
      {contactLinks}
      </div>
      <div role="radiogroup" aria-label="How do you want to sail?" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))", gap: "16px" }}>
      {modeOptions.map((mo, i_mo) => (<Fragment key={i_mo}>
      <button type="button" role="radio" aria-checked={mo.pressed} onClick={mo.pick} style={{ textAlign: "left", cursor: "pointer", borderRadius: "22px", padding: "24px 26px", border: `3px solid ${mo.border}`, background: `${mo.bg}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
      <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "24px", color: "#1B1838" }}>{mo.label}</span>
      <span style={{ fontSize: "15px", color: "#4A4766" }}>{mo.desc}</span>
      </span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "26px", color: "#1B1838" }}>{mo.price}</span>
      <span style={{ fontSize: "14px", color: "#5A5775" }}>{mo.unit}</span>
      </span>
      </button>
      </Fragment>))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,440px),1fr))", gap: "24px", alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ background: "#fff", borderRadius: "24px", padding: "clamp(24px,4vw,36px)", display: "flex", flexDirection: "column", gap: "18px" }}>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "22px" }}>{costTitle}</h3>
      <div style={{ display: "flex", flexDirection: "column" }}>
      {costRows.map((c, i_c) => (<Fragment key={i_c}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "12px 0", borderBottom: "1px solid #E6E8EF" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "16px", fontWeight: 600 }}>{c.label}</span><span style={{ fontSize: "14px", color: "#5A5775" }}>{c.note}</span></div>
      <span aria-hidden="true" style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "18px", color: "#0097D7" }}>✓</span>
      </div>
      </Fragment>))}
      <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0 0" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "20px" }}>{totalLabel}</span>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "20px", whiteSpace: "nowrap" }}>{boatTotal}</span>
      </div>
      </div>
      <div style={{ background: "#1B1838", color: "#fff", borderRadius: "18px", padding: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
      {isYacht && (<>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".08em", textTransform: "uppercase", color: "#5CC1BE" }}>Per person in your group of</span>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
      {guestOpts.map((g, i_g) => (<Fragment key={i_g}>
      <button type="button" onClick={g.pick} aria-pressed={g.pressed} style={{ cursor: "pointer", border: `2px solid ${g.border}`, background: `${g.bg}`, color: `${g.color}`, padding: "10px 18px", borderRadius: "999px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "15px" }}>{g.label}</button>
      </Fragment>))}
      </div>
      </div>
      </>)}
      {isCabin && (<>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".08em", textTransform: "uppercase", color: "#5CC1BE" }}>Your price, fixed per person</span>
      </>)}
      <div style={{ display: "flex", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "44px", lineHeight: "1" }}>{ppPrice}</span>
      <span style={{ fontSize: "16px", color: "#C9C7DC" }}>per person</span>
      </div>
      {isYacht && (<>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderTop: "1px solid #3A3664", paddingTop: "14px" }}>
      {hostOpts.map((h, i_h) => (<Fragment key={i_h}>
      <button type="button" onClick={h.pick} aria-pressed={h.pressed} style={{ cursor: "pointer", border: `2px solid ${h.border}`, background: `${h.bg}`, color: `${h.color}`, padding: "10px 18px", borderRadius: "999px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "15px" }}>{h.label}</button>
      </Fragment>))}
      </div>
      </>)}
      <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#C9C7DC" }}>{ppNote}</span>
      </div>
      </div>
      <div style={{ background: "#fff", borderRadius: "24px", padding: "clamp(24px,4vw,36px)", display: "flex", flexDirection: "column", gap: "14px" }}>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "20px" }}>On top, per person</h3>
      {extras.map((x, i_x) => (<Fragment key={i_x}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", borderTop: "1px solid #E6E8EF", paddingTop: "12px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "16px", fontWeight: 600 }}>{x.label}</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#5A5775" }}>{x.note}</span></div>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "15px", whiteSpace: "nowrap", textAlign: "right" }}>{x.amount}</span>
      </div>
      </Fragment>))}
      <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#5A5775", borderTop: "1px solid #E6E8EF", paddingTop: "12px" }}>Optional per yacht: SUP € 150 · WiFi 10 GB € 50 · early boarding until 14:00 € 150 · safety net € 250.</span>
      </div>
      </div>
      <div style={{ background: "#fff", borderRadius: "28px", padding: "clamp(24px,4vw,40px)", display: "flex", flexDirection: "column", gap: "22px" }}>
      {sent && (<>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "24px 0" }}>
      <span style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#5CC1BE", color: "#1B1838", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "24px" }}>✓</span>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "28px" }}>Thank you, {firstName}.</h3>
      <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#4A4766" }}>Your request for {boatLabel} has been received. We'll be in touch at {form.email}.</p>
      <button onClick={reset} style={{ alignSelf: "start", border: "0", background: "none", color: "#0079AD", fontWeight: 600, fontSize: "16px", cursor: "pointer", padding: "0" }}>Send another request</button>
      </div>
      </>)}
      {notSent && (<>
      <form data-form-name="jci-sailing-anfrage" onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <h3 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "24px" }}>Reserve: {modeLabel}</h3>
      <span style={{ fontSize: "15px", lineHeight: "1.5", color: "#5A5775" }}>Non-binding request. We confirm your place first.</span>
      </div>
      {isCabin && (<>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Berths
      <select value={form.berths} onChange={on.berths} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7", background: "#fff" }}>
      <option value="1">1 person, match me with a cabin mate</option>
      <option value="2">2 people, we share one cabin</option>
      </select>
      </label>
      </>)}
      {isYacht && (<>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Group size
      <select value={form.group} onChange={on.group} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7", background: "#fff" }}>
      <option value="10">10 people</option>
      <option value="9">9 people</option>
      <option value="8">8 people</option>
      <option value="7">fewer than 8</option>
      </select>
      </label>
      </>)}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: "16px" }}>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>First name<input required value={form.first} onChange={on.first} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7" }} /></label>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Last name<input required value={form.last} onChange={on.last} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7" }} /></label>
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Email<input required type="email" value={form.email} onChange={on.email} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7" }} /></label>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>WhatsApp number (optional)<input type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={on.phone} placeholder="e.g. +43 660 1234567" style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7" }} /></label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: "16px" }}>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Country<input required value={form.country} onChange={on.country} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7" }} /></label>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Local organisation<input value={form.lom} onChange={on.lom} placeholder="e.g. JCI Munich" style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7" }} /></label>
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Sailing experience
      <select value={form.exp} onChange={on.exp} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7", background: "#fff" }}>
      <option value="none">None, first time</option>
      <option value="some">Some</option>
      <option value="skipper">Licensed skipper</option>
      </select>
      </label>
      {isYacht && (<>
      <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", fontSize: "16px", lineHeight: "1.5", cursor: "pointer", background: "#EAF6FC", borderRadius: "12px", padding: "14px 16px" }}>
      <input type="checkbox" checked={hostess} onChange={e => setHostess(e.target.checked)} style={{ width: "20px", height: "20px", marginTop: "2px", accentColor: "#0097D7" }} />
      <span>Add a <strong>hostess</strong> for the week: {eur(HOSTESS_PER_DAY)} a day, {eur(COST.hostess)} per yacht. Breakfast, lunch and boat upkeep.</span>
      </label>
      </>)}
      {isCabin && (<>
      <span style={{ fontSize: "15px", lineHeight: "1.5", color: "#4A4766", background: "#EAF6FC", borderRadius: "12px", padding: "14px 16px" }}>A hostess is on board and already included in your price.</span>
      </>)}
      <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", fontSize: "16px", lineHeight: "1.5", cursor: "pointer" }}>
      <input type="checkbox" checked={form.twin} onChange={toggleTwin} style={{ width: "20px", height: "20px", marginTop: "2px", accentColor: "#0097D7" }} />
      <span>Our chapter would like to <strong>explore twinning opportunities</strong> during the retreat</span>
      </label>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "14px" }}>Anything we should know?
      <textarea rows={3} value={form.msg} onChange={on.msg} style={{ fontWeight: 400, fontSize: "16px", padding: "14px 16px", border: "1px solid #D5D8E2", borderRadius: "12px", outlineColor: "#0097D7", resize: "vertical" }}></textarea>
      </label>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", borderTop: "1px solid #E6E8EF", paddingTop: "20px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      <span style={{ fontSize: "14px", color: "#5A5775" }}>Estimated total</span>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "24px" }}>{total}</span>
      </div>
      <button type="submit" style={{ border: "0", cursor: "pointer", background: "#0097D7", color: "#fff", padding: "17px 30px", borderRadius: "999px", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "16px" }} className="jh6" disabled={sending}>{sending ? "Sending…" : "Send request"}</button>
      </div>
      <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#5A5775", marginTop: "-8px" }}>No payment yet. You will receive the payment information (50/50) with our booking confirmation.</span>
      <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", fontSize: "14px", lineHeight: 1.5, color: "#4A4766", cursor: "pointer" }}>
      <input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} style={{ width: "20px", height: "20px", marginTop: "1px", accentColor: "#0097D7", flex: "0 0 auto" }} />
      <span>I have read the <a href={linkHref('/en/data-privacy')} target="_blank" rel="noopener noreferrer" style={{ color: "#0079AD", textDecoration: "underline" }}>privacy policy</a> and agree that my details are used to answer this request.</span>
      </label>
      {sendError && <span role="alert" style={{ fontSize: "14px", color: "#B3261E" }}>{sendError}</span>}
      <RecaptchaHinweis />
      </form>
      </>)}
      </div>
      </div>
      </div>
      </section>
      <section id="faq" data-screen-label="FAQ" style={{ padding: "112px 28px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "40px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <span style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "13px", letterSpacing: ".12em", textTransform: "uppercase", color: "#0097D7" }}>Questions</span>
      <h2 style={{ margin: "0", fontFamily: "Montserrat,sans-serif", fontWeight: 800, fontSize: "clamp(34px,4.2vw,54px)", lineHeight: "1.05", letterSpacing: "-.02em" }}>Before you sign up</h2>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
      {faqs.map((q, i_q) => (<Fragment key={i_q}>
      <details style={{ borderTop: "1px solid #E6E8EF", padding: "20px 0" }}>
      <summary style={{ cursor: "pointer", fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "19px", lineHeight: "1.35" }}>{q.q}</summary>
      <p style={{ margin: "12px 0 0", fontSize: "16px", lineHeight: "1.6", color: "#4A4766" }}>{q.a}</p>
      </details>
      </Fragment>))}
      </div>
      <div style={{ background: "#F4F6FA", borderRadius: "20px", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "10px" }}>
      <strong style={{ fontFamily: "Montserrat,sans-serif", fontWeight: 700, fontSize: "19px" }}>Another question?</strong>
      <span style={{ fontSize: "16px", color: "#4A4766" }}>Message us on WhatsApp or by e-mail.</span>
      {contactLinks}
      </div>
      </div>
      </section>
      <footer style={{ background: "#1B1838", color: "#C9C7DC", padding: "36px 28px 32px" }}>
      <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "22px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
      <nav aria-label="Legal" style={{ display: "flex", gap: "24px", fontSize: "15px" }}>
      <a href={linkHref('/en/terms')} style={{ color: "#C9C7DC" }}>Terms</a>
      <a href={linkHref('/en/imprint')} style={{ color: "#C9C7DC" }}>Imprint</a>
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: "16px 32px", flexWrap: "wrap" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: "12px", color: "#C9C7DC", fontSize: "14px", fontFamily: "Montserrat,sans-serif", fontWeight: 700 }}>
      <img src="/images/jci-sailing/jci-logo.png" width={200} height={81} alt="JCI" loading="lazy" style={{ height: "30px", width: "auto", display: "block", filter: "brightness(0) invert(1) opacity(0.85)" }} />
      <span>JCI Austria Sail Retreat</span>
      </span>
      <a href={BASE_EN + '/'} aria-label="Organized by Yacht-Holiday" style={{ display: "inline-flex", alignItems: "center", gap: "12px", color: "#A9A6C4", fontSize: "13px" }}>
      <span>organized by</span>
      <img src="/logo-en.webp" width={490} height={136} alt="Yacht-Holiday" loading="lazy" style={{ height: "26px", width: "auto", display: "block", filter: "brightness(0) invert(1) opacity(0.85)" }} />
      </a>
      </div>
      </div>
      <span style={{ fontSize: "13px", color: "#8C89A8", borderTop: "1px solid #3A3664", paddingTop: "18px" }}>JCI and the JCI logo are trademarks of Junior Chamber International.</span>
      </div>
      </footer>
      
      </div>
    </>
  )
}
