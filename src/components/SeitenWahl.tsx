import { SEITE, zeigeUmschalter } from '../lib/seite'

/** Kleiner Umschalter A/B am linken Rand, nur auf Deploy-Previews und lokal (siehe src/lib/seite.ts) */
export default function SeitenWahl() {
  if (!zeigeUmschalter) return null
  const ziel = (s: 'a' | 'b') => {
    const u = new URL(window.location.href)
    u.searchParams.set('seite', s)
    return u.pathname + u.search
  }
  return (
    <nav className="seitenwahl" aria-label="Fassung wählen">
      {(['a', 'b'] as const).map((s) => (
        <a key={s} href={ziel(s)} aria-current={SEITE === s ? 'page' : undefined}>{s.toUpperCase()}</a>
      ))}
    </nav>
  )
}
