import { Link } from '../router'
import { useLang } from '../i18n'
import { isOpen, offerDates, perPerson } from '../data/cabinOffers'
import type { CabinTrip } from '../data/cabinTrips/types'
import { cabinPrice, closedText, seatsText, usdApprox } from '../lib/cabinTrip'
import '../styles/cabin-trip.css'

/**
 * Karte eines Toerns auf /kabinen: Kurzdaten, Anfrage-Button (Formular auf derselben Seite) und Link auf die Toernseite.
 * Termin vorbei oder ausgebucht: die Karte (und damit der Anker aus Anzeigen und Links) bleibt, ohne alten Termin und Preis.
 */
export default function CabinTripCard({ trip, onRequest }: { trip: CabinTrip; onRequest: () => void }) {
  const lang = useLang()
  const en = lang === 'en'
  const t = trip.texts[lang]
  const o = trip.offer
  const open = isOpen(o)
  const cabin = o.unit === 'cabin'
  const usd = en ? ` (about ${usdApprox(perPerson(o))})` : ''
  return (
    <article className="ctc">
      <Link to={trip.path[lang]} className="ctc-img"><img src={trip.cardImg} alt={t.heroAlt} width={800} height={533} loading="lazy" /></Link>
      <div className="ctc-txt">
        <span className="ctc-tag">{t.tag}</span>
        <h3><Link to={trip.path[lang]}>{t.cardTitle}</Link></h3>
        <ul className="ctc-chips">{open && <li>{offerDates(o, lang)}</li>}<li>{t.nights}</li><li>{t.yachtName}</li><li>{t.cabins}</li><li>{en ? 'Skipper included' : 'Skipper inklusive'}</li></ul>
        {(!open || !cabin) && <p className="ctc-seats"><strong>{open ? seatsText(o, lang) : closedText(o, lang)}</strong></p>}
      </div>
      <div className="ctc-buy">
        {open && <>
          {!cabin && o.oldPrice && <s>{cabinPrice(o.oldPrice, lang)}</s>}
          <b>{cabinPrice(perPerson(o), lang)}</b>
          <small>{cabin ? (en ? 'per person for 2 people' : 'pro Person bei 2 Personen') : (en ? 'per person' : 'pro Person')}{usd}</small>
          {cabin && <small className="ctc-cabin">{en ? `Cabin ${cabinPrice(o.price, lang)}, also for solo travelers` : `Kabine ${cabinPrice(o.price, lang)}, auch für Alleinreisende`}</small>}
          <a href="#buchungsformular" onClick={onRequest} className="btn btn-primary">{cabin ? (en ? 'Request a cabin' : 'Kabine anfragen') : (en ? 'Request a berth' : 'Koje anfragen')}</a>
        </>}
        <Link to={trip.path[lang]} className="btn btn-ghost">{en ? 'See the full trip' : 'Alle Details zum Törn'}</Link>
      </div>
    </article>
  )
}
