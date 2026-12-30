import type { ReactNode } from 'react'
import { Link } from '../router'

/** Kurze Texte aus Datendateien mit **fett** und [Linktext](/interner/pfad). Klartext fuers Schema: plainText() in lib/plainText.ts. */
export default function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((p, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p)
    if (link) return <Link key={i} to={link[2]}>{link[1]}</Link>
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
    return p
  })
  return <>{parts}</>
}
