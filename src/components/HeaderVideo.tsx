import { useEffect, useState } from 'react'

// Kopfvideo über dem Standbild: lädt erst nach dem Seitenaufbau, nicht bei reduzierter Bewegung, Datensparen oder langsamer Verbindung und nicht im Prerender.
// Erwartet <basis>-720.mp4 (Querformat) und <basis>-mobil.mp4 (Hochformat)
// `quer`: auch auf dem Handy das Querformat (gezeichnete Szene über dem Text statt dahinter)
export default function HeaderVideo({ basis, quer = false, oben = quer }: { basis: string; quer?: boolean; oben?: boolean }) {
  const [src, setSrc] = useState<string | null>(null)
  const [laeuft, setLaeuft] = useState(false)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (reduce || conn?.saveData || /2g|3g/.test(conn?.effectiveType ?? '') || window.__PRERENDER__) return
    const datei = `${basis}-${!quer && window.matchMedia('(max-width: 767px)').matches ? 'mobil' : '720'}.mp4`
    const start = () => setSrc(datei)
    if (document.readyState === 'complete') { const t = window.setTimeout(start, 0); return () => window.clearTimeout(t) }
    window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [basis, quer])
  if (!src) return null
  return (
    <video className={`pl-hero-video${oben ? ' szene-oben' : ''}${laeuft ? ' an' : ''}`} src={src} autoPlay muted loop playsInline preload="auto"
      aria-hidden="true" onPlaying={() => setLaeuft(true)} />
  )
}
