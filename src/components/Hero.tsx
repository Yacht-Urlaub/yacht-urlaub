import { useLang } from '../i18n'
import { motion } from 'framer-motion'
import { Link } from '../router'
import { useRef, useEffect, useState } from 'react'
import { hadPrerender } from '../prerendered'

// Bereits sichtbarer Snapshot-Inhalt wird nicht erneut von opacity 0 eingeblendet.
const enter = <T extends object>(from: T): T | false => (hadPrerender ? false : from)

export default function Hero() {
  const lang = useLang()
  const videoRef = useRef<HTMLVideoElement>(null)
  // Das Hintergrundvideo (~3 MB) nur auf breiten Bildschirmen, ohne
  // Datensparmodus/reduzierte Bewegung und erst nach dem Laden der Seite —
  // sonst konkurriert es auf Mobilgeraeten mit allem anderen um die
  // Bandbreite. Bis dahin (und dauerhaft auf Mobil) steht das Poster-Bild.
  const [videoOn, setVideoOn] = useState(false)
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (!wide || reduce || saveData) return
    const start = () => setVideoOn(true)
    if (document.readyState === 'complete') { start(); return }
    window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])
  useEffect(() => {
    if (!videoOn) return
    const v = videoRef.current
    if (!v) return
    v.muted = true
    v.load()
    v.play().catch(() => {})
  }, [videoOn])
  return (
    <section id="home" style={{ position: 'relative', height: '100vh', minHeight: '600px', overflow: 'hidden' }}>
      {/* Hintergrund: Poster-Bild (LCP, frueh geladen) + Video darueber */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/hero/hero-poster-mobile.webp" />
        <img
          src="/images/hero/hero-poster-1600.webp"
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
        {videoOn && <source src="/header-opt.mp4" type="video/mp4" />}
        {videoOn && <source src="/header.webm" type="video/webm" />}
      </video>

      {/* Overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, rgba(7,27,47,0.65) 0%, rgba(7,27,47,0.25) 45%, rgba(7,27,47,0.78) 100%)',
      }} />

      {/* Content */}
      <div className="container" style={{
        position: 'relative', height: '100%',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        textAlign: 'center', color: '#fff',
      }}>
        <motion.p
          initial={enter({ opacity: 0, y: 20 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ fontSize: '0.8rem', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '1.2rem', opacity: 0.8 }}
        >
          {lang === 'en' ? 'Yacht-Holiday' : 'Yacht-Urlaub'}
        </motion.p>

        <motion.h1
          initial={enter({ opacity: 0, y: 30 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(2.4rem, 6vw, 5rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: '0.5rem' }}
        >
          {lang === 'en' ? 'Sailing holidays & yacht trips with\u00a0skipper' : 'Segelurlaub & Yachtreisen mit\u00a0Skipper'}
        </motion.h1>

        <motion.p
          initial={enter({ opacity: 0, y: 20 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6 }}
          style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(1.1rem, 3vw, 1.8rem)', fontStyle: 'italic', marginBottom: '2.5rem', opacity: 0.9 }}
        >
          A Taste of Paradise
        </motion.p>

        <motion.p
          initial={enter({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          style={{ fontSize: '0.95rem', maxWidth: '520px', lineHeight: 1.9, opacity: 0.85, marginBottom: '2.5rem' }}
        >
          {lang === 'en'
            ? <>For more than 10 years: high-quality <Link to="/en/sailing-holiday" style={{ color: '#fff', textDecoration: 'underline' }}>sailing holidays</Link> with skipper — from Croatia to the Caribbean, for beginners to luxury.</>
            : <>Seit über 10 Jahren <Link to="/segelurlaub" style={{ color: '#fff', textDecoration: 'underline' }}>Segelurlaub</Link> und Yachtreisen mit Qualität — von Kroatien bis Karibik, für Einsteiger bis Luxury.</>}
        </motion.p>

        <motion.div
          initial={enter({ opacity: 0, y: 20 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.0 }}
          style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}
        >
          <Link to={lang === 'en' ? '/en/holiday-planner' : '/urlaubsplaner'} className="btn btn-gold" style={{ fontSize: '0.82rem', padding: '14px 32px' }}>
            {lang === 'en' ? 'Plan your holiday →' : 'Urlaub planen →'}
          </Link>
          <a href="#toerns" className="btn btn-outline" style={{ fontSize: '0.82rem', padding: '14px 32px' }}>
            {lang === 'en' ? 'Our trips' : 'Törns entdecken'}
          </a>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={enter({ opacity: 0 })}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{ position: 'absolute', bottom: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', opacity: 0.6 }}
        >
          <span style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase' }}>{lang === 'en' ? 'Discover' : 'Entdecken'}</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.5)' }}
          />
        </motion.div>
      </div>
    </section>
  )
}
