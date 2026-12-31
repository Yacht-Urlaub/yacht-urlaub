import PinselTitel from '../components/PinselTitel'
import { useParams } from 'react-router-dom'
import { trackEvent } from '../analytics'
import NotFoundPage from './NotFoundPage'
import { Link } from '../router'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { m, AnimatePresence } from 'framer-motion'
import SEO from '../components/SEO'
import HeroImage from '../components/HeroImage'
import PinselWorte from '../components/PinselWorte'
import { preisText } from '../lib/preis'
import HeaderVideo from '../components/HeaderVideo'
import Lotse from '../components/Lotse'
import { istB } from '../lib/seite'
import Bildband from '../components/Bildband'
import { MapPinIcon } from '../components/Icons'
import { packages } from '../components/Packages'
import { packagesEn } from '../data/packagesEn'
import { useLang, enPkgSlugs, enPkgPath, isEnHost, BASE_DE, BASE_EN } from '../i18n'
import type { PriceBlock, Addon } from '../components/Packages'
import Buchungsstrecke from '../components/Buchungsstrecke'
import Bewertungen from '../components/Bewertungen'
import { BuchungsKarte, BuchungsLeiste, NaechsteTermine, Vertrauen } from '../components/PackageBuchungsbox'
import { ladeKalender, abPreis as berechneAbPreis } from '../lib/planyo'
import { DIREKTBUCHUNG, DIREKT_ANKER, DIREKT_ECKDATEN, NEUER_AUFBAU, zurStrecke } from '../lib/direktbuchung'
import { PACKAGE_SCHEMA_IMAGES } from '../data/packageSchemaImages'
import { PACKAGE_LANDING } from '../data/packageLanding'
import { PackageBewertung, Reiseverlauf, KostenRechner, SoEinfach, PackageFaq, WaKurz } from '../components/PackageLandingTeile'
import type { ProductInput } from '../lib/productSchema'
import { FaktenZeile, Einsteiger, Belegung, Nebenkosten, Storno, UnterlagenHinweis, DirektSubnav } from '../components/DirektSeite'
import { ABGABEN, ENDREINIGUNG } from '../data/packageLanding'

// Planyo-Blanko-Buchungslinks pro Package (wie Originalseite yacht-urlaub.net)
const PLANYO_CAL = '46954'
const planyoResource: Record<string, { rid: string; quantity?: number }> = {
  dalmatien: { rid: '139297' },
  kornaten: { rid: '140041' },
  istrien: { rid: '139296' },
  griechenland: { rid: '140650' },
  'karibik-bvi': { rid: '139428', quantity: 4 },
  'karibik-grenadinen': { rid: '140043', quantity: 4 },
}
function planyoBookingUrl(pid: string | undefined, lang: 'de' | 'en'): string | null {
  const r = pid ? planyoResource[pid] : undefined
  if (!r) return null
  let url = `https://www.planyo.com/booking.php?mode=reserve&calendar=${PLANYO_CAL}&resource_id=${r.rid}`
  if (lang === 'en') url += '&lang=EN'
  if (r.quantity) url += `&quantity=${r.quantity}`
  return url
}

// Buchungs-Overlay: öffnet den Planyo-Buchungslink als Iframe statt in neuem Tab
function BookingModal({ url, onClose }: { url: string | null; onClose: () => void }) {
  const lang = useLang()
  useEffect(() => {
    if (!url) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('buchung-offen')
    return () => { document.body.classList.remove('buchung-offen'); document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [url, onClose])
  // Direkt am body: im Kopfbild (Animation, clip-path), in der Unternavigation und in der Preisleiste säße das Fenster sonst fest
  if (typeof document === 'undefined') return null
  return createPortal(
    <AnimatePresence>
      {url && (
        <m.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          style={{ position: 'fixed', inset: 0, background: 'rgba(7,27,47,0.75)', backdropFilter: 'blur(2px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2vh 2vw' }}
        >
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.25 }}
            onClick={e => e.stopPropagation()}
            style={{ position: 'relative', width: 'min(1400px, 94vw)', height: 'min(92vh, 900px)', background: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1.25rem', padding: '0.55rem 0.9rem', background: 'var(--navy)' }}>
              <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: '#cfe4ff', fontSize: '0.78rem', textDecoration: 'none' }}>
                {lang === 'en' ? 'Open in new tab ↗' : 'In neuem Tab öffnen ↗'}
              </a>
              <button type="button" onClick={onClose} aria-label={lang === 'en' ? 'Close' : 'Schließen'}
                style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.6rem', lineHeight: 1, cursor: 'pointer', padding: '0 0.25rem' }}>×</button>
            </div>
            <iframe src={url} title={lang === 'en' ? 'Booking' : 'Buchung'} style={{ flex: 1, width: '100%', border: 'none' }} />
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

// Buchungs-Button: öffnet Planyo im Iframe-Overlay; ohne Planyo-Link Fallback auf interne Buchungsseite
function BookNowButton({ bookingUrl, fallbackTo, label, className, style, track }: {
  bookingUrl: string | null; fallbackTo: string; label: string; className: string; style?: React.CSSProperties
  track?: Record<string, unknown>
}) {
  const [open, setOpen] = useState(false)
  if (bookingUrl === DIREKT_ANKER) {
    return <a href={DIREKT_ANKER} data-track-visible="book_button" onClick={(e) => { e.preventDefault(); zurStrecke() }} className={className} style={style}>{label}</a>
  }
  if (!bookingUrl) return <Link to={fallbackTo} data-track-visible="book_button" className={className} style={style}>{label}</Link>
  return (
    <>
      <button type="button" data-track-visible="book_button" onClick={() => { trackEvent('booking_start', track); setOpen(true) }} className={className} style={style}>{label}</button>
      <BookingModal url={open ? bookingUrl : null} onClose={() => setOpen(false)} />
    </>
  )
}

// Handy: Preisleiste unten für Packages ohne Direktbuchung (wie BuchungsLeiste). Erscheint nach dem Hero und
// blendet dann die schwebenden Kontakt-Knöpfe und das Trusted-Shops-Siegel aus (Klasse pv-leiste-an).
function PreisLeiste({ children }: { children: React.ReactNode }) {
  const [an, setAn] = useState(false)
  useEffect(() => {
    const pruefen = () => setAn(window.scrollY > window.innerHeight * 0.6)
    pruefen()
    window.addEventListener('scroll', pruefen, { passive: true })
    return () => window.removeEventListener('scroll', pruefen)
  }, [])
  useEffect(() => {
    const mobil = window.matchMedia('(max-width: 767px)').matches
    document.body.classList.toggle('pv-leiste-an', an && mobil)
    return () => document.body.classList.remove('pv-leiste-an')
  }, [an])
  return <div className={`pl-leiste${an ? ' an' : ''}`} aria-hidden={!an}>{children}</div>
}

// Header-Video je Package (Envato-Footage, Schnittskript footage/schnitt/<pkg>_header.sh). Das Foto bleibt
// LCP-Bild und Platzhalter; das Video kommt erst nach dem Seitenaufbau und nie bei reduzierter Bewegung,
// Datensparmodus, 2G/3G oder im Snapshot. Desktop 1280×720, Handy 540×960 hochkant.
const HEADER_VIDEO: Record<string, string> = {
  dalmatien: istB ? '/video/tales/dalmatien5' : '/video/packages/dalmatien3',
  kornaten: istB ? '/video/tales/kornaten2' : '/video/packages/kornaten3',
  istrien: istB ? '/video/tales/istrien1' : '/video/packages/istrien2',
  griechenland: istB ? '/video/tales/griechenland1' : '/video/packages/griechenland2',
  'karibik-bvi': istB ? '/video/tales/karibik-bvi1' : '/video/packages/karibik-bvi2',
  'karibik-grenadinen': istB ? '/video/tales/karibik-grenadinen1' : '/video/packages/karibik-grenadinen2',
}
// Trailer-Schlagworte im Kopfbild (Pinselschrift), Reihenfolge = Route
const HEADER_WORTE: Record<string, Record<'de' | 'en', string[]>> = {
  dalmatien: istB
    ? { de: ['Leinen los!', 'Fahrtwind.', 'Baden.', 'Brač.', 'Altstadt.', 'Korčula.'], en: ['Cast off!', 'Sea breeze.', 'Swim.', 'Brač.', 'Old town.', 'Korčula.'] }
    : { de: ['Leinen los!', 'Fahrtwind.', 'Split.', 'Weitblick.', 'Hvar.', 'Auf uns!', 'Sundowner.'], en: ['Cast off!', 'Sea breeze.', 'Split.', 'Open sea.', 'Hvar.', 'Cheers!', 'Sundowner.'] },
  kornaten: istB
    ? { de: ['Leinen los!', 'Kornaten.', 'Ankern.', 'Baden.', 'Skradin.', 'Krka-Fälle.'], en: ['Cast off!', 'Kornati.', 'Drop anchor.', 'Swim.', 'Skradin.', 'Krka falls.'] }
    : { de: ['Leinen los!', 'Fahrtwind.', 'Kornaten.', 'Dugi Otok.', 'Zadar.', 'Krka-Fälle.', 'Ankern.'], en: ['Cast off!', 'Sea breeze.', 'Kornati.', 'Dugi Otok.', 'Zadar.', 'Krka falls.', 'Drop anchor.'] },
  istrien: istB
    ? { de: ['Leinen los!', 'Pula.', 'Rab.', 'An Land.', 'Lošinj.', 'Fisch essen.'], en: ['Cast off!', 'Pula.', 'Rab.', 'Ashore.', 'Lošinj.', 'Fresh fish.'] }
    : { de: ['Leinen los!', 'Pula.', 'Fahrtwind.', 'Krk.', 'Cres.', 'Lošinj.', 'Veli Lošinj.'], en: ['Cast off!', 'Pula.', 'Sea breeze.', 'Krk.', 'Cres.', 'Lošinj.', 'Veli Lošinj.'] },
  'karibik-bvi': istB
    ? { de: ['Leinen los!', 'The Indians.', 'The Baths.', 'Barfuß.', 'Sandy Cay.', 'Karibik.'], en: ['Cast off!', 'The Indians.', 'The Baths.', 'Barefoot.', 'Sandy Cay.', 'Island time.'] }
    : { de: ['Leinen los!', 'The Indians.', 'Sandy Cay.', 'Ankern.', 'Anegada.'], en: ['Cast off!', 'The Indians.', 'Sandy Cay.', 'Drop anchor.', 'Anegada.'] },
  griechenland: istB
    ? { de: ['Leinen los!', 'Symi.', 'Mykonos.', 'Auf uns!', 'Ithaka.', 'Barfuß.'], en: ['Cast off!', 'Symi.', 'Mykonos.', 'Cheers!', 'Ithaca.', 'Barefoot.'] }
    : { de: ['Leinen los!', 'Hydra.', 'Mykonos.', 'Jamas!', 'Symi.', 'Navagio.'], en: ['Cast off!', 'Hydra.', 'Mykonos.', 'Yamas!', 'Symi.', 'Navagio.'] },
  'karibik-grenadinen': istB
    ? { de: ['Leinen los!', 'Tobago Cays.', 'Mayreau.', 'Barfuß.', 'Bequia.', 'Sundowner.'], en: ['Cast off!', 'Tobago Cays.', 'Mayreau.', 'Barefoot.', 'Bequia.', 'Sundowner.'] }
    : { de: ['Leinen los!', 'Tobago Cays.', 'Abtauchen.', 'Bequia.'], en: ['Cast off!', 'Tobago Cays.', 'Dive in.', 'Bequia.'] },
}
// Startsekunden der Worte im Header-Video (Schnittskripte footage/schnitt), letzter Wert = Länge des Videos
const HEADER_ZEITEN: Record<string, number[]> = {
  dalmatien: istB ? [0, 3.1, 6.3, 9.1, 11.9, 15.6, 19.33] : [0, 3.5, 6.2, 9.7, 12.6, 16.1, 18.8, 22.4],
  kornaten: istB ? [0, 2.4, 4.8, 7.1, 9.5, 12.8, 16.2] : [0, 3.95, 7.05, 10.35, 13.45, 16.75, 20.05, 24],
  istrien: istB ? [0, 2.4, 4.7, 6.9, 9.1, 11.4, 13.8] : [0, 3.95, 7.05, 10.15, 13.45, 16.75, 20.05, 24],
  griechenland: istB ? [0, 2.4, 4.7, 6.9, 9.1, 11.4, 13.8] : [0, 3.95, 7.25, 10.55, 13.65, 16.95, 21.1],
  'karibik-bvi': istB ? [0, 2.4, 4.7, 6.9, 9.1, 11.4, 13.8] : [0, 3.9, 7.6, 11.3, 15, 19.4],
  'karibik-grenadinen': istB ? [0, 2.4, 4.7, 6.9, 9.1, 11.4, 13.8] : [0, 3.9, 7.8, 11.7, 16.1],
}

// Richtwert pro Person inkl. Nebenkosten (Briefing PR 108 Nr. 12): Aufschlag auf den aktuellen Grundpreis, erster Wert sparsam, zweiter bei hohem Verbrauch.
// Anzeige seit 31.12.2026: ein großer Wert, der hohe Verbrauch klein dahinter (Wunsch Manuel: „eine Range verwirrt“);
// passend zur Vorgabe des Kostenrechners (6 Personen, Spritpauschale). 550 € (April) ergeben 790 bis 1.180 €, 620 € (Mai) Manuels 860 bis 1.250 €
const REALISTISCH: Record<string, [number, number]> = { dalmatien: [240, 630], kornaten: [230, 620], istrien: [220, 640], griechenland: [230, 620], 'karibik-bvi': [280, 700], 'karibik-grenadinen': [240, 630] } // Endreinigung 40 statt 50 €, Istrien ohne Spritpauschale (30 bis 60 €)
const tsd = (n: number, lang: 'de' | 'en') => n.toLocaleString(lang === 'en' ? 'en-GB' : 'de-DE')

const h2Style = { fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)', marginBottom: '1.25rem' } as const

// Sidebar-Bild + Partnerlogo pro Package (wie auf der Originalseite)
const KROATIEN_EXTRA = {
  img: '/images/packages/dalmatien/gallery/kat-bug-1200.webp',
  alt: 'Sonnenuntergang am Segel-Katamaran',
  logo: '/images/partner/yacht-urlaub-partner-kroatien.jpg',
  logoAlt: 'Kroatien – Voller Leben',
}
const sidebarExtras: Record<string, { img: string; alt: string; logo: string; logoAlt: string }> = {
  dalmatien: KROATIEN_EXTRA,
  kornaten: KROATIEN_EXTRA,
  istrien: KROATIEN_EXTRA,
  'karibik-bvi': {
    img: '/images/packages/Karibik-BVI/gallery/Sandy Spit.jpg',
    alt: 'Sandy Spit – Britische Jungferninseln',
    logo: '/images/partner/bvi.webp',
    logoAlt: "The British Virgin Islands – Nature's little secrets",
  },
}
const pStyle = { color: '#444', fontSize: '0.93rem', lineHeight: 1.75, whiteSpace: 'pre-line' } as const

function AddonCard({ addon }: { addon: Addon }) {
  const lang = useLang()
  const s = L[lang]
  return (
    <div style={{ background: '#fff', borderRadius: '6px', padding: '1.5rem', textAlign: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.07)', display: 'flex', flexDirection: 'column' }}>
      <h4 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.4rem' }}>{addon.name}</h4>
      <p style={{ color: 'var(--blue)', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '1.45rem', fontWeight: 700, marginBottom: '0.15rem' }}>{s.plus} {preisText(addon.price, lang)}</p>
      <p style={{ color: 'var(--gray)', fontSize: '0.75rem', marginBottom: '0.85rem' }}>{s.pp}</p>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: 'auto' }}>
        {addon.details.map(d => (
          <li key={d} style={{ color: '#555', fontSize: '0.8rem', lineHeight: 1.45 }}>{d}</li>
        ))}
      </ul>
    </div>
  )
}

function PriceBlockSection({ block, bookingUrl, track, direkt = false }: { block: PriceBlock; bookingUrl: string | null; track?: Record<string, unknown>; direkt?: boolean }) {
  const lang = useLang()
  const s = L[lang]
  return (
    <div data-track-visible="price_table" style={{ marginBottom: '3rem' }}>
      {!direkt && <h2 style={{ ...h2Style, marginBottom: '0.25rem' }}>{s.prices}</h2>}
      {block.label && <p style={{ color: 'var(--gray)', fontSize: '0.95rem', fontWeight: 600, marginBottom: '1.25rem' }}>{block.label}</p>}

      {/* Basis-Preis */}
      <div style={{ background: 'var(--navy)', color: '#fff', borderRadius: '6px', padding: '2rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2rem', marginTop: '1rem', marginBottom: '1rem' }}>
        <div>
          <p style={direkt ? { fontSize: '0.9rem', opacity: 0.85, marginBottom: '0.2rem' } : { fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.8, marginBottom: '0.2rem' }}>{s.base}</p>
          <p style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '2.6rem', fontWeight: 700, lineHeight: 1 }}>{s.from} {preisText(block.base, lang)}</p>
          <p style={{ fontSize: '0.85rem', opacity: 0.85, marginTop: '0.3rem' }}>{s.pp}{direkt ? '' : '*'}</p>
        </div>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {block.baseIncludes.map(b => (
            <li key={b} style={{ fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span aria-hidden="true" style={{ color: '#7fc4ff' }}>✔</span> {b}
            </li>
          ))}
        </ul>
        <BookNowButton track={track} bookingUrl={bookingUrl} fallbackTo={s.buchen} className="btn btn-gold" style={{ marginLeft: 'auto', fontSize: '0.85rem' }} label={direkt ? s.termine : (lang === 'en' ? '▶ Book now!' : '▶ Jetzt buchen!')} />
      </div>

      {!direkt && block.notes.map(n => (
        <p key={n} style={{ color: 'var(--gray)', fontSize: '0.78rem', lineHeight: 1.6, marginBottom: '0.35rem' }}>{n}</p>
      ))}

      {/* ZUSATZpakete */}
      {block.zusatz.length > 0 && (
        <>
          <p style={{ color: 'var(--navy)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.06em', margin: '1.75rem 0 1rem' }}>
            {direkt ? s.zusatzD : s.zusatz}
          </p>
          <div className="pkg-addon-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${direkt ? Math.min(block.zusatz.length, 3) : 3}, 1fr)`, gap: '1.25rem' }}>
            {block.zusatz.map(a => <AddonCard key={a.name} addon={a} />)}
          </div>
        </>
      )}

      {/* PREMIUMpakete */}
      {block.premium.length > 0 && (
        <>
          <p style={{ color: 'var(--navy)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.06em', margin: '1.75rem 0 1rem' }}>
            {direkt ? s.premiumD : s.premium}
          </p>
          <div className="pkg-addon-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
            {block.premium.map(a => <AddonCard key={a.name} addon={a} />)}
          </div>
        </>
      )}
    </div>
  )
}

const L = {
  de: { included: 'inkludiert sind:', facts: 'Reise-Facts:', route: 'Die Route', detail: 'Deine Reise im Detail',
    map: 'Routenkarte', maps: 'Routenkarten', impressions: 'Eindrücke', prices: 'Preise', base: 'Basis-Preis',
    sailing: 'Segelurlaub', pp: 'pro Person', from: 'ab', zusatz: 'Diese ZUSATZpakete sind optional bei Buchung wählbar',
    premium: 'Diese PREMIUMpakete sind optional bei Buchung wählbar', plus: 'zzgl.',
    hints: 'Generelle Hinweise', faqQ: '„Was kostet mich die gesamte Reise?" –', faqL: 'Verweis zu den FAQs »',
    book: '▶ JETZT BUCHEN!', dates: '▶ FREIE TERMINE & PREISE', indiv: 'Individueller Törn?',
    indivSub: 'Du möchtest lieber eine eigene Route, andere Termine oder ein individuelles Angebot?',
    start: 'ANFRAGE STARTEN', notFound: 'Package nicht gefunden', home: 'Zur Startseite',
    buchen: '/buchen', planer: '/urlaubsplaner', faq: '/faq',
    termine: 'Termine & Preise', dauer: 'Reisedauer', dauerW: '7, 10 oder 14 Tage', gruppe: 'Gruppe',
    checkin: 'Start', anz: 'Anzahlung', anzW: 'Rest 4 Wochen vor Reisebeginn', tage: 'Tage',
    routeAnsehen: 'Route ansehen', subnavLabel: 'Abschnitte dieser Seite',
    nav: { ueberblick: 'Überblick', route: 'Route', eindruecke: 'Eindrücke', verlauf: 'Reiseverlauf', preise: 'Preise & Leistungen', fragen: 'Fragen' },
    verlaufTitel: 'Deine Woche Station für Station',
    vertrauen: ['★ 5,0 bei Google', 'Trusted Shops 5,00', 'Skipper inklusive', 'Persönliche Beratung'],
    // Briefing Nr. 37; die kostenfreie Storno-Frist fehlt bewusst: laut AGB § 3b gibt es keine (Rückfrage an Manuel)
    vertrauenD: ['Seit 2013', 'Über 4.000 zufriedene Gäste', '★ 5,0 bei Google', 'Trusted Shops 5,00'],
    realistisch: (v: string) => `realistisch ca. ${v} € p. P. inkl. Nebenkosten`, basis: 'bei 6 Personen, ohne Anreise,', verbrauch: (b: string) => `mit viel Restaurant und Marina bis ${b} €`, soRechnen: 'So rechnen wir',
    zusatzD: 'Zusatzpakete, optional bei der Buchung', premiumD: 'Premiumpakete, optional bei der Buchung',
    preiseTitel: 'Preise & Leistungen', yachtTitel: 'Deine Yacht', routeTitel: 'Die Route', ablaufTitel: 'So läuft deine Reise ab',
    bewTitel: 'Das sagen unsere Gäste', highTitel: 'Die Highlights deiner Woche',
    fragenTitel: 'Noch Fragen oder eigene Wünsche?', fragenSub: 'Schau dir freie Termine an oder schreib uns, wir beraten dich gern.',
    kalTitel: 'Freie Termine und Preise', kalText: 'Die Anreise ist an jedem Tag möglich. Im Buchungskalender wählst du Start, Ende und Personenzahl und buchst direkt online.', einreise: 'Einreise und Geld',
    anfragen: 'Unverbindlich anfragen', fotoAussen: 'Außen', fotoSalon: 'Salon',
    bandTitel: (land: string) => `Eine Woche ${land.startsWith('Karibik') ? 'in der Karibik' : `in ${land}`}` },
  en: { included: 'included:', facts: 'Facts:', route: 'The route', detail: 'Your journey details',
    map: 'Route map', maps: 'Route maps', impressions: 'Gallery', prices: 'Prices', base: 'Base price',
    sailing: 'Sailing holiday', pp: 'per person', from: 'from', zusatz: 'Following ADDITIONAL packages are available',
    premium: 'Following PREMIUM packages are available', plus: 'plus',
    hints: 'General information', faqQ: '"What does the whole trip cost?" –', faqL: 'see our FAQs »',
    book: '▶ BOOK NOW!', dates: '▶ CHECK PRICE & AVAILABILITY', indiv: 'Bespoke cruise?',
    indivSub: 'Prefer your own route, different dates or an individual quote?',
    start: 'GET A QUOTE', notFound: 'Package not found', home: 'Back to homepage',
    buchen: '/en/book-now', planer: '/en/holiday-planner', faq: '/en/faq',
    termine: 'Dates & prices', dauer: 'Duration', dauerW: '7, 10 or 14 days', gruppe: 'Group',
    checkin: 'Check-in', anz: 'Deposit', anzW: 'balance 4 weeks before departure', tage: 'days',
    routeAnsehen: 'See the route', subnavLabel: 'Sections of this page',
    nav: { ueberblick: 'Overview', route: 'Route', eindruecke: 'Impressions', verlauf: 'Itinerary', preise: 'Prices & inclusions', fragen: 'FAQ' },
    verlaufTitel: 'Your week, stop by stop',
    vertrauen: ['★ 5.0 on Google', 'Trusted Shops 5.00', 'Skipper included', 'Personal advice'],
    vertrauenD: ['Since 2013', 'Over 4,000 happy guests', '★ 5.0 on Google', 'Trusted Shops 5.00'],
    realistisch: (v: string) => `realistically approx. €${v} pp incl. extras`, basis: 'for 6 people, travel not included,', verbrauch: (b: string) => `up to €${b} with lots of restaurants and marinas`, soRechnen: 'How we calculate',
    zusatzD: 'Additional packages, optional when booking', premiumD: 'Premium packages, optional when booking',
    preiseTitel: 'Prices & inclusions', yachtTitel: 'Your yacht', routeTitel: 'The route', ablaufTitel: 'How your trip works',
    bewTitel: 'What our guests say', highTitel: 'Highlights of your week',
    fragenTitel: 'Questions or special wishes?', fragenSub: 'Check the available dates or drop us a line, we’re happy to help.',
    kalTitel: 'Available dates and prices', kalText: 'You can start on any day. In the booking calendar you choose your start, end and number of guests and book directly online.', einreise: 'Entry and money',
    anfragen: 'Ask us – no obligation', fotoAussen: 'Outside', fotoSalon: 'Saloon',
    bandTitel: (land: string) => `A week ${land.startsWith('Caribbean') ? 'in the Caribbean' : `in ${land}`}` },
}

export default function PackageDetailPage() {
  const { id } = useParams<{ id: string }>()
  const lang = useLang()
  const s = L[lang]
  const list = lang === 'en' ? packagesEn : packages
  const pid = lang === 'en' ? (enPkgSlugs[id ?? ''] ?? id) : id
  const pkg = list.find(p => p.id === pid)
  const [lightbox, setLightbox] = useState<number | null>(null)
  // Bei Direktbuchung kommt der „ab“-Preis aus Planyo (günstigster Starttag, 7 Tage).
  // Bis er da ist (und im Snapshot) steht der gepflegte Wert aus den Package-Daten.
  const [planyoAbRoh, setPlanyoAbRoh] = useState<{ id: string; wert: number | null } | null>(null)
  useEffect(() => {
    if (!pkg || !DIREKTBUCHUNG.has(pkg.id) || window.__PRERENDER__) return
    let aktiv = true
    const id = pkg.id
    ladeKalender(id, lang).then((k) => { if (aktiv) setPlanyoAbRoh({ id, wert: berechneAbPreis(k) }) }).catch(() => {})
    return () => { aktiv = false }
  }, [pkg, lang])
  // Nur der Wert des gerade angezeigten Packages zählt (gleiche Komponente bei Wechsel /packages/a → /packages/b)
  const planyoAb = pkg && planyoAbRoh?.id === pkg.id ? planyoAbRoh.wert : null
  const [mapIdx, setMapIdx] = useState(0)
  // GA4 view_item / Meta ViewContent je aufgerufenem Package (docs/analytics.md)
  const pkgId = pkg?.id
  const pkgTitel = pkg?.title
  useEffect(() => {
    if (!pkgId || window.__PRERENDER__) return
    trackEvent('view_item', { currency: 'EUR', items: [{ item_id: pkgId, item_name: pkgTitel }] })
  }, [pkgId, pkgTitel])

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(null) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [lightbox])

  if (!pkg) return <NotFoundPage />

  const direkt = DIREKTBUCHUNG.has(pkg.id)
  // neuer Seitenaufbau; ohne eigene Buchungsstrecke öffnen die Knöpfe weiter das Planyo-Formular
  const neu = direkt || NEUER_AUFBAU.has(pkg.id)
  const landing = PACKAGE_LANDING[pkg.id]
  // Zahlen für Kostenblock und FAQ (Zusatzpakete, Einzelkabine) aus den deutschen Package-Daten, sprachunabhängig
  const pkgDe = packages.find(p => p.id === pkg.id) ?? pkg
  const eck = DIREKT_ECKDATEN[pkg.id]
  const abAnzeige = direkt && planyoAb !== null ? String(Math.round(planyoAb)) : pkg.price
  const abZahl = Number(abAnzeige.replace(/[^\d]/g, ''))
  const bookingUrl = direkt ? DIREKT_ANKER : planyoBookingUrl(pkg.id, lang)
  // GA4 booking_start: Paketname + Einstiegspreis pro Person (EUR), siehe docs/analytics.md
  const bookingTrack = {
    package_name: pkg.title,
    package_id: pkg.id,
    value: Number(pkg.price) || undefined,
    currency: 'EUR',
  }

  const buchen = (className: string, style?: React.CSSProperties) =>
    <BookNowButton track={bookingTrack} bookingUrl={bookingUrl} fallbackTo={s.buchen} className={className} style={style} label={s.termine} />

  const base = isEnHost() ? BASE_EN : BASE_DE
  const pkgPath = lang === 'en' ? `/cruises/${enPkgPath[pkg.id] ?? pkg.id}` : `/packages/${pkg.id}`
  const pkgUrl = `${base}${pkgPath}/`
  // Produkt-Snippet: Preise = die auf der Seite SICHTBAREN (Einstiegspreis "ab" + Grundpreis je Preisblock, gleiche Quelle
  // wie die Anzeige); mehrere verschiedene -> AggregateOffer, sonst Offer. Fotos: handverlesen (siehe packageSchemaImages.ts).
  // Direktbuchung: der sichtbare "ab"-Preis kommt live aus Planyo (abAnzeige), ebenso der ersetzte Grundpreis im Preisblock
  const visiblePrices = [abAnzeige, ...pkg.priceBlocks.map(b => (direkt && b.base === pkg.price ? abAnzeige : b.base))]
    .map(v => Number(String(v).replace(/[^\d]/g, '')))
    .filter(n => n > 0)
  // Hat das Paket nur EINEN Preisblock, ist der niedrigste sichtbare Preis der "ab"-Preis (Offer); mehrere Preisbloecke -> AggregateOffer
  const schemaPrices = pkg.priceBlocks.length <= 1 ? [Math.min(...visiblePrices)] : [...new Set(visiblePrices)]
  const product: ProductInput = {
    name: pkg.title,
    description: pkg.subtitle,
    images: PACKAGE_SCHEMA_IMAGES[pkg.id] ?? [pkg.heroImg, ...pkg.gallery.map(g => g.src)],
    prices: schemaPrices,
    url: pkgUrl,
  }

  return (
    <main className={neu ? 'seite-klar' : undefined}>
      <SEO
        title={`${pkg.title} | ${lang === 'en' ? 'Yacht-Holiday' : 'Yacht-Urlaub'}`}
        description={pkg.subtitle}
        image={pkg.heroImg}
        product={product}
      />

      {/* Hero als Landingpage-Einstieg: Bild mit langsamem Zoom, Einstiegssatz, Preis, Buchung und Vertrauen */}
      <section className={`pl-hero${neu ? ' pv-hero' : ''}${istB && neu ? ` mit-crew crew-${pkg.id}` : ''}`}>
        <HeroImage
          src={istB && neu && HEADER_VIDEO[pkg.id] ? `${HEADER_VIDEO[pkg.id]}-720.webp` : pkg.heroWebp ?? pkg.heroImg}
          alt={pkg.title}
          width={1600}
          height={900}
          style={{ position: 'absolute', inset: 0 }}
          onError={e => { (e.target as HTMLImageElement).style.opacity = '0' }}
        />
        {HEADER_VIDEO[pkg.id] && <HeaderVideo basis={HEADER_VIDEO[pkg.id]} quer={istB && neu} oben={false} />}
        <div className="pl-hero-verlauf" />
        {HEADER_WORTE[pkg.id] && <PinselWorte worte={HEADER_WORTE[pkg.id][lang]} takt={2400} zeiten={HEADER_ZEITEN[pkg.id]?.slice(0, -1)} dauer={HEADER_ZEITEN[pkg.id]?.at(-1)} />}
        <div className="container pl-hero-inhalt">
          <div className="pl-tags">
            {pkg.tags.map(tag => <span key={tag}>{tag}</span>)}
            <span className="ort"><MapPinIcon size={12} style={{ verticalAlign: '-2px', marginRight: '4px' }} />{pkg.country}</span>
          </div>
          <h1 className="pl-titel"><PinselTitel text={pkg.title} /></h1>
          {landing && <p className="pl-claim">{landing.claim[lang]}</p>}
          {neu ? (
          <div className="pv-hero-zeile">
            <div>
              <p className="pv-hero-preis"><small>{s.from}</small> {preisText(abAnzeige, lang)} <small>{s.pp} · 7 {s.tage}{!direkt && (lang === 'en' ? ' · from 4 people' : ' · ab 4 Personen')}</small></p>
              {REALISTISCH[pkg.id] && (
                <p className="dz-realistisch"><strong>{s.realistisch(tsd(abZahl + REALISTISCH[pkg.id][0], lang))}</strong> <small>{s.basis} {s.verbrauch(tsd(abZahl + REALISTISCH[pkg.id][1], lang))}</small> · <a href="#kosten">{s.soRechnen}</a></p>
              )}
            </div>
            {buchen('btn btn-gold')}
          </div>
          ) : (
          <div className="pv-hero-zeile">
            <p className="pv-hero-preis"><small>{s.from}</small> {preisText(abAnzeige, lang)} <small>{s.pp} · 7 {s.tage}</small></p>
            <BookNowButton track={bookingTrack} bookingUrl={bookingUrl} fallbackTo={s.buchen} className="btn btn-gold" label={`▶ ${s.termine}`} />
            <a href="#route" className="pl-link">{s.routeAnsehen} ↓</a>
            <WaKurz titel={pkg.title} className="pl-link" />
          </div>
          )}
          <ul className="pl-vertrauen">
            {(neu ? s.vertrauenD : s.vertrauen).map((v: string) => <li key={v}>{v}</li>)}
          </ul>
        </div>
      </section>

      {/* Klebende Unternavigation: Seite als Landingpage gliedern, Buchung immer einen Klick entfernt */}
      {neu ? (
        <DirektSubnav ab={abAnzeige} cta={buchen('btn btn-gold pl-subnav-cta')} />
      ) : (
      <nav className="pl-subnav" aria-label={s.subnavLabel}>
        <div className="container pl-subnav-innen">
          <a href="#ueberblick">{s.nav.ueberblick}</a>
          <a href="#route">{s.nav.route}</a>
          <a href="#eindruecke">{s.nav.eindruecke}</a>
          <a href="#reiseverlauf">{s.nav.verlauf}</a>
          <a href="#preise">{s.nav.preise}</a>
          <a href="#fragen">{s.nav.fragen}</a>
          <span className="pl-subnav-preis">{s.from} {preisText(abAnzeige, lang)}</span>
          {buchen('btn btn-gold pl-subnav-cta')}
        </div>
      </nav>
      )}

      {/* Direktbuchung: eigene Reihenfolge laut Briefing PR 108 Nr. 24 */}
      {neu ? (
      <div className="container dz-seite" style={{ padding: '3rem 20px 4rem' }}>
        <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.8rem', color: '#777', marginBottom: '1.25rem' }}>
          <Link to={lang === 'en' ? '/en/sailing-holiday' : '/segelurlaub'} style={{ color: 'var(--blue)', fontWeight: 600 }}>{s.sailing}</Link>
          <span aria-hidden="true">›</span>
          <span>{pkg.title}</span>
        </nav>
        {eck && <FaktenZeile pkg={pkg} start={eck.start[lang]} hafen={eck.hafen[lang]} dauer={eck.dauer?.[lang]} />}
        {direkt && <NaechsteTermine pkg={pkg.id} ohneErsatz />}

        <section id="highlights" className="dz-abschnitt" aria-label={s.highTitel}>
          <h2 style={h2Style}><PinselTitel text={s.highTitel} /></h2>
          {landing && (
            <div className="pl-gruende">
              {landing.gruende.map((g, i) => (
                <div key={i} className="pl-grund">
                  <span className="pl-grund-nr" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{g.titel[lang]}</h3>
                  <p>{g.text[lang]}</p>
                </div>
              ))}
            </div>
          )}
          <div id="eindruecke" className="pl-band">
            <div className="pl-band-kopf"><h3 style={{ ...h2Style, color: '#fff' }}><PinselTitel text={s.bandTitel(pkg.country)} /></h3></div>
            <Bildband bilder={pkg.gallery} oeffnen={setLightbox} />
          </div>
        </section>

        <Einsteiger />
        <Belegung pkgDe={pkgDe} />

        <section id="yacht" className="dz-abschnitt" aria-label={s.yachtTitel}>
          <h2 style={h2Style}><PinselTitel text={s.yachtTitel} /></h2>
          {pkg.accommodations.map(acc => (
            <div key={acc.title} className="dz-yacht">
              <h3>{acc.title}</h3>
              {acc.paragraphs.map(p => <p key={p} style={{ ...pStyle, marginBottom: '0.75rem', maxWidth: '860px' }}>{p}</p>)}
              <div className="dz-yacht-fotos">
                {acc.fotos?.map((f, i) => (
                  <figure key={f.src} className="dz-foto">
                    <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
                    <figcaption>{i === 0 ? s.fotoAussen : s.fotoSalon}</figcaption>
                  </figure>
                ))}
              </div>
              <div className="dz-grundrisse">
                {acc.layouts.map(l => (
                  <figure key={l.src} className="dz-grundriss">
                    <img src={l.src} alt={l.caption} loading="lazy" decoding="async"
                      onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }} />
                    <figcaption>{l.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section id="route" className="dz-abschnitt" aria-label={s.routeTitel}>
          <h2 style={h2Style}><PinselTitel text={s.routeTitel} /></h2>
          <p className="dz-route">{pkg.route}</p>
          <Lotse pose="karte" className="lotse-linie" text={lang === 'en' ? 'That’s the plan. Your skipper decides each day with you, depending on the wind.' : 'Das ist der Plan. Den Tag selbst bespricht euer Skipper mit euch, je nach Wind.'} />
          {/* mehrere Karten (Griechenland): jede steht im Reiseverlauf bei ihrer Route */}
          {pkg.routeMaps.length === 1 && (
            <figure style={{ margin: '0 0 2rem' }}>
              <img src={pkg.routeMaps[0].src} alt={pkg.routeMaps[0].caption} loading="lazy"
                style={{ maxWidth: '760px', width: '100%', display: 'block', borderRadius: '4px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }} />
            </figure>
          )}
          <div id="reiseverlauf" style={{ maxWidth: '860px' }}>
            <h3 style={{ ...h2Style, fontSize: '1.2rem' }}>{s.verlaufTitel}</h3>
            <Reiseverlauf key={pkg.id} sections={pkg.detailSections} karten={pkg.routeMaps.length > 1 ? pkg.routeMaps : undefined} />
          </div>
        </section>

        <section id="preise" className="dz-abschnitt" aria-label={s.preiseTitel}>
          <h2 style={h2Style}><PinselTitel text={s.preiseTitel} /></h2>
          <Lotse pose="zeigen" className="lotse-linie" text={lang === 'en' ? 'Here’s what’s included, and what comes on top. So you know beforehand.' : 'Hier steht, was drin ist, und auch, was noch dazukommt. Damit ihr es vorher wisst.'} />
          <h3 className="dz-h3">{s.included}</h3>
          <ul className="dz-inkl">
            {pkg.included.map(item => <li key={item}>{item}</li>)}
          </ul>
          {pkg.priceBlocks.map((block, i) => (
            <PriceBlockSection key={i} direkt block={planyoAb !== null && block.base === pkg.price ? { ...block, base: abAnzeige } : block} bookingUrl={bookingUrl} track={bookingTrack} />
          ))}
          <Nebenkosten pkgDe={pkgDe} reinigung={ENDREINIGUNG[pkg.id]?.von ?? 0} proYacht={ENDREINIGUNG[pkg.id]?.art === 'yacht'} abgaben={ABGABEN[pkg.id]?.text[lang]} />
          <div id="kosten" style={{ scrollMarginTop: '140px' }}><KostenRechner key={pkg.id} pkgDe={pkgDe} ab={abAnzeige} direkt verbunden={direkt} /></div>
          <Storno pkgId={pkg.id} />
          <Vertrauen />
          {direkt ? <Buchungsstrecke key={pkg.id} pkg={pkg.id} titel={pkg.title} /> : (
            <div id="buchen" className="dz-buchen" data-track-visible="dates">
              <h3 className="dz-h3">{s.kalTitel}</h3>
              <p>{s.kalText}</p>
              {buchen('btn btn-gold')}
              <WaKurz titel={pkg.title} />
            </div>
          )}
        </section>

        <section id="ablauf" className="dz-abschnitt" aria-label={s.ablaufTitel}>
          <SoEinfach direkt={direkt} />
          <div style={{ maxWidth: '860px' }}>
            <h3 className="dz-h3">{pkg.arrival.heading}</h3>
            <ul className="dz-inkl">
              {pkg.arrival.paragraphs.map(p => <li key={p}>{p}</li>)}
            </ul>
            {pkg.einreise && (
              <>
                <h3 className="dz-h3">{s.einreise}</h3>
                <ul className="dz-inkl">
                  {pkg.einreise.map(p => <li key={p}>{p}</li>)}
                </ul>
              </>
            )}
            <UnterlagenHinweis />
          </div>
        </section>

        <section id="bewertungen" className="dz-abschnitt" aria-label={s.bewTitel}>
          {landing && <PackageBewertung pkgId={pkg.id} />}
          <div className="pv-bewertungen"><Bewertungen /></div>
        </section>

        <PackageFaq pkgDe={pkgDe} titel={pkg.title} />

        <Lotse pose="handy" className="lotse-vor-karte" text={lang === 'en' ? 'Still unsure? Just ask, a WhatsApp is enough.' : 'Noch unsicher? Frag einfach, eine WhatsApp genügt.'} />
        <div style={{ textAlign: 'center', background: 'var(--gray-light)', borderRadius: '6px', padding: '3rem 2rem' }}>
          <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.5rem', marginBottom: '0.75rem' }}><PinselTitel text={s.fragenTitel} /></h2>
          <p style={{ color: 'var(--gray)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>{s.fragenSub}</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {buchen('btn btn-gold', { fontSize: '0.9rem', padding: '14px 32px' })}
            <Link to={s.planer} className="btn btn-ghost" style={{ fontSize: '0.9rem', padding: '14px 32px' }}>{s.anfragen}</Link>
          </div>
          <WaKurz titel={pkg.title} className="pl-wa-unten" />
        </div>
      </div>
      ) : (
      <div className="container" style={{ padding: '4rem 20px' }}>
        <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.8rem', color: '#777', marginBottom: '1.5rem' }}>
          <Link to={lang === 'en' ? '/en/sailing-holiday' : '/segelurlaub'} style={{ color: 'var(--blue)', fontWeight: 600 }}>{s.sailing}</Link>
          <span aria-hidden="true">›</span>
          <span>{pkg.title}</span>
        </nav>
        {landing && (
          <section id="ueberblick" className="pl-gruende" aria-label={s.nav.ueberblick}>
            {landing.gruende.map((g, i) => (
              <div key={i} className="pl-grund">
                <span className="pl-grund-nr" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h2><PinselTitel text={g.titel[lang]} /></h2>
                <p>{g.text[lang]}</p>
              </div>
            ))}
          </section>
        )}
        {landing && <PackageBewertung pkgId={pkg.id} />}
        {direkt && eck && (
          <dl className="pv-fakten">
            <div><dt>{s.dauer}</dt><dd>{s.dauerW}</dd></div>
            <div><dt>{s.gruppe}</dt><dd>{eck.personen[lang]}</dd></div>
            <div><dt>{s.checkin}</dt><dd>{eck.start[lang]}</dd></div>
            <div><dt>{s.anz}</dt><dd>25 % · {s.anzW}</dd></div>
          </dl>
        )}
        {pkg.heroIntro && (
          <p style={{ ...pStyle, fontSize: '1.02rem', marginBottom: '2.5rem', maxWidth: '860px' }}>{pkg.heroIntro}</p>
        )}
        {direkt && <NaechsteTermine pkg={pkg.id} />}
        {direkt && <Vertrauen />}

        <div className={direkt ? 'pv-layout' : undefined}>
        <div className="pv-links">
        <div className={direkt ? 'pv-main' : 'pkg-main-grid'} style={direkt ? { marginBottom: '4rem' } : { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '4rem', marginBottom: '4rem' }}>

          {/* Left */}
          <div>
            <p style={{ color: '#555', fontSize: '1rem', lineHeight: 1.8, marginBottom: '2.5rem' }}>{pkg.subtitle}</p>

            {/* Inkludiert */}
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '1.1rem', color: 'var(--navy)', fontStyle: 'italic', marginBottom: '1rem' }}>{s.included}</h2>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {pkg.included.map(item => (
                  <li key={item} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', color: '#444', fontSize: '0.9rem', lineHeight: 1.5 }}>
                    <span aria-hidden="true" style={{ color: 'var(--blue)', marginTop: '2px', flexShrink: 0 }}>✔</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Reise-Facts */}
            <div style={{ marginBottom: '2.5rem' }}>
              <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '1.1rem', color: 'var(--navy)', fontStyle: 'italic', marginBottom: '1rem' }}>{s.facts}</h2>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {pkg.facts.map(fact => (
                  <li key={fact} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', color: '#444', fontSize: '0.9rem', lineHeight: 1.5 }}>
                    <span aria-hidden="true" style={{ color: 'var(--blue)', marginTop: '2px', flexShrink: 0 }}>✔</span>
                    {fact}
                  </li>
                ))}
              </ul>
            </div>

            <BookNowButton track={bookingTrack} bookingUrl={bookingUrl} fallbackTo={s.buchen} className="btn btn-primary" style={{ fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }} label={s.book} />
          </div>

          {/* Right: Price badge + Route (bei Direktbuchung: mitlaufende Buchungskarte) */}
          {direkt ? (
            <div className="pv-route">
              <div style={{ background: 'var(--gray-light)', borderRadius: '6px', padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {s.route}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#444', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{pkg.route}</p>
              </div>
            </div>
          ) : (
          <div>
            {(() => {
              const extra = sidebarExtras[pkg.id]
              if (extra) {
                return (
                  <div style={{ marginBottom: '1.5rem' }}>
                    {/* Bild mit überlappender Preis-Bubble (wie Original) */}
                    <div style={{ position: 'relative', paddingTop: '2.25rem', paddingLeft: '2.25rem' }}>
                      <img
                        src={extra.img}
                        alt={extra.alt}
                        loading="lazy"
                        style={{ width: '100%', borderRadius: '12px', display: 'block', boxShadow: '0 6px 24px rgba(7,27,47,0.18)' }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                      <div style={{
                        position: 'absolute', top: 0, left: 0,
                        width: '118px', height: '118px', borderRadius: '50%',
                        background: 'var(--blue)', color: '#fff',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 6px 20px rgba(2,132,199,0.4)', textAlign: 'center', lineHeight: 1.15,
                      }}>
                        <span style={{ fontSize: '0.72rem', opacity: 0.9 }}>{s.from}</span>
                        <span style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '1.55rem', fontWeight: 700 }}>{preisText(abAnzeige, lang)}</span>
                        <span style={{ fontSize: '0.7rem', opacity: 0.9 }}>{s.pp}</span>
                      </div>
                    </div>
                    {/* Partnerlogo */}
                    <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
                      <img
                        src={extra.logo}
                        alt={extra.logoAlt}
                        title={extra.logoAlt}
                        loading="lazy"
                        style={{ maxWidth: '70%', maxHeight: '120px', objectFit: 'contain' }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                    </div>
                  </div>
                )
              }
              return (
                <div style={{
                  background: 'var(--blue)', color: '#fff', borderRadius: '6px',
                  padding: '2rem', textAlign: 'center', marginBottom: '1.5rem',
                }}>
                  <p style={{ fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.3rem', opacity: 0.85 }}>{s.from}</p>
                  <p style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '3rem', fontWeight: 700, lineHeight: 1, marginBottom: '0.3rem' }}>
                    {preisText(abAnzeige, lang)}
                  </p>
                  <p style={{ fontSize: '0.85rem', opacity: 0.85 }}>{s.pp}{pkg.priceNote ? ` (${pkg.priceNote})` : ''}</p>
                </div>
              )
            })()}

            <div style={{ background: 'var(--gray-light)', borderRadius: '6px', padding: '1.5rem' }}>
              <h3 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {s.detail}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--gray)', fontWeight: 600, fontStyle: 'italic', marginBottom: '0.4rem' }}>{s.route}</p>
              <p style={{ fontSize: '0.85rem', color: '#444', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{pkg.route}</p>
            </div>
          </div>
          )}
        </div>

        {/* Routenkarten */}
        <div id="route" style={{ marginBottom: '4rem', scrollMarginTop: '140px' }}>
          <h2 style={h2Style}>{pkg.routeMaps.length > 1 ? s.maps : s.map}</h2>
          {pkg.routeMaps.length > 1 ? (
            <div style={{ maxWidth: '760px', margin: '0 auto' }}>
              <div style={{ position: 'relative' }}>
                <figure style={{ margin: 0, textAlign: 'center' }}>
                  <img
                    key={mapIdx}
                    src={pkg.routeMaps[mapIdx % pkg.routeMaps.length].src}
                    alt={pkg.routeMaps[mapIdx % pkg.routeMaps.length].caption}
                    loading="lazy"
                    style={{ width: '100%', borderRadius: '4px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                  <figcaption style={{ color: 'var(--gray)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                    {pkg.routeMaps[mapIdx % pkg.routeMaps.length].caption}
                  </figcaption>
                </figure>
                <button onClick={() => setMapIdx(i => (i - 1 + pkg.routeMaps.length) % pkg.routeMaps.length)} aria-label={lang === 'en' ? 'Previous map' : 'Vorherige Karte'}
                  style={{ position: 'absolute', left: '0.5rem', top: '45%', transform: 'translateY(-50%)', width: '40px', height: '40px', borderRadius: '50%', border: 'none', background: 'rgba(7,27,47,0.6)', color: '#fff', fontSize: '1.4rem', lineHeight: 1, cursor: 'pointer' }}>‹</button>
                <button onClick={() => setMapIdx(i => (i + 1) % pkg.routeMaps.length)} aria-label={lang === 'en' ? 'Next map' : 'Nächste Karte'}
                  style={{ position: 'absolute', right: '0.5rem', top: '45%', transform: 'translateY(-50%)', width: '40px', height: '40px', borderRadius: '50%', border: 'none', background: 'rgba(7,27,47,0.6)', color: '#fff', fontSize: '1.4rem', lineHeight: 1, cursor: 'pointer' }}>›</button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '1rem' }}>
                {pkg.routeMaps.map((_, i) => (
                  <button key={i} onClick={() => setMapIdx(i)} aria-label={`${lang === 'en' ? 'Map' : 'Karte'} ${i + 1}`}
                    style={{ width: (mapIdx % pkg.routeMaps.length) === i ? '24px' : '8px', height: '8px', borderRadius: '4px', border: 'none', cursor: 'pointer', padding: 0, background: (mapIdx % pkg.routeMaps.length) === i ? 'var(--blue)' : 'var(--gray-mid)', transition: 'all 0.25s' }} />
                ))}
              </div>
            </div>
          ) : (
            <figure style={{ textAlign: 'center', margin: 0 }}>
              <img
                src={pkg.routeMaps[0]?.src}
                alt={pkg.routeMaps[0]?.caption}
                loading="lazy"
                style={{ maxWidth: '760px', width: '100%', display: 'block', margin: '0 auto', borderRadius: '4px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}
                onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </figure>
          )}
        </div>

        </div>
        {direkt && <div className="pv-rechts"><BuchungsKarte pkg={pkg.id} ab={abAnzeige} /></div>}
        </div>

        {/* Eindrücke als Bildband – die Emotion läuft bis direkt vor die Buchung mit */}
        <section id="eindruecke" className="pl-band" aria-label={s.impressions}>
          <div className="pl-band-kopf">
            <p className="se-kicker">{s.impressions}</p>
            <h2 style={h2Style}><PinselTitel text={s.bandTitel(pkg.country)} /></h2>
          </div>
          <div className="pl-band-reihe">
            {pkg.gallery.map((img, i) => (
              <button key={img.src} type="button" className="pl-band-bild" onClick={() => setLightbox(i)}
                aria-label={`${lang === 'en' ? 'View image' : 'Bild ansehen'}: ${img.alt}`}>
                <img src={img.src} alt={img.alt} loading="lazy" decoding="async"
                  onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }} />
              </button>
            ))}
          </div>
        </section>

        <SoEinfach direkt={direkt} />

        {/* Buchung nach Route, Leistungen und Karte (erst überzeugen, dann buchen) */}
        {direkt && <Buchungsstrecke key={pkg.id} pkg={pkg.id} titel={pkg.title} />}

        <div className={direkt ? 'pv-layout' : undefined}>
        <div className="pv-links">
        {/* {s.detail} */}
        <div id="reiseverlauf" style={{ marginBottom: '4rem', maxWidth: '860px', scrollMarginTop: '140px' }}>
          <h2 style={h2Style}><PinselTitel text={s.verlaufTitel} /></h2>
          <Reiseverlauf key={pkg.id} sections={pkg.detailSections} />
          <div data-track-visible="dates">
            <BookNowButton track={bookingTrack} bookingUrl={bookingUrl} fallbackTo={s.buchen} className="btn btn-primary" style={{ fontSize: '0.85rem' }} label={s.dates} />
          </div>
        </div>

        {/* Unterkunft */}
        {pkg.accommodations.map(acc => (
          <div key={acc.title} style={{ marginBottom: '4rem' }}>
            <h2 style={h2Style}>{acc.title}</h2>
            <div style={{ maxWidth: '860px' }}>
              {acc.paragraphs.map(p => (
                <p key={p} style={{ ...pStyle, marginBottom: '1rem' }}>{p}</p>
              ))}
            </div>
            {acc.layouts.length > 0 && (
              <div className="pkg-layout-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(acc.layouts.length, 4)}, 1fr)`, gap: '1.25rem', margin: '1.5rem 0' }}>
                {acc.layouts.map(l => (
                  <figure key={l.src} style={{ background: '#fff', borderRadius: '6px', padding: '0.75rem', boxShadow: '0 2px 10px rgba(0,0,0,0.07)' }}>
                    <img src={l.src} alt={l.caption} loading="lazy" style={{ width: '100%', borderRadius: '3px' }}
                      onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }} />
                    <figcaption style={{ color: 'var(--gray)', fontSize: '0.75rem', marginTop: '0.5rem', lineHeight: 1.4 }}>{l.caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            {acc.link && (
              <Link to={acc.link.to} className="btn btn-ghost" style={{ fontSize: '0.8rem', marginTop: '0.5rem', display: 'inline-block' }}>
                {acc.link.label} →
              </Link>
            )}
          </div>
        ))}

        {/* Anreise */}
        <div style={{ marginBottom: '4rem', maxWidth: '860px' }}>
          <h2 style={h2Style}>{pkg.arrival.heading}</h2>
          {pkg.arrival.paragraphs.map(p => (
            <p key={p} style={{ ...pStyle, marginBottom: '0.65rem' }}>{p}</p>
          ))}
        </div>

        {/* Generelle Hinweise */}
        <div style={{ marginBottom: '4rem', maxWidth: '860px', background: 'var(--gray-light)', borderRadius: '6px', padding: '2rem' }}>
          <h2 style={{ ...h2Style, fontSize: '1.2rem' }}>{s.hints}</h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {pkg.hints.map(hint => (
              <li key={hint} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', color: '#444', fontSize: '0.87rem', lineHeight: 1.6 }}>
                <span aria-hidden="true" style={{ color: 'var(--blue)', marginTop: '2px', flexShrink: 0 }}>•</span>
                {hint}
              </li>
            ))}
            <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', color: '#444', fontSize: '0.87rem', lineHeight: 1.6 }}>
              <span aria-hidden="true" style={{ color: 'var(--blue)', marginTop: '2px', flexShrink: 0 }}>•</span>
              <span>
                {s.faqQ} <Link to={s.faq} style={{ color: 'var(--blue)', fontWeight: 600 }}>{s.faqL}</Link>
              </span>
            </li>
          </ul>
        </div>

        {/* Preise */}
        <div id="preise" style={{ scrollMarginTop: '140px' }} />
        {pkg.priceBlocks.map((block, i) => (
          <PriceBlockSection key={i} block={direkt && planyoAb !== null && block.base === pkg.price ? { ...block, base: abAnzeige } : block} bookingUrl={bookingUrl} track={bookingTrack} />
        ))}
        <KostenRechner key={pkg.id} pkgDe={pkgDe} ab={abAnzeige} />
        </div>
        {direkt && <div className="pv-rechts"><BuchungsKarte pkg={pkg.id} ab={abAnzeige} /></div>}
        </div>

        {direkt && <div className="pv-bewertungen"><Bewertungen /></div>}

        <PackageFaq pkgDe={pkgDe} titel={pkg.title} />

        {/* CTA */}
        <div style={{ textAlign: 'center', background: 'var(--gray-light)', borderRadius: '6px', padding: '3rem 2rem' }}>
          <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.5rem', marginBottom: '0.75rem' }}>
            {s.indiv}
          </h2>
          <p style={{ color: 'var(--gray)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            {s.indivSub}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={s.planer} className="btn btn-ghost" style={{ fontSize: '0.9rem', padding: '14px 32px' }}>
              {s.start}
            </Link>
            <BookNowButton track={bookingTrack} bookingUrl={bookingUrl} fallbackTo={s.buchen} className="btn btn-primary" style={{ fontSize: '0.9rem', padding: '14px 32px' }} label={s.dates} />
          </div>
          <WaKurz titel={pkg.title} className="pl-wa-unten" />
        </div>
      </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && (
          <m.div
            role="dialog" aria-modal="true" aria-label={s.impressions}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <button onClick={e => { e.stopPropagation(); setLightbox(i => (i! - 1 + pkg.gallery.length) % pkg.gallery.length) }}
              aria-label={lang === 'en' ? 'Previous image' : 'Vorheriges Bild'}
              style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: '2.5rem', cursor: 'pointer', padding: '8px 16px', borderRadius: '4px', zIndex: 1 }}>‹</button>
            <m.img
              key={lightbox}
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}
              src={pkg.gallery[lightbox].src} alt={pkg.gallery[lightbox].alt}
              onClick={e => e.stopPropagation()}
              style={{ maxWidth: '90vw', maxHeight: '82vh', objectFit: 'contain', borderRadius: '2px' }}
            />
            <button onClick={e => { e.stopPropagation(); setLightbox(i => (i! + 1) % pkg.gallery.length) }}
              aria-label={lang === 'en' ? 'Next image' : 'Nächstes Bild'}
              style={{ position: 'absolute', right: '1.5rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: '2.5rem', cursor: 'pointer', padding: '8px 16px', borderRadius: '4px', zIndex: 1 }}>›</button>
            <button onClick={() => setLightbox(null)}
              aria-label={lang === 'en' ? 'Close' : 'Schließen'}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: '#fff', fontSize: '2rem', cursor: 'pointer' }}>✕</button>
            <p style={{ position: 'absolute', bottom: '1.5rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', textAlign: 'center', width: '100%' }}>
              {pkg.gallery[lightbox].alt} &nbsp;·&nbsp; {lightbox + 1} / {pkg.gallery.length}
            </p>
          </m.div>
        )}
      </AnimatePresence>

      {direkt
        ? <BuchungsLeiste pkg={pkg.id} ab={abAnzeige} />
        : (
          <PreisLeiste>
            <p><small>{s.from}</small> {preisText(abAnzeige, lang)} <small>{s.pp}</small></p>
            <BookNowButton track={bookingTrack} bookingUrl={bookingUrl} fallbackTo={s.buchen} className="btn btn-gold" label={s.termine} />
          </PreisLeiste>
        )}

      <style>{`
        @media (max-width: 900px) {
          .pkg-main-grid { grid-template-columns: 1fr !important; gap: 2rem !important; }
          .pkg-addon-grid { grid-template-columns: 1fr 1fr !important; }
          .pkg-layout-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 600px) {
          .pkg-gallery-grid { grid-template-columns: 1fr 1fr !important; }
          .pkg-addon-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  )
}
