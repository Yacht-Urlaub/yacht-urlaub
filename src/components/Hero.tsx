import { useLang } from '../i18n'
import { m } from 'framer-motion'
import { Link } from '../router'
import { useRef, useEffect, useState } from 'react'
import { hadPrerender } from '../prerendered'

// Bereits sichtbarer Snapshot-Inhalt wird nicht erneut von opacity 0 eingeblendet.
const enter = <T extends object>(from: T): T | false => (hadPrerender ? false : from)

export default function Hero() {
  const lang = useLang()
  const videoRef = useRef<HTMLVideoElement>(null)
  // Kurzer Stimmungs-Loop statt des alten 12-MB-Films: Desktop 720p (~2,2 MB, 15 s),
  // Handy hochkant (~0,5 MB, 6,6 s) nur ohne Datensparmodus und nicht bei 2G/3G.
  // Geladen wird erst nach dem Seitenaufbau; bis dahin (und bei reduzierter Bewegung)
  // steht das Poster-Bild, das zugleich das LCP-Element ist.
  const [video, setVideo] = useState<string | null>(null)
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const langsam = conn?.saveData || /2g|3g/.test(conn?.effectiveType ?? '')
    // Beim Prerender (Snapshot) kein Video: die <source>-Tags sollen nicht im statischen HTML stehen
    if (reduce || langsam || window.__PRERENDER__) return
    const start = () => setVideo(wide ? '/video/startseite-720.mp4' : '/video/startseite-mobil.mp4')
    if (document.readyState === 'complete') { start(); return }
    window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])
  useEffect(() => {
    if (!video) return
    const v = videoRef.current
    if (!v) return
    v.muted = true
    v.load()
    v.play().catch(() => {})
  }, [video])
  const en = lang === 'en'
  const vertrauen = en
    ? ['★ 5.0 on Google', 'Trusted Shops 5.00', 'Skipper included', '10+ years of experience']
    : ['★ 5,0 bei Google', 'Trusted Shops 5,00', 'Skipper inklusive', 'Über 10 Jahre Erfahrung']
  return (
    <section id="home" style={{ position: 'relative', height: '100vh', minHeight: '600px', overflow: 'hidden' }}>
      {/* Hintergrund: Poster-Bild (LCP, frueh geladen) + Video darueber */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/hero/hero-kat-mobile-632.webp" />
        <img
          src="/video/startseite-poster.webp"
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </picture>
      <video
        ref={videoRef}
        muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      >
        {video && <source src={video} type="video/mp4" />}
      </video>

      {/* Overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, rgba(7,27,47,0.62) 0%, rgba(7,27,47,0.42) 45%, rgba(7,27,47,0.8) 100%)',
      }} />

      {/* Content */}
      <div className="container" style={{
        position: 'relative', height: '100%',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        textAlign: 'center', color: '#fff',
      }}>
        <m.p
          initial={enter({ opacity: 0, y: 20 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ fontSize: '0.8rem', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '1.2rem', opacity: 0.8 }}
        >
          {en ? 'Sailing holidays & yacht trips with skipper' : 'Segelurlaub & Yachtreisen mit Skipper'}
        </m.p>

        <m.h1
          initial={enter({ opacity: 0, y: 30 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(2.4rem, 6vw, 5rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: '1.25rem' }}
        >
          {en ? 'A holiday that stays with you for\u00a0life.' : 'Urlaub, der ein Leben lang\u00a0bleibt.'}
        </m.h1>

        <m.p
          initial={enter({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          style={{ fontSize: '0.95rem', maxWidth: '520px', lineHeight: 1.9, opacity: 0.85, marginBottom: '2.5rem' }}
        >
          {en
            ? <>Turquoise bays, time with the people you love and a skipper who takes care of everything. <Link to="/en/sailing-holiday" style={{ color: '#fff', textDecoration: 'underline' }}>Sailing holidays</Link> from Croatia to the Caribbean – no experience needed.</>
            : <>Türkisblaue Buchten, Zeit mit Ihren Liebsten und ein Skipper, der sich um alles kümmert. <Link to="/segelurlaub" style={{ color: '#fff', textDecoration: 'underline' }}>Segelurlaub</Link> von Kroatien bis Karibik – auch ganz ohne Vorkenntnisse.</>}
        </m.p>

        <m.div
          initial={enter({ opacity: 0, y: 20 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.0 }}
          style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}
        >
          <a href="#sehnsucht" className="btn btn-gold" style={{ fontSize: '0.82rem', padding: '14px 32px' }}>
            {en ? 'Find your trip ↓' : 'Ihren Törn finden ↓'}
          </a>
          <Link to={en ? '/en/cruises/dalmatia-croatia' : '/packages/dalmatien'} className="btn btn-outline" style={{ fontSize: '0.82rem', padding: '14px 32px' }}>
            {en ? 'See available dates' : 'Freie Termine ansehen'}
          </Link>
        </m.div>

        {/* Vertrauensleiste statt Scroll-Hinweis */}
        <m.ul
          className="hero-vertrauen"
          initial={enter({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
        >
          {vertrauen.map((v) => <li key={v}>{v}</li>)}
        </m.ul>
      </div>
    </section>
  )
}
