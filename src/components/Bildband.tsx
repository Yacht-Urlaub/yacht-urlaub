import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { istB } from '../lib/seite'

// Bildband auf der Package-Seite mit Direktbuchung: einheitliche Bildgröße, Pfeile und Zähler, Klick öffnet groß.
// Seite B (Treffen mit Manuel, 29.12.2026): Die Bilder laufen alle 10 Sekunden weiter und ein kleines Segelboot fährt auf der Linie mit.
// Nach dem letzten Bild geht es von vorn los (Loop, Entscheidung Sebastian Bauer), das Boot wendet und fährt zurück; wer selbst blättert oder auf Pause drückt, übernimmt das Steuer.
const TAKT = 10000

export default function Bildband({ bilder, oeffnen }: { bilder: { src: string; alt: string }[]; oeffnen: (i: number) => void }) {
  const en = useLang() === 'en'
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(0)
  const strecke = useRef<HTMLDivElement>(null)
  const [auto, setAuto] = useState(() => istB && typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [sichtbar, setSichtbar] = useState(false)
  const breite = () => (ref.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1
  const zuletzt = useRef(0)
  const messen = () => {
    const el = ref.current
    if (!el) return
    if (Math.abs(el.scrollLeft - zuletzt.current) > 2) strecke.current?.classList.toggle('zurueck', el.scrollLeft < zuletzt.current)
    if (el.scrollLeft < 4) strecke.current?.classList.remove('zurueck')
    zuletzt.current = el.scrollLeft
    strecke.current?.style.setProperty('--fahrt', String(Math.min(1, el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth))))
    const ende = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    setPos(ende ? bilder.length - 1 : Math.min(bilder.length - 1, Math.round(el.scrollLeft / (breite() + 14))))
  }
  const weiter = (r: 1 | -1) => ref.current?.scrollBy({ left: r * (breite() + 14), behavior: 'smooth' })
  const amEnde = pos === bilder.length - 1
  useEffect(() => {
    if (!istB || !ref.current) return
    const io = new IntersectionObserver(([e]) => setSichtbar(e.isIntersecting), { threshold: 0.4 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || !sichtbar) return
    const uhr = setTimeout(() => (amEnde ? ref.current?.scrollTo({ left: 0, behavior: 'smooth' }) : weiter(1)), TAKT)
    return () => clearTimeout(uhr)
  }, [auto, sichtbar, amEnde, pos]) // eslint-disable-line react-hooks/exhaustive-deps
  const selbst = () => setAuto(false)
  return (
    <div className="bb">
      <div className="pl-band-reihe" ref={ref} onScroll={messen} onPointerDown={selbst} onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) selbst() }}>
        {bilder.map((b, i) => (
          <button key={b.src} type="button" className="pl-band-bild" onClick={() => oeffnen(i)}
            aria-label={`${en ? 'View image' : 'Bild ansehen'}: ${b.alt}`}>
            <img src={b.src} alt={b.alt} loading="lazy" decoding="async"
              onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }} />
            <span className="bb-text">{b.alt}</span>
          </button>
        ))}
      </div>
      {istB && (
        <div className="bb-strecke" ref={strecke} aria-hidden="true">
          <svg className="bb-boot" viewBox="0 0 48 46" width="48" height="46">
            <g>
            <path d="M23 3v29H7C15 24 20 14 23 3Z" fill="#fff" />
            <path d="M26 9c6 6 10 14 12 23H26V9Z" fill="var(--gold)" />
            <path d="M4 35h40c-3 5-7 8-12 8H14c-5 0-8-3-10-8Z" fill="#fff" />
            </g>
          </svg>
        </div>
      )}
      <div className="bb-steuer">
        <button type="button" onClick={() => { selbst(); weiter(-1) }} disabled={pos === 0} aria-label={en ? 'Previous images' : 'Vorherige Bilder'}>‹</button>
        <span aria-hidden="true">{pos + 1} / {bilder.length}</span>
        <button type="button" onClick={() => { selbst(); weiter(1) }} disabled={pos === bilder.length - 1} aria-label={en ? 'More images' : 'Weitere Bilder'}>›</button>
        {istB && (
          <button type="button" className="bb-auto" onClick={() => setAuto(!auto)} aria-label={auto ? (en ? 'Pause slideshow' : 'Bilder anhalten') : (en ? 'Play slideshow' : 'Bilder weiterlaufen lassen')}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">{auto ? <path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor" /> : <path d="M4 2l10 6-10 6z" fill="currentColor" />}</svg>
          </button>
        )}
      </div>
    </div>
  )
}
