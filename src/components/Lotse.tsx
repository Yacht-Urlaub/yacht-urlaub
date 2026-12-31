import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { istB } from '../lib/seite'

// Skipper-Figur (gezeichneter Manuel aus „Tales of a Skipper“, Produktion Sebastian Bauer), führt seit 29.12.2026 durch die Seite.
// Nur auf Seite B (src/lib/seite.ts). Fotos von Yachten, Route und Packages bleiben auch dort echt. Die Figur steht nur dort, wo Gäste unsicher werden (Auswahl, Route,
// Kosten, Ablauf, Fragen), höchstens einmal pro Abschnitt, mit einem kurzen Satz und nur belegten Aussagen.
// Bilder: /images/lotse/<pose>-polo.webp (freigestellt, 640 px hoch, unten gerade abgeschnitten: steht immer auf einer Linie oder Karte). Neue Pose = neuer Dateiname.
export type Pose = 'winken' | 'denken' | 'zeigen' | 'daumen' | 'handy' | 'fernglas' | 'karte'

// Breite je Pose bei 640 px Bildhöhe
const BREITE: Record<Pose, number> = { winken: 457, denken: 303, zeigen: 497, daumen: 432, handy: 323, fernglas: 380, karte: 492 }

export default function Lotse({ pose, text, seite = 'links', className = '' }: { pose: Pose; text?: string; seite?: 'links' | 'rechts'; className?: string }) {
  const en = useLang() === 'en'
  const ref = useRef<HTMLDivElement>(null)
  const [warten, setWarten] = useState(false)
  // Tritt beim Scrollen auf; ohne JavaScript, im Snapshot und bei reduzierter Bewegung steht die Figur einfach da
  useEffect(() => {
    const el = ref.current
    if (!el || window.__PRERENDER__ || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < window.innerHeight) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setWarten(false); io.disconnect() } else setWarten(true)
    }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  if (!istB) return null // Seite A kommt ohne Figur aus (src/lib/seite.ts)
  return (
    <div ref={ref} className={`lotse lotse-${seite}${warten ? ' warten' : ''} ${className}`}>
      <img src={`/images/lotse/${pose}-polo.webp`} alt={en ? 'Cartoon of skipper Manuel' : 'Skipper Manuel als Zeichentrickfigur'} width={BREITE[pose]} height={640} loading="lazy" decoding="async" />
      {text && <p>{text}</p>}
    </div>
  )
}
