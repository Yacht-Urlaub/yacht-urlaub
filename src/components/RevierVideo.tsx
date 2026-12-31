import HeaderVideo from './HeaderVideo'
import { istB } from '../lib/seite'

// Kopfvideos der Destinationsseiten (31.12.2026). Seite A: echte Aufnahmen aus dem Revier, Seite B: gezeichnete Szene.
// Reviere mit eigenem Package nutzen dessen Kopfvideo; die BVI haben auf Seite A ihr eigenes Drohnenvideo (BviPage).
const VIDEO: Record<string, { a?: string; b: string }> = {
  kroatien: { a: '/video/packages/dalmatien3', b: '/video/tales/dalmatien5' },
  griechenland: { a: '/video/packages/griechenland2', b: '/video/tales/griechenland1' },
  'karibik-bvi': { b: '/video/tales/karibik-bvi1' },
  'karibik-windward-islands': { a: '/video/packages/karibik-grenadinen2', b: '/video/tales/karibik-grenadinen1' },
  tuerkei: { a: '/video/reviere/tuerkei', b: '/video/tales/tuerkei1' },
  kanaren: { a: '/video/reviere/kanaren', b: '/video/tales/kanaren1' },
  balearen: { a: '/video/reviere/balearen', b: '/video/tales/balearen1' },
  seychellen: { a: '/video/reviere/seychellen', b: '/video/tales/seychellen1' },
  thailand: { a: '/video/reviere/thailand', b: '/video/tales/thailand1' },
}

/** Liegt über dem Foto und unter dem Verlauf; ohne Video bleibt das Foto stehen */
export default function RevierVideo({ id }: { id: string }) {
  const basis = istB ? VIDEO[id]?.b : VIDEO[id]?.a
  if (!basis) return null
  return (
    <>
      {/* Seite B: gezeichnetes Standbild sofort über dem Foto, damit nicht erst das Foto und dann die Zeichnung erscheint */}
      {istB && (
        <img className="pl-hero-video szene-oben an" src={`${basis}-720.webp`} alt="" />
      )}
      <HeaderVideo basis={basis} quer={istB} />
    </>
  )
}
