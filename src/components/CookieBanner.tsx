import { useState, useEffect, useRef } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n'
import { getConsent, setConsent, onOpenCookieSettings } from '../consent'
import { enableAnalytics, disableAnalytics } from '../analytics'

const cb = {
  de: {
    titel: '🍪 Wir verwenden Cookies',
    text: 'Wir setzen Cookies ein, um Ihnen die beste Erfahrung auf unserer Website zu bieten, die Nutzung zu analysieren (Google Analytics) und unsere Werbung zu messen und zu verbessern (Google Ads, Meta (Facebook/Instagram), Remarketing). Ihre Wahl können Sie jederzeit über „Cookie-Einstellungen“ im Footer ändern oder widerrufen.',
    detailsAn: 'Details anzeigen', detailsAus: 'Details verbergen',
    weiter: 'Weitere Informationen finden Sie in unserer', datenschutz: 'Datenschutzerklärung',
    nurNotwendig: 'Nur notwendige', alleAkzeptieren: 'Alle akzeptieren',
    erforderlich: 'Erforderlich', optional: 'Optional',
    kategorien: [
      { name: 'Notwendige Cookies', required: true,
        desc: 'Technisch erforderlich für den Betrieb der Website (Session, Sicherheit). Können nicht deaktiviert werden.' },
      { name: 'Google Analytics', required: false,
        desc: 'Anonymisierte Nutzungsanalyse (Seitenaufrufe, Verweildauer). Kein personenbezogener Bezug. Anbieter: Google Ireland Ltd.' },
      { name: 'Marketing / Werbung', required: false,
        desc: 'Google Ads: Messung des Werbeerfolgs (Conversions) und Remarketing, also personalisierte Werbung für Besucher unserer Website. Dabei werden Daten an Google übertragen. Meta-Pixel (Facebook/Instagram): Messung des Werbeerfolgs und Remarketing; dabei werden Daten an Meta übertragen. Zusätzlich Cookies von Facebook, Instagram und LinkedIn für Social-Media-Funktionen (nur bei direkter Interaktion). Anbieter: Google Ireland Ltd., Meta Platforms Ireland Ltd.' },
    ],
    datenschutzPfad: '/datenschutz',
  },
  en: {
    titel: '🍪 We use cookies',
    text: 'We use cookies to give you the best experience on our website, to analyse how it is used (Google Analytics) and to measure and improve our advertising (Google Ads, Meta (Facebook/Instagram), remarketing). You can change or withdraw your choice at any time via “Cookie settings” in the footer.',
    detailsAn: 'Show details', detailsAus: 'Hide details',
    weiter: 'You will find further information in our', datenschutz: 'privacy policy',
    nurNotwendig: 'Essential only', alleAkzeptieren: 'Accept all',
    erforderlich: 'Required', optional: 'Optional',
    kategorien: [
      { name: 'Essential cookies', required: true,
        desc: 'Technically required to operate the website (session, security). These cannot be switched off.' },
      { name: 'Google Analytics', required: false,
        desc: 'Anonymised usage analysis (page views, time on site). No personal reference. Provider: Google Ireland Ltd.' },
      { name: 'Marketing / advertising', required: false,
        desc: 'Google Ads: measuring advertising success (conversions) and remarketing, i.e. personalised ads for visitors to our website. Data is transmitted to Google for this purpose. Meta Pixel (Facebook/Instagram): measuring advertising success and remarketing; data is transmitted to Meta for this purpose. Also cookies from Facebook, Instagram and LinkedIn for social media functions (only on direct interaction). Providers: Google Ireland Ltd., Meta Platforms Ireland Ltd.' },
    ],
    datenschutzPfad: '/en/data-privacy',
  },
}

export default function CookieBanner() {
  const lang = useLang()
  const c = cb[lang]
  // mounted = im DOM, shown = eingeblendet (CSS-Transition statt framer-motion, siehe .cookie-banner in index.css)
  const [mounted, setMounted] = useState(false)
  const [shown, setShown] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const timers = useRef<number[]>([])

  const open = () => {
    setMounted(true)
    // zwei Frames warten, damit die Start-Position gezeichnet ist und die Transition laeuft
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
  }

  const close = () => {
    setShown(false)
    timers.current.push(window.setTimeout(() => setMounted(false), 350))
  }

  useEffect(() => {
    // Erst nach dem load-Ereignis einblenden: Schriften sind dann geladen (kein Umbruch-Sprung durch den
    // Font-Swap) und der Banner-Text konkurriert nicht mit Hero-Bild/Ueberschrift um das LCP-Element.
    const later = () => { timers.current.push(window.setTimeout(open, 300)) }
    let onLoad: (() => void) | null = null
    if (getConsent() === null) {
      if (document.readyState === 'complete') later()
      else { onLoad = later; window.addEventListener('load', onLoad, { once: true }) }
    }
    // Footer-Link "Cookie-Einstellungen": Banner erneut zeigen (Widerruf/Aenderung)
    const off = onOpenCookieSettings(() => { setShowDetails(false); open() })
    return () => {
      off()
      if (onLoad) window.removeEventListener('load', onLoad)
      timers.current.forEach(t => window.clearTimeout(t))
    }
  }, [])

  const accept = () => {
    setConsent('accepted')
    close()
    enableAnalytics()
  }

  const reject = () => {
    setConsent('rejected')
    close()
    disableAnalytics()
  }

  if (!mounted) return null

  return (
        <div className={`cookie-banner${shown ? ' is-in' : ''}`} role="dialog" aria-label={c.titel}>
          <div className="container cookie-banner-inner" style={{ padding: '1.5rem 24px' }}>
            {/* Main row */}
            <div style={{
              display: 'flex', alignItems: 'center',
              justifyContent: 'space-between',
              gap: '2rem', flexWrap: 'wrap',
            }}>
              {/* Text */}
              <div style={{ flex: '1 1 400px' }}>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.35rem', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif' }}>
                  {c.titel}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', lineHeight: 1.6 }}>
                  {c.text}{' '}
                  <button
                    onClick={() => setShowDetails(v => !v)}
                    style={{ background: 'none', border: 'none', color: 'var(--blue-light)', cursor: 'pointer', fontSize: '0.8rem', padding: 0, textDecoration: 'underline' }}
                  >
                    {showDetails ? c.detailsAus : c.detailsAn}
                  </button>
                  {' '}{c.weiter}{' '}
                  <Link to={c.datenschutzPfad} style={{ color: 'var(--blue-light)', textDecoration: 'underline' }}>
                    {c.datenschutz}
                  </Link>.
                </p>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0, flexWrap: 'wrap' }}>
                <button
                  onClick={reject}
                  style={{
                    padding: '10px 22px', borderRadius: '2px',
                    background: 'transparent', border: '1.5px solid rgba(255,255,255,0.25)',
                    color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', fontWeight: 600,
                    letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
                    fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)'; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)' }}
                >
                  {c.nurNotwendig}
                </button>
                <button
                  onClick={accept}
                  style={{
                    padding: '10px 22px', borderRadius: '2px',
                    background: 'var(--blue)', border: '1.5px solid var(--blue)',
                    color: '#fff', fontSize: '0.78rem', fontWeight: 700,
                    letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
                    fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', transition: 'all 0.2s',
                    boxShadow: '0 2px 12px rgba(27,122,158,0.4)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--navy)'; e.currentTarget.style.borderColor = 'var(--navy)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--blue)'; e.currentTarget.style.borderColor = 'var(--blue)' }}
                >
                  {c.alleAkzeptieren}
                </button>
              </div>
            </div>

            {/* Details panel */}
            <div className={`cookie-details${showDetails ? ' open' : ''}`} aria-hidden={!showDetails}>
              <div>
                  <div style={{
                    marginTop: '1.25rem',
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    paddingTop: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1rem',
                  }}>
                    {c.kategorien.map(cat => (
                      <div key={cat.name} style={{
                        background: 'rgba(255,255,255,0.04)', borderRadius: '4px',
                        padding: '1rem', border: '1px solid rgba(255,255,255,0.06)',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <span style={{ color: '#fff', fontSize: '0.82rem', fontWeight: 700 }}>{cat.name}</span>
                          <span style={{
                            fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: '10px',
                            background: cat.required ? 'rgba(27,122,158,0.3)' : 'rgba(255,255,255,0.1)',
                            color: cat.required ? 'var(--blue-light)' : 'rgba(255,255,255,0.5)',
                            letterSpacing: '0.05em',
                          }}>
                            {cat.required ? c.erforderlich : c.optional}
                          </span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', lineHeight: 1.6 }}>{cat.desc}</p>
                      </div>
                    ))}
                  </div>
              </div>
            </div>
          </div>
        </div>
  )
}
