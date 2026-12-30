import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from '../router'
import SEO from '../components/SEO'
import HeroImage from '../components/HeroImage'
import Lightbox, { type LightboxState } from '../components/Lightbox'
import CabinRequestForm from '../components/CabinRequestForm'
import RichText from '../components/RichText'
import { WhatsAppIcon } from '../components/Icons'
import { useLang, isEnHost, linkHref, BASE_DE, BASE_EN } from '../i18n'
import { TRIP_OPTIONS, freeSeats, offerDates } from '../data/cabinOffers'
import { reviews } from '../data/reviews'
import { cabinPrice, seatsText, usdApprox } from '../lib/cabinTrip'
import { plainText } from '../lib/plainText'
import type { CabinTrip, TripImage } from '../data/cabinTrips/types'
import '../styles/cabin-trip.css'

/**
 * Toernseite fuer einen Kojen-/Kabinentoern (/kabinen/<slug>). Inhalte: src/data/cabinTrips/<slug>.ts, Preis/Termin/Belegung:
 * src/data/cabinOffers.ts. Tagesroute, Ausstattung und Reiseinfos stehen immer im HTML; am Handy sind sie zugeklappt.
 */
const UI = {
  de: {
    home: 'Kabinen-Angebote', homeTo: '/kabinen', perBerth: 'pro Koje', instead: 'statt', skipper: 'Skipper inklusive', request: 'Koje anfragen',
    gallery: 'Bilder', video: 'Video', dayRoute: 'Tagesroute anzeigen', equipment: 'Ausstattung und Grundriss', included: 'Inklusive', notIncluded: 'Nicht inklusive',
    travel: 'Gut zu wissen: Klima, Einreise, Gepäck', reviews: 'Das sagen unsere Gäste', reviewsSub: 'Echte Google-Rezensionen zu Törns in Kroatien, im Original-Wortlaut.',
    formH: 'Koje unverbindlich anfragen', formSub: 'Name und E-Mail genügen. Wir antworten persönlich.', more: 'Mehr zum Thema', waQ: 'Lieber kurz schreiben?', wa: 'WhatsApp',
    lightbox: 'Bild vergrößert', zoom: 'Bild vergrößern', stars: '5 von 5 Sternen', flights: '',
  },
  en: {
    home: 'Cabin offers', homeTo: '/en/cabin-offers', perBerth: 'per berth', instead: 'was', skipper: 'Skipper included', request: 'Request a berth',
    gallery: 'Photos', video: 'Video', dayRoute: 'Show the day-by-day route', equipment: 'Equipment and layout', included: 'Included', notIncluded: 'Not included',
    travel: 'Good to know: weather, entry, luggage', reviews: 'What our guests say', reviewsSub: 'Real Google reviews of trips in Croatia, translated from the German originals.',
    formH: 'Request your berth, no obligation', formSub: 'Your name and email are enough. We reply personally.', more: 'Read more', waQ: 'Prefer to send a quick message?', wa: 'WhatsApp',
    lightbox: 'Enlarged image', zoom: 'Enlarge image', stars: '5 out of 5 stars', flights: 'flights not included',
  },
}
const WA = 'https://wa.me/436602652481'

export default function CabinTripPage({ trip }: { trip: CabinTrip }) {
  const lang = useLang()
  const en = lang === 'en'
  const t = trip.texts[lang]
  const u = UI[lang]
  const o = trip.offer
  const free = freeSeats(o)
  const base = isEnHost() ? BASE_EN : BASE_DE
  const [reise, setReise] = useState<string>(TRIP_OPTIONS[lang][trip.option])
  // Am Desktop sind die Bereiche offen, am Handy zugeklappt (die Seite war dort rund 10.500 px hoch)
  const [wide] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 900px)').matches)
  const [box, setBox] = useState<LightboxState | null>(null)
  const step = (d: number) => setBox(b => b && { ...b, index: (b.index + d + b.images.length) % b.images.length })

  const price = cabinPrice(o.price, lang)
  const waHref = `${WA}?text=${encodeURIComponent(t.waMsg)}`
  const dates = offerDates(o, lang)
  const guestReviews = t.reviewNames.flatMap(n => reviews.filter(r => r.name === n))

  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: u.home, item: `${base}${linkHref(u.homeTo)}` },
        { '@type': 'ListItem', position: 2, name: t.breadcrumb, item: `${base}${linkHref(trip.path[lang])}` },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plainText(a) } })),
    },
  ]

  const zoomable = (list: TripImage[], i: number, sizes: string): ReactNode => {
    const g = list[i]
    const images = list.filter(x => !x.poster).map(x => ({ src: x.src, alt: x.alt }))
    return (
      <button type="button" className="ct-zoom" aria-label={`${u.zoom}: ${g.alt}`} onClick={() => setBox({ images, index: images.findIndex(x => x.src === g.src) })}>
        <img src={g.src} srcSet={g.small ? `${g.small} ${g.h > g.w ? 576 : 640}w, ${g.src} ${g.w}w` : undefined} sizes={sizes} width={g.w} height={g.h} alt={g.alt} loading="lazy" decoding="async" />
      </button>
    )
  }
  const list = (items: string[], cls: string) => <ul className={cls}>{items.map(x => <li key={x}>{x}</li>)}</ul>

  return (
    <main className="ct">
      <SEO
        title={t.seoTitle}
        brandSuffix={false}
        description={t.seoDesc}
        image={trip.hero.og}
        schema={schema}
        product={{
          name: t.productName, description: t.productDesc, images: trip.schemaImages,
          offers: [{ price: o.price, validFrom: o.validFrom, validUntil: o.from, availability: free > 0 ? 'LimitedAvailability' : 'SoldOut' }],
        }}
      />

      <header className="ct-hero">
        <div className="ct-bg"><HeroImage src={trip.hero.src} srcSmall={trip.hero.small} width={trip.hero.w} height={trip.hero.h} alt={t.heroAlt} objectPosition="50% 40%" /></div>
        <div className="container ct-hero-in">
          <div className="ct-hero-txt">
            <nav aria-label="Breadcrumb" className="ct-crumb"><Link to={u.homeTo}>{u.home}</Link><span aria-hidden="true">›</span><span aria-current="page">{t.breadcrumb}</span></nav>
            <h1>{t.h1.replace(/(\d+) /, '$1\u00a0')}</h1>
          </div>
          <div className="ct-buy">
            <p className="ct-price">
              <b>{price}</b> <span>{u.perBerth}</span>
              {o.oldPrice && <small>{u.instead} <s>{cabinPrice(o.oldPrice, lang)}</s></small>}
            </p>
            {en && <p className="ct-usd">about {usdApprox(o.price)}, {u.flights}</p>}
            <ul>
              <li><b>{dates}</b> · {t.nights}</li>
              <li><b>{seatsText(o, lang)}</b></li>
              <li><b>{u.skipper}</b> · {t.yachtName}</li>
            </ul>
            <div className="ct-cta">
              <a href="#anfrage" className="btn btn-primary">{u.request}</a>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn ct-wa"><WhatsAppIcon size={18} />{u.wa}</a>
            </div>
          </div>
        </div>
      </header>

      <section className="ct-sec">
        <div className="container ct-intro">
          <div>
            <p className="ct-short"><RichText text={t.short} /></p>
            <h2>{t.introH}</h2>
            <p>{t.intro}</p>
            <div className="ct-skipper">
              <img src={trip.skipperImg} alt={t.skipperName} width={133} height={185} loading="lazy" />
              <p><b>{t.skipperName}</b> {t.skipperText}</p>
            </div>
          </div>
          <dl className="ct-facts">{t.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <div className="container">
          <div className="ct-gal" aria-label={u.gallery}>
            {t.gallery.map((g, i) => g.poster
              ? <video key={g.src} src={g.src} poster={g.poster} aria-label={g.alt} muted loop playsInline controls preload="none" />
              : <div key={g.src}>{zoomable(t.gallery, i, '(min-width: 900px) 290px, 50vw')}</div>)}
          </div>
        </div>
      </section>

      <section className="ct-sec ct-grey">
        <div className="container ct-route">
          <div>
            <h2>{t.routeH}</h2>
            <p>{t.routeText}</p>
            <p className="ct-note">{t.routeNote}</p>
          </div>
          <img src={trip.map} alt={t.mapAlt} width={1000} height={561} loading="lazy" className="ct-map" />
          <details open={wide} className="ct-det">
            <summary>{u.dayRoute}</summary>
            <ol className="ct-days">
              {t.days.map(d => <li key={d.date}><span>{d.date}</span><div><h3>{d.place}</h3><p>{d.text}</p></div></li>)}
            </ol>
          </details>
        </div>
      </section>

      <section className="ct-sec">
        <div className="container">
          <h2>{t.yachtH}</h2>
          <p className="ct-w">{t.yachtText}</p>
          <dl className="ct-specs">{t.yachtFacts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="ct-yacht">
            {t.yachtPhotos.map((g, i) => <figure key={g.src}>{zoomable(t.yachtPhotos, i, '(min-width: 900px) 390px, 50vw')}<figcaption>{g.caption}</figcaption></figure>)}
          </div>
          <details open={wide} className="ct-det">
            <summary>{u.equipment}</summary>
            <div className="ct-equip">
              {list(t.equipment, 'ct-dots')}
              <img src={trip.layout} alt={t.layoutAlt} width={418} height={800} loading="lazy" />
            </div>
          </details>
        </div>
      </section>

      <section className="ct-sec ct-grey">
        <div className="container">
          <h2>{t.includedH}</h2>
          <div className="ct-cols">
            <div><h3>{u.included}</h3>{list(t.included, 'ct-yes')}</div>
            <div><h3>{u.notIncluded}</h3>{list(t.notIncluded, 'ct-no')}</div>
            <div><h3>{t.optionalH}</h3>{list(t.optional, 'ct-dots')}</div>
          </div>
        </div>
      </section>

      <section className="ct-sec">
        <div className="container">
          <h2>{t.arrivalH}</h2>
          <p className="ct-w ct-hint">{t.bookFlight}</p>
          <div className="ct-cols">{t.arrival.map(([h, p]) => <div key={h}><h3>{h}</h3><p>{p}</p></div>)}</div>
          <details open={wide} className="ct-det">
            <summary>{u.travel}</summary>
            <dl className="ct-know">{t.goodToKnow.map(([h, p]) => <div key={h}><dt>{h}</dt><dd>{p}</dd></div>)}</dl>
          </details>
        </div>
      </section>

      <section className="ct-sec ct-grey" data-track-visible="reviews">
        <div className="container">
          <h2>{u.reviews}</h2>
          <p className="ct-note">{u.reviewsSub}</p>
          <div className="ct-rev" tabIndex={0} role="group" aria-label={u.reviews}>
            {guestReviews.map(r => (
              <figure key={r.name}>
                <span className="ct-stars" role="img" aria-label={u.stars}>★★★★★</span>
                <blockquote>{en ? r.textEn : r.text}</blockquote>
                <figcaption>{en ? r.nameEn ?? r.name : r.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="ct-sec">
        <div className="container ct-narrow">
          <h2>{t.faqH}</h2>
          <div className="ct-faq">{t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p><RichText text={a} /></p></details>)}</div>
        </div>
      </section>

      <section className="ct-sec ct-grey" id="anfrage">
        <div className="container ct-narrow">
          <h2>{u.formH}</h2>
          <p className="ct-closing">{t.closing.map(x => <span key={x}>{x}</span>)}</p>
          <p className="ct-note">{u.formSub}</p>
          <div className="ct-form"><CabinRequestForm reise={reise} onReise={setReise} /></div>
          <p className="ct-note ct-waline">{u.waQ} <a href={waHref} target="_blank" rel="noopener noreferrer">{u.wa}</a></p>
          <p className="ct-more"><b>{u.more}:</b> {trip.related[lang].map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</p>
        </div>
      </section>

      <Lightbox state={box} label={u.lightbox} onClose={() => setBox(null)} onPrev={() => step(-1)} onNext={() => step(1)} />
    </main>
  )
}
