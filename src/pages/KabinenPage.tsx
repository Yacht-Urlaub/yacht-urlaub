import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Link } from '../router'
import SEO from '../components/SEO'
import HeroImage from '../components/HeroImage'
import RichText from '../components/RichText'
import CabinRequestForm from '../components/CabinRequestForm'
import CabinWishForm from '../components/CabinWishForm'
import PhuketOffer from '../components/PhuketOffer'
import BviOffer from '../components/BviOffer'
import CabinTripCard from '../components/CabinTripCard'
import { useLang } from '../i18n'
import { dubrovnikTrip } from '../data/cabinTrips/dubrovnik'
import { OVERVIEW } from '../data/cabinTrips/overview'
import { CABIN_OFFERS, TRIP_OPTIONS, bookableOffers, isPast, offerDates, perPerson, soldOutOffers } from '../data/cabinOffers'
import { cabinPrice, seatsText, usdApprox } from '../lib/cabinTrip'
import { plainText } from '../lib/plainText'
import '../styles/cabin-trip.css'

/**
 * Uebersicht Mitsegeln/Kabinencharter (/kabinen, EN /cabin-offers). Tabelle, Meta-Description (Reviere), Schema und Karten
 * entstehen aus cabinOffers.ts: begonnene Toerns fallen automatisch heraus, ausgebuchte stehen klein unter der Tabelle.
 * Die Anker #dubrovnik (Google Ads), #bvi und #phuket muessen bleiben.
 */
export default function KabinenPage() {
  const lang = useLang()
  const en = lang === 'en'
  const s = OVERVIEW[lang]
  const { hash } = useLocation()
  const [reise, setReise] = useState('')
  const offers = bookableOffers()
  const soldOut = soldOutOffers()

  // Reviere in der Description: nur mit buchbarem Toern, Reihenfolge Kroatien, Karibik, Thailand
  const regions = (['dubrovnik', 'bvi', 'phuket'] as const).filter(id => offers.some(o => o.id === id)).map(id => s.trips[id].region)
  const regionText = regions.length > 1 ? `${regions.slice(0, -1).join(', ')} ${en ? 'and' : 'und'} ${regions[regions.length - 1]}` : regions[0] ?? ''

  const faqSchema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plainText(a) } })),
  }

  return (
    <main style={{ paddingTop: '72px' }}>
      <SEO
        title={s.seoTitle}
        brandSuffix={false}
        description={s.seoDesc(regionText)}
        image="/images/kabinen/kornaten-bucht-hd.jpg"
        schema={faqSchema}
        product={offers.length ? {
          name: s.productName, description: s.productDesc,
          images: ['/images/kabinen/karibik-bvi/gallery/g-palmenstrand.webp', '/images/kabinen/phuket/gallery/g-longtail-pileh.webp', '/images/kabinen/dubrovnik/gallery/g-dubrovnik-lovrijenac.webp'],
          availability: 'LimitedAvailability',
          offers: offers.map(o => ({ name: `${s.trips[o.id].name}, ${offerDates(o, lang)}`, price: o.price, validFrom: o.validFrom, validUntil: o.from })),
        } : undefined}
      />

      <header className="ov-hero">
        <div className="ct-bg">
          <HeroImage src="/images/kabinen/kornaten-bucht-1600.webp" width={1600} height={899} objectPosition="50% 45%"
            alt={en ? 'Aerial view of a bay in the Kornati islands with four sailing yachts at anchor' : 'Luftaufnahme einer Bucht in den Kornaten mit vier ankernden Segelyachten'} />
        </div>
        <div className="container"><p>{s.tag}</p><h1>{s.h1}</h1></div>
      </header>

      <section className="ct ct-sec" id="toerns" style={{ scrollMarginTop: '72px' }}>
        <div className="container">
          <p className="ct-short ov-short"><RichText text={s.short} /></p>
          <h2>{s.tripsH}</h2>
          {offers.length === 0 && <p>{s.none}</p>}
          {offers.length > 0 && (
            <table className="ct-table">
              <thead><tr>{s.cols.map(c => <th key={c} scope="col">{c}</th>)}<th scope="col">Details</th></tr></thead>
              <tbody>
                {offers.map(o => {
                  const row = s.trips[o.id]
                  return (
                    <tr key={o.id}>
                      <th scope="row">{row.name}</th>
                      <td data-label={s.cols[1]}><span>{offerDates(o, lang)}</span></td>
                      <td data-label={s.cols[2]}><span>{row.yacht}</span></td>
                      <td data-label={s.cols[3]}><span><b>{cabinPrice(perPerson(o), lang)}</b>{en && <small>about {usdApprox(perPerson(o))}</small>}{o.unit === 'cabin' && <small>{s.cabinNote(cabinPrice(o.price, lang))}</small>}</span></td>
                      <td data-label={s.cols[4]}><span>{seatsText(o, lang)}</span></td>
                      <td>{row.link && <Link to={row.link} className="ct-nowrap">{s.more}</Link>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          {en && offers.length > 0 && <p className="ct-soldout">Flights are not included. Prices in US dollars are approximate, the euro price applies.</p>}
          {soldOut.map(o => <p key={o.id} className="ct-soldout">{s.soldOut}: {s.trips[o.id].name}, {offerDates(o, lang)}</p>)}
        </div>
      </section>

      {/* key: beim Klick auf "Zum Törn" (#phuket, #bvi) wird die Karte aufgeklappt neu aufgebaut */}
      <section id="phuket" style={{ scrollMarginTop: '96px' }}>
        {!isPast(CABIN_OFFERS.phuket) && <div className="container"><PhuketOffer key={String(hash === '#phuket')} onRequest={() => setReise(TRIP_OPTIONS[lang].phuket)} /></div>}
      </section>
      <section id="bvi" style={{ scrollMarginTop: '96px' }}>
        {!isPast(CABIN_OFFERS.bvi) && <div className="container"><BviOffer key={String(hash === '#bvi')} onRequest={() => setReise(TRIP_OPTIONS[lang].bvi)} /></div>}
      </section>
      {/* Der Anker #dubrovnik muss bleiben (Google Ads) */}
      <section id="dubrovnik" style={{ scrollMarginTop: '96px' }}>
        <div className="container"><CabinTripCard trip={dubrovnikTrip} onRequest={() => setReise(TRIP_OPTIONS[lang].dubrovnik)} /></div>
      </section>

      <section className="ct ct-sec ct-grey">
        <div className="container">
          <h2>{s.kindH}</h2>
          <p>{s.kindIntro}</p>
          <table className="ct-table">
            <thead><tr><th scope="col">{en ? 'Option' : 'Variante'}</th>{s.kindCols.map(c => <th key={c} scope="col">{c}</th>)}<th scope="col">{en ? 'Next step' : 'Weiter'}</th></tr></thead>
            <tbody>
              {s.kinds.map(k => (
                <tr key={k.name}>
                  <th scope="row">{k.name}</th>
                  {k.cells.map((c, i) => <td key={c} data-label={s.kindCols[i]}><span>{c}</span></td>)}
                  <td><Link to={k.link[1]} className="ct-nowrap">{k.link[0]}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ct ct-sec">
        <div className="container">
          <h2>{s.stepsH}</h2>
          <ol className="ct-steps">{s.steps.map(([h, p]) => <li key={h}><h3>{h}</h3><p>{p}</p></li>)}</ol>
        </div>
      </section>

      <section id="buchungsformular" className="ct ct-sec ct-grey" style={{ scrollMarginTop: '72px' }}>
        <div className="container ct-narrow">
          <h2>{s.formH}</h2>
          <p className="ct-note">{s.formSub}</p>
          <div className="ct-form"><CabinRequestForm reise={reise} onReise={setReise} /></div>
        </div>
      </section>

      <section className="ct ct-sec">
        <div className="container ct-narrow">
          <h2>{s.faqH}</h2>
          <div className="ct-faq">{s.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p><RichText text={a} /></p></details>)}</div>
        </div>
      </section>

      <section id="wunschtermin" className="ct ct-sec ct-grey" style={{ scrollMarginTop: '72px' }}>
        <div className="container ct-narrow">
          <h2>{s.wishH}</h2>
          <p>{s.wishSub}</p>
          <div className="ct-form"><CabinWishForm /></div>
        </div>
      </section>
    </main>
  )
}
