import { Link } from '../router'
import { useLang } from '../i18n'
import { freeSeats, isPast, offerDates } from '../data/cabinOffers'
import type { CabinTrip } from '../data/cabinTrips/types'
import { cabinPrice, seatsText, usdApprox } from '../lib/cabinTrip'
import '../styles/cabin-trip.css'

/** Karte eines Toerns auf /kabinen: Kurzdaten, Anfrage-Button (Formular auf derselben Seite) und Link auf die Toernseite */
export default function CabinTripCard({ trip, onRequest }: { trip: CabinTrip; onRequest: () => void }) {
  const lang = useLang()
  const en = lang === 'en'
  const t = trip.texts[lang]
  const o = trip.offer
  // Termin vorbei: Karte (und damit der Anker aus den Anzeigen) bleibt, aber ohne alten Termin und Preis
  const past = isPast(o)
  return (
    <article className="ctc">
      <Link to={trip.path[lang]} className="ctc-img"><img src={trip.cardImg} alt={t.heroAlt} width={800} height={533} loading="lazy" /></Link>
      <div className="ctc-txt">
        <span className="ctc-tag">{t.tag}</span>
        <h3><Link to={trip.path[lang]}>{t.cardTitle}</Link></h3>
        <ul className="ctc-chips">{!past && <li>{offerDates(o, lang)}</li>}<li>{t.nights}</li><li>{t.yachtName}</li><li>{t.cabins}</li><li>{en ? 'Skipper included' : 'Skipper inklusive'}</li></ul>
        <p className="ctc-seats"><strong>{past ? (en ? 'Next date being planned' : 'Nächster Termin in Planung') : seatsText(o, lang)}</strong></p>
      </div>
      <div className="ctc-buy">
        {!past && <>
          {o.oldPrice && <s>{cabinPrice(o.oldPrice, lang)}</s>}
          <b>{cabinPrice(o.price, lang)}</b>
          <small>{en ? `per person (about ${usdApprox(o.price)})` : 'pro Person'}</small>
        </>}
        {!past && freeSeats(o) > 0 && <a href="#buchungsformular" onClick={onRequest} className="btn btn-primary">{en ? 'Request a berth' : 'Koje anfragen'}</a>}
        <Link to={trip.path[lang]} className="btn btn-ghost">{en ? 'See the full trip' : 'Alle Details zum Törn'}</Link>
      </div>
    </article>
  )
}
