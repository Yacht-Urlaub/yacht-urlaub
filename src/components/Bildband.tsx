import { useRef, useState } from 'react'
import { useLang } from '../i18n'

// Bildband auf der Package-Seite mit Direktbuchung: einheitliche Bildgröße, Pfeile und Zähler, Klick öffnet groß.
export default function Bildband({ bilder, oeffnen }: { bilder: { src: string; alt: string }[]; oeffnen: (i: number) => void }) {
  const en = useLang() === 'en'
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(0)
  const breite = () => (ref.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1
  const messen = () => {
    const el = ref.current
    if (!el) return
    const ende = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    setPos(ende ? bilder.length - 1 : Math.min(bilder.length - 1, Math.round(el.scrollLeft / (breite() + 14))))
  }
  const weiter = (r: 1 | -1) => ref.current?.scrollBy({ left: r * (breite() + 14), behavior: 'smooth' })
  return (
    <div className="bb">
      <div className="pl-band-reihe" ref={ref} onScroll={messen}>
        {bilder.map((b, i) => (
          <button key={b.src} type="button" className="pl-band-bild" onClick={() => oeffnen(i)}
            aria-label={`${en ? 'View image' : 'Bild ansehen'}: ${b.alt}`}>
            <img src={b.src} alt={b.alt} loading="lazy" decoding="async"
              onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }} />
            <span className="bb-text">{b.alt}</span>
          </button>
        ))}
      </div>
      <div className="bb-steuer">
        <button type="button" onClick={() => weiter(-1)} disabled={pos === 0} aria-label={en ? 'Previous images' : 'Vorherige Bilder'}>‹</button>
        <span aria-hidden="true">{pos + 1} / {bilder.length}</span>
        <button type="button" onClick={() => weiter(1)} disabled={pos === bilder.length - 1} aria-label={en ? 'More images' : 'Weitere Bilder'}>›</button>
      </div>
    </div>
  )
}
