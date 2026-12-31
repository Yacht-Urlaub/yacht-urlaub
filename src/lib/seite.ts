// Zwei Fassungen derselben Website zum Vergleich (29.12.2026, Idee Sebastian Bauer):
//   A = echte Videos und Fotos, Pinselworte, ohne Figur (Standard, auch für Snapshots und Suchmaschinen)
//   B = gemischt (Wunsch Manuel, 31.12.2026): Kopfvideos im Stil von „Tales of a Skipper“ und der gezeichnete Manuel als Begleiter,
//       alle übrigen Bilder sind echte Fotos wie auf Seite A
// Umschalten per ?seite=a / ?seite=b; die Wahl gilt bis zum Schließen des Tabs, auch auf Unterseiten.
// Texte, Preise und Buchung sind in beiden Fassungen gleich, damit ein späterer A/B-Test nur den Stil misst.
export type Seite = 'a' | 'b'
const MERKER = 'yu_seite'

function lesen(): Seite {
  if (typeof window === 'undefined' || window.__PRERENDER__) return 'a'
  const wunsch = new URLSearchParams(window.location.search).get('seite')?.toLowerCase()
  try {
    if (wunsch === 'a' || wunsch === 'b') { sessionStorage.setItem(MERKER, wunsch); return wunsch }
    return sessionStorage.getItem(MERKER) === 'b' ? 'b' : 'a'
  } catch { return wunsch === 'b' ? 'b' : 'a' }
}

export const SEITE: Seite = lesen()
export const istB = SEITE === 'b'

/** Seite B bleibt in der Adresse, auch auf Unterseiten: Ein weitergegebener Link zeigt Freunden dieselbe Fassung (Wunsch Manuel, 29.12.2026) */
export function seiteInAdresse() {
  if (!istB) return
  const u = new URL(window.location.href)
  if (u.searchParams.get('seite') === 'b') return
  u.searchParams.set('seite', 'b')
  window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash)
}

/** Umschalter nur auf Vorschau und lokal, nie auf den Live-Domains */
export const zeigeUmschalter = typeof window !== 'undefined' && !window.__PRERENDER__
  && /(\.netlify\.app|localhost)$/.test(window.location.hostname)
