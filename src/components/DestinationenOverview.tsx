import { m } from 'framer-motion'
import { useNavigate } from '../navigate'
import { destinations } from './DestinationDetail'
import { destinationsEn } from '../data/destinationenEn'
import { Link } from '../router'
import { useLang, enDestSlugs } from '../i18n'

const enDestPath: Record<string, string> = Object.fromEntries(Object.entries(enDestSlugs).map(([slug, id]) => [id, slug]))

// Einheitliches Raster: alle 9 Destinationen, beste Bilder.
// Eigene, auf die Kartengroesse (max. ~280px Desktop / ~340px mobil, siehe
// .dest-card) verkleinerte WebP-Thumbnails statt der Originaldateien — die
// werden an anderer Stelle (Headerbilder, Packages-Karten) in voller
// Aufloesung weiterverwendet und bleiben deshalb unveraendert.
const grid = [
  { id: 'kroatien', img: '/images/Destinationsbilder/grid/kroatien.webp' },
  { id: 'griechenland', img: '/images/Destinationsbilder/grid/griechenland.webp' },
  { id: 'tuerkei', img: '/images/Destinationsbilder/grid/tuerkei.webp' },
  { id: 'balearen', img: '/images/Destinationsbilder/grid/balearen.webp' },
  { id: 'kanaren', img: '/images/Destinationsbilder/grid/kanaren.webp' },
  { id: 'karibik-bvi', img: '/images/Destinationsbilder/grid/karibik-bvi.webp' },
  { id: 'karibik-windward-islands', img: '/images/Destinationsbilder/grid/karibik-windward-islands.webp' },
  { id: 'thailand', img: '/images/Destinationsbilder/grid/thailand.webp' },
  { id: 'seychellen', img: '/images/Destinationsbilder/grid/seychellen.webp' },
]

export default function DestinationenOverview({ standalone = false }: { standalone?: boolean }) {
  const navigate = useNavigate()
  const lang = useLang()
  // Auf der eigenen Seite (/destinationen, /destinations) ist dies die H1
  const Heading = standalone ? 'h1' : 'h2'
  const list = lang === 'en' ? destinationsEn : destinations
  const destHref = (id: string) => lang === 'en' ? `/en/destinations/${enDestPath[id] ?? id}` : `/destinationen/${id}`

  return (
    <section id="destinationen" style={{ background: 'var(--navy)', padding: standalone ? '80px 0' : '80px 0' }}>
      <div className="container">
        <m.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          style={{ marginBottom: '3rem', textAlign: 'center' }}
        >
          <p style={{ color: 'var(--blue-light)', fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600 }}>
            {lang === 'en' ? 'Our sailing areas' : 'Unsere Segelgebiete'}
          </p>
          <Heading style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: '#fff', marginBottom: '1rem' }}>
            {lang === 'en' ? 'Destinations' : 'Destinationen'}
          </Heading>
          <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '560px', margin: '0 auto', fontSize: '0.92rem', lineHeight: 1.8 }}>
            {lang === 'en' ? 'From the Croatian coast to the paradise of the Seychelles — click a destination for all details.' : 'Von der kroatischen Küste bis zu den paradiesischen Seychellen — klick auf ein Reiseziel für alle Details.'}
          </p>
        </m.div>

        {/* Einheitliches Raster */}
        <div className="dest-grid">
          {grid.map((item, i) => {
            const d = list.find(x => x.id === item.id)
            if (!d) return null
            return (
              <m.button
                key={item.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                onClick={() => navigate(destHref(item.id))}
                className="dest-card"
                aria-label={`Destination ${d.name}`}
              >
                <img
                  src={item.img} alt={d.name} loading="lazy"
                  onError={e => { (e.target as HTMLImageElement).src = '/images/Front.jpg' }}
                />
                <span className="dest-card-shade" aria-hidden />
                <span className="dest-card-season">{d.country} {d.bestTime}</span>
                <span className="dest-card-bottom">
                  <span className="dest-card-name">{d.name}</span>
                  <span className="dest-card-cta">{lang === 'en' ? 'Learn more' : 'Mehr erfahren'} <span className="dest-card-arrow">→</span></span>
                </span>
              </m.button>
            )
          })}
        </div>

        {/* Neu 2027: eigene Seite mit Buchungsstrecke (PortoHeliPage) */}
        <Link to={lang === 'en' ? '/en/cruises/porto-heli' : '/toerns/porto-heli'} className="dest-promo">
          <span className="dest-promo-badge">{lang === 'en' ? 'New for 2027' : 'Neu für 2027'}</span>
          <span className="dest-promo-text">
            <strong>{lang === 'en' ? 'Sailing from Porto Heli' : 'Segeln ab Porto Heli'}</strong>
            {lang === 'en'
              ? ' – Peloponnese by catamaran, Friday to Friday, with skipper. Pick your week and see the price straight away.'
              : ' – Peloponnes per Katamaran, Freitag bis Freitag, mit Skipper. Woche wählen und Preis sofort sehen.'}
          </span>
          <span className="dest-promo-cta">{lang === 'en' ? 'Dates & prices' : 'Termine & Preise'} →</span>
        </Link>
      </div>

      <style>{`
        .dest-promo {
          display: flex; align-items: center; gap: 1rem 1.25rem; flex-wrap: wrap;
          margin-top: 18px; padding: 16px 22px; border-radius: 12px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
          color: #fff; text-decoration: none; transition: background 0.25s ease, border-color 0.25s ease;
        }
        .dest-promo:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.3); }
        .dest-promo-badge {
          background: var(--gold); color: var(--navy); font-size: 0.7rem; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase; padding: 4px 10px; border-radius: 3px;
        }
        .dest-promo-text { flex: 1 1 320px; font-size: 0.92rem; line-height: 1.6; color: rgba(255,255,255,0.8); }
        .dest-promo-text strong { color: #fff; }
        .dest-promo-cta { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--blue-light); white-space: nowrap; }
        .dest-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }
        .dest-card {
          position: relative;
          display: block;
          aspect-ratio: 4 / 3;
          border: none;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          padding: 0;
          background: rgba(255,255,255,0.04);
          box-shadow: 0 6px 24px rgba(0,0,0,0.25);
          outline-offset: 3px;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
        }
        .dest-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 40px rgba(0,0,0,0.4);
        }
        .dest-card img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .dest-card:hover img { transform: scale(1.07); }
        .dest-card-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(10,24,38,0.92) 0%, rgba(10,24,38,0.25) 45%, rgba(10,24,38,0.08) 70%, transparent 100%);
          transition: background 0.3s ease;
        }
        .dest-card:hover .dest-card-shade {
          background: linear-gradient(to top, rgba(10,24,38,0.95) 0%, rgba(10,24,38,0.4) 55%, rgba(10,24,38,0.12) 80%, transparent 100%);
        }
        .dest-card-season {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(10,24,38,0.55);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.14);
          color: rgba(255,255,255,0.9);
          font-family: 'DM Sans', 'DM Sans Fallback', sans-serif;
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 5px 11px;
          border-radius: 20px;
          white-space: nowrap;
        }
        .dest-card-bottom {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          padding: 1.1rem 1.2rem;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          text-align: left;
        }
        .dest-card-name {
          color: #fff;
          font-family: 'DM Sans', 'DM Sans Fallback', sans-serif;
          font-size: 1.18rem;
          font-weight: 700;
          line-height: 1.25;
          text-shadow: 0 2px 12px rgba(0,0,0,0.4);
        }
        .dest-card-cta {
          color: var(--blue-light, #7fc4ff);
          font-family: 'DM Sans', 'DM Sans Fallback', sans-serif;
          font-size: 0.75rem;
          font-weight: 600;
          opacity: 0;
          transform: translateY(6px);
          transition: opacity 0.25s ease, transform 0.3s ease;
        }
        .dest-card:hover .dest-card-cta { opacity: 1; transform: translateY(0); }
        .dest-card-arrow { display: inline-block; transition: transform 0.25s ease; }
        .dest-card:hover .dest-card-arrow { transform: translateX(4px); }

        @media (max-width: 1000px) {
          .dest-grid { grid-template-columns: repeat(2, 1fr); }
          .dest-card { aspect-ratio: 4 / 3; }
          .dest-card-cta { opacity: 1; transform: none; }
        }
        @media (max-width: 520px) {
          .dest-grid { grid-template-columns: 1fr; gap: 12px; }
          .dest-card { aspect-ratio: 16 / 10; }
        }
      `}</style>
    </section>
  )
}
