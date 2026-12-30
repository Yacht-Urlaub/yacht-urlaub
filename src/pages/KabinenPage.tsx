import { useState } from 'react'
import { m } from 'framer-motion'
import { Link } from '../router'
import SEO from '../components/SEO'
import HeroImage from '../components/HeroImage'
import { useLang } from '../i18n'
import { SparklesIcon } from '../components/Icons'
import CabinRequestForm from '../components/CabinRequestForm'
import KohChangOffer from '../components/KohChangOffer'
import PhuketOffer from '../components/PhuketOffer'
import CabinTripCard from '../components/CabinTripCard'
import { dubrovnikTrip } from '../data/cabinTrips/dubrovnik'
import BviOffer from '../components/BviOffer'
import { CABIN_OFFERS, TRIP_OPTIONS } from '../data/cabinOffers'
import type { ProductInput } from '../lib/productSchema'

// Angebote 1:1 von der Originalseite (yacht-urlaub.net/kabinenangebote)
// Aktuell keine gültigen Angebote — Karten bleiben im Code erhalten (Design/Struktur),
// werden aber ausgeblendet, bis wieder aktuelle Termine feststehen.
const SHOW_OFFERS = false

const angebote = [
  {
    id: 'kornaten-juni',
    title: 'Segelurlaub in die Kornaten',
    reiseOption: '06.06. - 13.06.2026 ab Zadar',
    abfahrt: 'Zadar',
    datum: '06.06. – 13.06.2026',
    preis: '€ 720,–',
    preisNote: 'pro Person, in der Doppelkabine (Einzelnutzung +50 %)',
    plaetze: '4 Plätze noch übrig!',
    plaetzeColor: '#16a34a',
    bord: false,
    desc: 'Erlebe eine unvergessliche Woche auf einer gemütlichen Einrumpf-Segelyacht! Perfekt für Meeresliebhaber.',
    img: '/images/packages/Kornaten/kornaten-bucht-card.webp',
  },
  {
    id: 'kornaten-august',
    title: 'Segelurlaub in die Kornaten',
    reiseOption: '22.08. - 29.08.2026 ab Zadar',
    abfahrt: 'Zadar',
    datum: '22.08. – 29.08.2026',
    preis: '€ 1.210,–',
    preisNote: 'pro Person, in der Doppelkabine (Einzelnutzung +50 %)',
    plaetze: 'Nur noch 2 Plätze übrig!',
    plaetzeColor: '#dc2626',
    bord: true,
    desc: 'Erlebe eine unvergessliche Woche auf einer gemütlichen Einrumpf-Segelyacht! Perfekt für Meeresliebhaber. Inklusive: Bord-Service (Frühstück, Mittagssnack).',
    img: '/images/packages/Kornaten/gallery/Mono Kornaten.webp',
  },
]


const kl = {
  de: { tag: 'Für Alleinreisende & kleine Gruppen', h1: 'Kabinen Angebote',
    sub: 'Buch dir eine einzelne Kabine auf einer Gemeinschaftsyacht — und teil dir die Yacht mit einer netten Crew.',
    current: 'Aktuelle Termine', avail: 'Verfügbare Kabinen-Angebote', dep: 'Abfahrt', book: 'JETZT BUCHEN →',
    formH: 'Koje oder Kabine anfragen', interest: 'Interesse an einem Kabinentörn?',
    interestSub: 'Frag uns einfach — wir finden das passende Angebot für dich.', start: 'Anfrage starten →',
    altHint: 'Falls die aktuellen Angebote nicht passen:',
    noOffersCta: 'Zu unseren Packages →', packagesHref: '/buchen' },
  en: { tag: 'For solo travellers & small groups', h1: 'Cabin offers',
    sub: 'Book a single cabin on a shared yacht — and share the yacht with a lovely crew.',
    current: 'Current dates', avail: 'Available cabin offers', dep: 'Departure', book: 'BOOK NOW →',
    formH: 'Request a berth or cabin', interest: 'Interested in a cabin cruise?',
    interestSub: 'Just ask us — we will find the right offer for you.', start: 'Get a quote →',
    altHint: "If the current offers don't suit you:",
    noOffersCta: 'Browse our packages →', packagesHref: '/en/book-now' },
}

const angeboteEn = [
  {
    id: 'kornaten-august',
    title: 'Sailing Holiday to the Kornati Islands',
    reiseOption: '22.08. - 29.08.2026 from Zadar',
    abfahrt: 'Zadar',
    datum: '22.08. – 29.08.2026',
    preis: '€ 1,210.–',
    preisNote: 'per person, in a double cabin (single use +50 %)',
    plaetze: 'Only 2 spots left!',
    plaetzeColor: '#dc2626',
    bord: true,
    desc: 'Experience an unforgettable week on a sporty monohull sailing yacht! Perfect for ocean lovers. Included: On-board service (breakfast, lunch snack).',
    img: '/images/packages/Kornaten/gallery/Mono Kornaten.webp',
  },
]

export default function KabinenPage() {
  const lang = useLang()
  const s = kl[lang]
  const list = lang === 'en' ? angeboteEn : angebote
  const [reise, setReise] = useState('')

  // Produkt-Snippet: EIN Product mit AggregateOffer aus den buchbaren Kabinen-Angeboten (Preise = CABIN_OFFERS, dieselbe
  // Quelle wie die sichtbare Anzeige). Ausgebuchte Angebote (Koh Chang) bekommen kein Offer.
  const cabinNames = {
    phuket: lang === 'en' ? 'Phuket: 11 nights island-hopping in Phang Nga Bay' : 'Phuket: 11 Nächte Inselhüpfen in der Phang-Nga-Bucht',
    bvi: lang === 'en' ? 'British Virgin Islands: 10 nights between Tortola, Jost Van Dyke, Anegada and Virgin Gorda' : 'British Virgin Islands: 10 Nächte zwischen Tortola, Jost Van Dyke, Anegada und Virgin Gorda',
    dubrovnik: lang === 'en' ? 'Dubrovnik: 7 nights between the Elaphiti Islands, Korčula and Mljet' : 'Dubrovnik: 7 Nächte zwischen Elaphiten, Korčula und Mljet',
  } as const
  const cabinProduct: ProductInput = {
    name: lang === 'en' ? 'Single cabin on a shared yacht: Phuket, British Virgin Islands, Dubrovnik' : 'Einzelne Kabine auf einer Gemeinschaftsyacht: Phuket, British Virgin Islands, Dubrovnik',
    description: lang === 'en'
      ? 'Book a single cabin or berth on a shared yacht: Phuket (Thailand), British Virgin Islands (Caribbean) and Dubrovnik (Croatia). Prices per cabin or berth, skipper and crew included.'
      : 'Einzelne Kabine bzw. Koje auf einer Gemeinschaftsyacht buchen: Phuket (Thailand), British Virgin Islands (Karibik) und Dubrovnik (Kroatien). Preise pro Kabine bzw. Koje, Skipper und Crew inklusive.',
    images: [
      '/images/kabinen/karibik-bvi/gallery/g-palmenstrand.webp',
      '/images/kabinen/phuket/gallery/g-longtail-pileh.webp',
      '/images/kabinen/dubrovnik/gallery/g-dubrovnik-lovrijenac.webp',
    ],
    availability: 'LimitedAvailability',
    offers: (['phuket', 'bvi', 'dubrovnik'] as const)
      .filter(id => !CABIN_OFFERS[id].soldOut)
      .map(id => ({ name: cabinNames[id], price: CABIN_OFFERS[id].price, validUntil: CABIN_OFFERS[id].from })),
  }

  return (
    <main style={{ paddingTop: '72px' }}>
      <SEO
        title={lang === 'en' ? "Cabin offers – book a single cabin | Yacht-Holiday" : "Kabinen-Angebote – Einzelne Kabine buchen"}
        description={lang === 'en'
          ? 'Book a single cabin on a shared yacht. Current cabin offers for the British Virgin Islands (Caribbean), Dubrovnik (Croatia) and Phuket (Thailand). Ideal for solo travellers and couples.'
          : 'Buch eine einzelne Kabine auf einer Gemeinschaftsyacht. Aktuelle Kabinen-Angebote für die British Virgin Islands (Karibik), Dubrovnik (Kroatien) und Phuket (Thailand). Ideal für Alleinreisende und Paare.'}
        image="/images/kabinen/kornaten-bucht-hd.jpg"
        product={cabinProduct}
      />

      {/* Hero */}
      <div style={{ position: 'relative', height: '380px', overflow: 'hidden' }}>
        <HeroImage src="/images/kabinen/kornaten-bucht-1600.webp" width={1600} height={899} objectPosition="50% 45%" alt={lang === 'en' ? 'Aerial view of a bay in the Kornati islands with four sailing yachts at anchor – cabin offers' : 'Luftaufnahme einer Bucht in den Kornaten mit vier ankernden Segelyachten – Kabinen-Angebote'}
          onError={e => { (e.target as HTMLImageElement).src = '/images/yachten/katamaran.jpg' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(7,27,47,0.88) 0%, rgba(7,27,47,0.4) 60%, transparent 100%)' }} />
        <div className="container" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <m.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ color: 'var(--blue-light)', fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600 }}>
            {s.tag}
          </m.p>
          <m.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(2rem, 5vw, 3.2rem)', color: '#fff', marginBottom: '1rem', fontWeight: 700 }}>
            {s.h1}
          </m.h1>
          <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            style={{ color: 'rgba(255,255,255,0.82)', fontSize: '1rem', maxWidth: '480px', lineHeight: 1.8 }}>
            {s.sub}
          </m.p>
        </div>
      </div>

      {/* Koh Chang Kabinen-Angebot (Dezember 2026) — AUSGEBUCHT: ausgegraut, nicht aufklappbar,
          nicht mehr im Anfrageformular (TRIP_OPTIONS) und nicht mehr im Produkt-Schema */}
      <section style={{ background: '#fff', padding: '3.5rem 0 0' }}>
        <div className="container">
          <KohChangOffer soldOut />
        </div>
      </section>

      {/* Phuket Kabinen-Angebot (Februar 2027) */}
      <section style={{ background: '#fff', padding: '0' }}>
        <div className="container">
          <PhuketOffer onRequest={() => setReise(TRIP_OPTIONS[lang].phuket)} />
        </div>
      </section>

      {/* British Virgin Islands Kojen-Angebot (Februar/März 2027) */}
      <section id="bvi" style={{ background: '#fff', padding: '0', scrollMarginTop: '96px' }}>
        <div className="container">
          <BviOffer onRequest={() => setReise(TRIP_OPTIONS[lang].bvi)} />
        </div>
      </section>

      {/* Dubrovnik (Juni 2027): Karte mit Link auf die eigene Toernseite. Der Anker #dubrovnik muss bleiben (Google Ads). */}
      <section id="dubrovnik" style={{ background: '#fff', padding: '0', scrollMarginTop: '96px' }}>
        <div className="container">
          <CabinTripCard trip={dubrovnikTrip} onRequest={() => setReise(TRIP_OPTIONS[lang].dubrovnik)} />
        </div>
      </section>

      {/* Angebote */}
      <section style={{ background: 'var(--gray-light)', padding: '4rem 0' }}>
        <div className="container">
          {SHOW_OFFERS && (
          <>
            <p style={{ color: 'var(--blue)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.5rem', textAlign: 'center' }}>
              {s.current}
            </p>
            <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)', color: 'var(--navy)', marginBottom: '3rem', textAlign: 'center', fontWeight: 700 }}>
              {s.avail}
            </h2>
          </>
          )}

          {!SHOW_OFFERS && (
            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              style={{ textAlign: 'center', color: 'var(--gray)', fontSize: '0.88rem' }}
            >
              {s.altHint}{' '}
              <Link to={s.packagesHref} style={{ color: 'var(--blue)', fontWeight: 600 }}>{s.noOffersCta}</Link>
            </m.p>
          )}

          {SHOW_OFFERS && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
            {list.map((a, i) => (
              <m.div
                key={a.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                style={{ background: '#fff', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}
              >
                <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
                  <img src={a.img} alt={a.title} loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { (e.target as HTMLImageElement).src = '/images/yachten/katamaran.jpg' }} />
                  <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--navy)', color: '#fff', padding: '6px 14px', borderRadius: '3px', fontSize: '0.75rem', fontWeight: 700 }}>
                    {a.datum}
                  </div>
                  {a.bord && (
                    <div style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'var(--gold)', color: 'var(--navy)', padding: '5px 12px', borderRadius: '3px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <SparklesIcon size={11} style={{ verticalAlign: '-1px', marginRight: '4px' }} />Mit Bord-Service
                    </div>
                  )}
                </div>

                <div style={{ padding: '1.75rem' }}>
                  <p style={{ color: 'var(--blue)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    {s.dep}: {a.abfahrt}
                  </p>
                  <h3 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: 'var(--navy)', fontSize: '1.2rem', marginBottom: '0.75rem', fontWeight: 700 }}>{a.title}</h3>
                  <p style={{ color: 'var(--gray)', fontSize: '0.88rem', lineHeight: 1.75, marginBottom: '1.25rem' }}>{a.desc}</p>

                  {/* Price + Availability */}
                  <div style={{ borderTop: '1px solid var(--gray-mid)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <p style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--navy)', lineHeight: 1.1 }}>{a.preis}</p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--gray)', marginTop: '4px' }}>{a.preisNote}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '0.78rem', fontWeight: 700, color: a.plaetzeColor, marginBottom: '0.5rem' }}>{a.plaetze}</p>
                      <a href="#buchungsformular" className="btn btn-primary" style={{ fontSize: '0.82rem', padding: '10px 20px' }}
                        onClick={() => setReise(a.reiseOption)}>
                        {s.book}
                      </a>
                    </div>
                  </div>
                </div>
              </m.div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* Anfrageformular (gemeinsam mit den Toernseiten, Standard: unverbindliche Anfrage) */}
      <section id="buchungsformular" style={{ background: '#fff', padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '720px' }}>
          <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(1.4rem, 2.5vw, 1.9rem)', color: 'var(--navy)', marginBottom: '2rem', fontWeight: 700 }}>
            {s.formH}
          </h2>

          <CabinRequestForm reise={reise} onReise={setReise} />
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--navy)', padding: '5rem 0', textAlign: 'center' }}>
        <div className="container">
          <m.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: '#fff', fontSize: 'clamp(1.4rem, 3vw, 2rem)', marginBottom: '1rem', fontWeight: 700 }}>
              {s.interest}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.65)', marginBottom: '2rem', fontSize: '0.95rem' }}>
              {s.interestSub}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="tel:+43199715820" className="btn btn-outline">+43 1 997 15 82</a>
              <a href="#buchungsformular" className="btn btn-primary">{s.start}</a>
            </div>
          </m.div>
        </div>
      </section>
    </main>
  )
}
