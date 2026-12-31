import { useEffect } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n'
import Lotse from '../components/Lotse'

// SPA-Fallback fuer unbekannte Pfade (statt der Startseite): Netlify liefert dafuer
// per /404.html ohnehin Status 404; dies deckt nur die clientseitige Navigation ab.
// Die Robots-Angabe steht nur in index.html, deshalb hier im Effect ersetzen (kein zweites Tag).
export default function NotFoundPage() {
  const lang = useLang()
  const en = lang === 'en'
  useEffect(() => {
    const meta = document.querySelector('meta[name="robots"]')
    const old = meta?.getAttribute('content') ?? null
    const oldTitle = document.title
    meta?.setAttribute('content', 'noindex, follow')
    document.title = en ? 'Page not found | Yacht-Holiday' : 'Seite nicht gefunden | Yacht-Urlaub'
    return () => {
      if (meta && old !== null) meta.setAttribute('content', old)
      document.title = oldTitle
    }
  }, [en])
  return (
    <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8rem 1.5rem 4rem', textAlign: 'center' }}>
      <div style={{ maxWidth: 520 }}>
        <Lotse pose="fernglas" className="lotse-linie" text={en ? 'No page in sight.' : 'Weit und breit keine Seite in Sicht.'} />
        <h1 style={{ fontSize: 'clamp(1.5rem,4vw,2.25rem)', margin: '0 0 1rem' }}>
          {en ? 'This page does not exist' : 'Diese Seite gibt es nicht'}
        </h1>
        <p style={{ marginBottom: '1.5rem' }}>
          {en ? 'The content may have moved or been removed. Please continue from the home page.' : 'Der Inhalt wurde verschoben oder entfernt. Über die Startseite findest du alles Weitere.'}
        </p>
        <Link to="/" className="btn btn-primary">{en ? 'To the home page' : 'Zur Startseite'}</Link>
      </div>
    </main>
  )
}
