import { useEffect, useState } from 'react'

// Trailer-Schlagworte im Hero (29.12.2026): fliegen immer an derselben Stelle oben rechts ein, werden wie mit dem
// Pinsel gezogen und fliegen wieder hinaus. Reine Dekoration (aria-hidden), kommt erst nach dem Seitenaufbau;
// nie bei reduzierter Bewegung oder im Snapshot. Schrift: Protest Revolution (SIL OFL, /fonts/protest-revolution-OFL.txt).
const SCHRIFT = "1em 'Protest Revolution'"

export default function PinselWorte({ worte, takt = 2000, pause = false }: { worte: string[]; takt?: number; pause?: boolean }) {
  const [bereit, setBereit] = useState(false)
  const [i, setI] = useState(0)

  useEffect(() => {
    if (window.__PRERENDER__ || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let weg = false
    const laden = () => { document.fonts.load(SCHRIFT, 'Aä').then((f) => { if (!weg && f.length) setBereit(true) }).catch(() => {}) }
    if (document.readyState === 'complete') laden()
    else window.addEventListener('load', laden, { once: true })
    return () => { weg = true; window.removeEventListener('load', laden) }
  }, [])

  useEffect(() => {
    if (!bereit || pause) return
    const t = window.setTimeout(() => setI((n) => (n + 1) % worte.length), takt)
    return () => window.clearTimeout(t)
  }, [bereit, pause, i, takt, worte.length])

  if (!bereit) return null
  return (
    <div className={`pinsel${pause ? ' pausiert' : ''}`} aria-hidden="true" style={{ ['--takt' as string]: `${takt}ms` }}>
      <span key={i} className="pinsel-wort">
        <b>{worte[i]}</b>
        <svg viewBox="0 0 400 26" preserveAspectRatio="none">
          <path d="M3 17c42-6 96-10 158-11 78-2 160-3 236 2l-9 3 6 2-22 1 13 3c-70-3-141-2-212 0-55 2-104 4-150 7l16-4-28 1 19-4z" />
        </svg>
      </span>
    </div>
  )
}
