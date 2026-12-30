import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from '../router'
import SEO from '../components/SEO'
import HeroImage from '../components/HeroImage'
import Lightbox, { type LightboxState } from '../components/Lightbox'
import CabinRequestForm from '../components/CabinRequestForm'
import CabinWishForm from '../components/CabinWishForm'
import RichText from '../components/RichText'
import { WhatsAppIcon } from '../components/Icons'
import { useLang, isEnHost, linkHref, yachtModelPath, BASE_DE, BASE_EN } from '../i18n'
import { TRIP_OPTIONS, isOpen, offerDates, perPerson } from '../data/cabinOffers'
import { reviews } from '../data/reviews'
import { cabinPrice, closedText, seatsText, usdApprox } from '../lib/cabinTrip'
import { plainText } from '../lib/plainText'
import type { CabinTrip, TripImage } from '../data/cabinTrips/types'
import '../styles/cabin-trip.css'

/**
 * Toernseite fuer einen Kojen-/Kabinentoern (/kabinen/<slug>). Inhalte: src/data/cabinTrips/<slug>.ts, Preis/Termin/Belegung:
 * src/data/cabinOffers.ts. Ist der Termin vorbei oder ausgebucht (isOpen), bleibt die Seite erhalten: ohne Termin, Preis und Offer-Schema,
 * dafuer mit dem Kurzformular "Kein passender Termin?". Tagesroute, Ausstattung und Reiseinfos stehen immer im HTML; am Handy sind sie zugeklappt.
 */
const UI = {
  de: {
    home: 'Kabinen-Angebote', homeTo: '/kabinen', perBerth: 'pro Koje', instead: 'statt', skipper: 'Skipper inklusive', request: 'Koje anfragen', requestCabin: 'Kabine anfragen', forTwo: 'pro Person bei 2 Personen', cabin: 'Kabine', solo: 'auch für Alleinreisende', day: 'Tag', wish: 'Wunschtermin senden', wishH: 'Nächster Termin in Planung', wishSub: 'Sag uns, wann du mitsegeln möchtest. Wir melden uns, sobald ein passender Termin feststeht.',
    gallery: 'Bilder', video: 'Video', dayRoute: 'Tagesroute anzeigen', equipment: 'Ausstattung und Grundriss', included: 'Inklusive', notIncluded: 'Nicht inklusive',
    travel: 'Gut zu wissen: Klima, Einreise, Gepäck', reviews: 'Das sagen unsere Gäste',
    formH: 'Koje unverbindlich anfragen', formHCabin: 'Kabine unverbindlich anfragen', formSub: 'Name und E-Mail genügen. Wir antworten persönlich.', more: 'Mehr zum Thema', waQ: 'Lieber kurz schreiben?', wa: 'WhatsApp',
    lightbox: 'Bild vergrößert', zoom: 'Bild vergrößern', stars: '5 von 5 Sternen', flights: '',
  },
  en: {
    home: 'Cabin offers', homeTo: '/en/cabin-offers', perBerth: 'per berth', instead: 'was', skipper: 'Skipper included', request: 'Request a berth', requestCabin: 'Request a cabin', forTwo: 'per person for 2 people', cabin: 'Cabin', solo: 'also for solo travelers', day: 'Day', wish: 'Send my dates', wishH: 'Next date being planned', wishSub: 'Tell us when you would like to sail. We will get in touch as soon as there is a date that fits.',
    gallery: 'Photos', video: 'Video', dayRoute: 'Show the day-by-day route', equipment: 'Equipment and layout', included: 'Included', notIncluded: 'Not included',
    travel: 'Good to know: weather, entry, luggage', reviews: 'What our guests say',
    formH: 'Request your berth, no obligation', formHCabin: 'Request your cabin, no obligation', formSub: 'Your name and email are enough. We reply personally.', more: 'Read more', waQ: 'Prefer to send a quick message?', wa: 'WhatsApp',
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
  const open = isOpen(o)
  const cabin = o.unit === 'cabin'
  const base = isEnHost() ? BASE_EN : BASE_DE
  const [reise, setReise] = useState<string>(TRIP_OPTIONS[lang][trip.option])
  // Am Desktop sind die Bereiche offen, am Handy zugeklappt (die Seite war dort rund 10.500 px hoch)
  const [wide] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 900px)').matches)
  const [box, setBox] = useState<LightboxState | null>(null)
  const step = (d: number) => setBox(b => b && { ...b, index: (b.index + d + b.images.length) % b.images.length })

  const waHref = `${WA}?text=${encodeURIComponent(open ? t.waMsg : t.closed.waMsg)}`
  const faq = t.faq.filter(f => open || !f[2])
  const facts = open ? [...t.dateFacts, ...t.facts] : t.facts
  const dates = offerDates(o, lang)
  const guestReviews = (t.reviewNames ?? []).flatMap(n => reviews.filter(r => r.name === n))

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
      mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plainText(a) } })),
    },
  ]

  const zoomable = (list: TripImage[], i: number, sizes: string): ReactNode => {
    const g = list[i]
    const images = list.filter(x => !x.poster).map(x => ({ src: x.src, alt: x.alt }))
    return (
      <button type="button" className="ct-zoom" aria-label={`${u.zoom}: ${g.alt}`} onClick={() => setBox({ images, index: images.findIndex(x => x.src === g.src) })}>
        <img src={g.src} srcSet={g.small ? `${g.small} ${g.h > g.w ? 576 : 640}w, ${g.src} ${g.w}w` : undefined} sizes={sizes} width={g.w} height={g.h} alt={g.alt} loading="lazy" decoding="async" style={g.pos ? { objectPosition: g.pos } : undefined} />
      </button>
    )
  }
  const list = (items: string[], cls: string) => <ul className={cls}>{items.map(x => <li key={x}>{x}</li>)}</ul>

  return (
    <main className="ct">
      <SEO
        title={open ? t.seoTitle : t.closed.seoTitle}
        brandSuffix={false}
        description={open ? t.seoDesc : t.closed.seoDesc}
        image={trip.hero.og}
        schema={schema}
        product={open ? {
          name: t.productName, description: t.productDesc, images: trip.schemaImages,
          offers: [{ price: o.price, validFrom: o.validFrom, validUntil: o.from, availability: 'LimitedAvailability' }],
        } : undefined}
      />

      <header className="ct-hero">
        <div className="ct-bg"><HeroImage src={trip.hero.src} srcSmall={trip.hero.small} width={trip.hero.w} height={trip.hero.h} alt={t.heroAlt} objectPosition={trip.hero.pos ?? '50% 40%'} /></div>
        <div className="container ct-hero-in">
          <div className="ct-hero-txt">
            <nav aria-label="Breadcrumb" className="ct-crumb"><Link to={u.homeTo}>{u.home}</Link><span aria-hidden="true">›</span><span aria-current="page">{t.breadcrumb}</span></nav>
            <h1>{t.h1.replace(/(\d+) /, '$1\u00a0')}</h1>
          </div>
          <div className="ct-buy">
            {open ? (
              <>
                <p className="ct-price">
                  <b>{cabinPrice(perPerson(o), lang)}</b> <span>{cabin ? u.forTwo : u.perBerth}</span>
                  {!cabin && o.oldPrice && <small>{u.instead} <s>{cabinPrice(o.oldPrice, lang)}</s></small>}
                </p>
                {en && <p className="ct-usd">about {usdApprox(perPerson(o))}, {u.flights}</p>}
                {cabin && <p className="ct-usd">{u.cabin} <b>{cabinPrice(o.price, lang)}</b>{o.oldPrice && <> <s>{cabinPrice(o.oldPrice, lang)}</s></>}, {u.solo}</p>}
                <ul>
                  <li><b>{dates}</b> · {t.nights}</li>
                  <li><b>{seatsText(o, lang, false)}</b></li>
                  <li><b>{u.skipper}</b> · {t.yachtName}</li>
                </ul>
              </>
            ) : (
              <>
                <p className="ct-closed">{closedText(o, lang)}</p>
                <ul><li>{t.nights}</li><li>{u.skipper} · {t.yachtName}</li></ul>
              </>
            )}
            <div className="ct-cta">
              <a href="#anfrage" className="btn btn-primary">{!open ? u.wish : cabin ? u.requestCabin : u.request}</a>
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
              <img src={trip.skipperImg.src} alt={t.skipperName} width={trip.skipperImg.w} height={trip.skipperImg.h} loading="lazy" />
              <p><b>{t.skipperName}</b> {t.skipperText}</p>
            </div>
          </div>
          <dl className="ct-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.replace(/ (am|pm)\b/g, '\u00a0$1')}</dd></div>)}</dl>
        </div>
        <div className="container">
          <div className="ct-gal" aria-label={u.gallery}>
            {t.gallery.map((g, i) => g.poster
              ? <video key={g.src} src={g.src} poster={g.poster} aria-label={g.alt} muted loop playsInline controls preload="none" />
              : (
                <div key={g.src} className="ct-pic">
                  {zoomable(t.gallery, i, '(min-width: 900px) 290px, 50vw')}
                  {g.credit && <small>{g.credit.text}: <a href={g.credit.href} target="_blank" rel="noopener noreferrer nofollow">{g.credit.name}</a></small>}
                </div>
              ))}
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
          <img src={trip.map.src} alt={t.mapAlt} width={trip.map.w} height={trip.map.h} loading="lazy" className="ct-map" />
          <details open={wide} className="ct-det">
            <summary>{u.dayRoute}</summary>
            <ol className="ct-days">
              {t.days.map((d, i) => <li key={d.date}><span>{open ? d.date : `${u.day} ${i + 1}`}</span><div><h3>{d.place}</h3><p>{d.text}</p></div></li>)}
            </ol>
          </details>
        </div>
      </section>

      <section className="ct-sec">
        <div className="container">
          <h2>{t.yachtH}</h2>
          <p className="ct-w">{t.yachtText}</p>
          {t.yachtLink && <p className="ct-model"><Link to={yachtModelPath(t.yachtLink[0], lang)}>{t.yachtLink[1]}</Link></p>}
          <dl className="ct-specs">{t.yachtFacts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="ct-yacht">
            {t.yachtPhotos.map((g, i) => <figure key={g.src}>{zoomable(t.yachtPhotos, i, '(min-width: 900px) 390px, 50vw')}<figcaption>{g.caption}</figcaption></figure>)}
          </div>
          <details open={wide} className="ct-det">
            <summary>{u.equipment}</summary>
            <div className="ct-equip">
              {list(t.equipment, 'ct-dots')}
              <img src={trip.layout.src} alt={t.layoutAlt} width={trip.layout.w} height={trip.layout.h} loading="lazy" className={trip.layout.w > trip.layout.h ? 'wide' : undefined} />
            </div>
          </details>
        </div>
      </section>

      <section className="ct-sec ct-grey">
        <div className="container">
          <h2>{t.includedH}</h2>
          <div className={t.optional ? 'ct-cols' : 'ct-cols ct-two'}>
            <div><h3>{u.included}</h3>{list(t.included, 'ct-yes')}</div>
            <div><h3>{u.notIncluded}</h3>{list(t.notIncluded, 'ct-no')}</div>
            {t.optional && <div><h3>{t.optionalH}</h3>{list(t.optional, 'ct-dots')}</div>}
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

      {guestReviews.length > 0 && (
        <section className="ct-sec ct-grey" data-track-visible="reviews">
          <div className="container">
            <h2>{u.reviews}</h2>
            <p className="ct-note">{t.reviewsSub}</p>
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
      )}

      <section className="ct-sec">
        <div className="container ct-narrow">
          <h2>{t.faqH}</h2>
          <div className="ct-faq">{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p><RichText text={a} /></p></details>)}</div>
        </div>
      </section>

      <section className="ct-sec ct-grey" id="anfrage">
        <div className="container ct-narrow">
          {open ? (
            <>
              <h2>{cabin ? u.formHCabin : u.formH}</h2>
              <p className="ct-closing">{t.closing.map(x => <span key={x}>{x}</span>)}</p>
              <p className="ct-note">{u.formSub}</p>
              <div className="ct-form"><CabinRequestForm reise={reise} onReise={setReise} /></div>
            </>
          ) : (
            <>
              <h2>{u.wishH}</h2>
              <p>{u.wishSub}</p>
              <div className="ct-form"><CabinWishForm area={trip.area[lang]} /></div>
            </>
          )}
          <p className="ct-note ct-waline">{u.waQ} <a href={waHref} target="_blank" rel="noopener noreferrer">{u.wa}</a></p>
          <p className="ct-more"><b>{u.more}:</b> {trip.related[lang].map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</p>
        </div>
      </section>

      <Lightbox state={box} label={u.lightbox} onClose={() => setBox(null)} onPrev={() => step(-1)} onNext={() => step(1)} />
    </main>
  )
}
