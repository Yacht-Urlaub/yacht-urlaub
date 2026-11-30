import { useLang } from '../i18n'
import { motion } from 'framer-motion'
import { useRef } from 'react'
import { useInView } from 'framer-motion'
import { Link } from '../router'

type Offer = {
  img: string
  /** Beschreibender Alt-Text (Bild-SEO/Barrierefreiheit); ohne Angabe dient der Titel */
  alt?: string
  /** Bildabmessungen in Pixel (width/height-Attribute, vermeidet Layout-Sprung) */
  w: number
  h: number
  tag: string
  title: string
  text: string
  cta?: string
  href?: string
}

// Das Event "Sail into the Seasons – Vienna Edition"
// richtet sich nur an den deutschsprachigen Markt (Event in Wien) — deshalb
// nur in offersDe, kein Pendant in offersEn. Es fand am 14.11.2026 statt;
// die Karte verlinkt jetzt auf den Rueckblick /news/sail-into-the-seasons-2026.
// Reihenfolge: Porto Heli ganz links (in beiden Sprachen), danach die uebrigen
// Karten. Die Black-Friday-Karte (BlackFridayNewsCard, Aktion bis 27.11.2026) ist
// aus der Top-News entfernt; die Komponente bleibt fuer eine spaetere Aktion erhalten.
const offersEn: Offer[] = [
  {
    img: '/images/news/porto-heli-monemvasia.webp',
    alt: 'Aerial view of Monemvasia: the medieval walled town beneath its rock on the Peloponnese coast, with turquoise sea',
    w: 800, h: 500,
    tag: 'New 2027',
    title: 'SAILING FROM PORTO HELI: THE PELOPONNESE BY CATAMARAN',
    text: 'Friday-to-Friday weeks on brand-new Lagoon catamarans with skipper, from Nafplio to Monemvasia. Pick your week and see the price straight away.',
    cta: 'Dates & prices',
    href: '/en/cruises/porto-heli',
  },
  {
    img: '/images/news/charter-modelle-2027-card.webp',
    w: 800, h: 500,
    tag: 'New 2027',
    title: 'SAILING ON YOUR SCHEDULE: NEW START DAYS FOR 2027',
    text: 'Alongside the classic Saturday charter, now also Wednesday starts and extended 10-day cruises. More weekends at sea, less hustle in the marina.',
    cta: 'Learn more',
    href: '/en/news/charter-models-2027',
  },
]

const offersDe: Offer[] = [
  {
    img: '/images/news/porto-heli-monemvasia.webp',
    alt: 'Luftbild von Monemvasia: die mittelalterliche Festungsstadt unter ihrem Felsen an der Küste der Peloponnes, davor türkisfarbenes Meer',
    w: 800, h: 500,
    tag: 'Neu 2027',
    title: 'SEGELN AB PORTO HELI: DIE PELOPONNES MIT DEM KATAMARAN',
    text: 'Wochen von Freitag bis Freitag auf brandneuen Lagoon-Katamaranen mit Skipper, von Nafplio bis Monemvasia. Woche wählen und den Preis sofort sehen.',
    cta: 'Termine & Preise',
    href: '/toerns/porto-heli',
  },
  {
    img: '/images/events/sail-into-the-seasons-2026/rueckblick-titel-2.webp',
    w: 1620, h: 1080,
    tag: 'Rückblick',
    title: 'SAIL INTO THE SEASONS – VIENNA EDITION',
    text: 'Vielen Dank an alle, die am 14. November in Wien mit uns Segelfeeling erlebt haben! Hier gibt es die Fotos, die Highlights des Nachmittags und die Kojen-Angebote vom Sail-Off.',
    cta: 'Zum Rückblick',
    href: '/news/sail-into-the-seasons-2026',
  },
  {
    img: '/images/news/charter-modelle-2027-card.webp',
    w: 800, h: 500,
    tag: 'Neu 2027',
    title: 'SEGELN, WANN ES IHNEN PASST: NEUE STARTTAGE 2027',
    text: 'Neben dem klassischen Samstags-Charter jetzt auch Start am Mittwoch und verlängerte Törns mit 10 Tagen. Mehr Wochenende auf See, weniger Trubel in der Marina.',
    cta: 'Mehr erfahren',
    href: '/news/charter-modelle-2027',
  },
]

export default function News() {
  const lang = useLang()
  const offers = lang === 'en' ? offersEn : offersDe
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  return (
    <section id="news" className="section" style={{ background: '#fff' }}>
      <div className="container">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div>
            <p style={{ color: 'var(--blue)', fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600 }}>
              {lang === 'en' ? 'Latest' : 'Aktuelles'}
            </p>
            <h2 className="section-title">{lang === 'en' ? 'News & offers' : 'Top-News & Angebote'}</h2>
          </div>
        </motion.div>

        <div className="news-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(offers.length, 3)}, 1fr)`, gap: '2rem' }}>
          {offers.map((o, i) => {
            const external = !!o.href && o.href.startsWith('http')
            return (
            <motion.article
              key={o.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              style={{
                background: '#fff',
                borderRadius: '4px',
                overflow: 'hidden',
                boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
                border: '1px solid #eee',
                display: 'flex', flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden' }}>
                <img
                  src={o.img}
                  alt={o.alt ?? o.title}
                  width={o.w}
                  height={o.h}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.04)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  onError={e => { (e.target as HTMLImageElement).src = '/images/Front.jpg' }}
                />
                <span style={{
                  position: 'absolute', top: '1rem', left: '1rem',
                  background: 'var(--blue)', color: '#fff',
                  padding: '3px 10px', fontSize: '0.65rem', fontWeight: 600,
                  letterSpacing: '0.1em', textTransform: 'uppercase', borderRadius: '2px',
                }}>
                  {o.tag}
                </span>
              </div>
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '1.1rem', color: 'var(--navy)', marginBottom: '0.75rem', lineHeight: 1.3 }}>
                  {o.title}
                </h3>
                <p style={{ color: 'var(--gray)', fontSize: '0.85rem', lineHeight: 1.75, flex: 1, marginBottom: o.href ? '1.25rem' : 0 }}>{o.text}</p>
                {o.href && o.cta && (external ? (
                  <a href={o.href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)', fontSize: '0.82rem', fontWeight: 600 }}>{o.cta} →</a>
                ) : (
                  <Link to={o.href} style={{ color: 'var(--blue)', fontSize: '0.82rem', fontWeight: 600 }}>{o.cta} →</Link>
                ))}
              </div>
            </motion.article>
          )})}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .news-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 560px) {
          .news-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  )
}
