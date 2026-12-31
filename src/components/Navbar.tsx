import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Link } from '../router'
import { useLang, switchLangUrl } from '../i18n'

const navEn = [
  {
    label: 'Cruises', href: '/en/cruises', items: [
      { label: 'Sailing holiday – overview', href: '/en/sailing-holiday' },
      { label: 'Book now', href: '/en/book-now' },
      { label: 'For beginners', href: '/en/cruises/for-beginners' },
      { label: 'For friends', href: '/en/cruises/for-friends' },
      { label: 'For families', href: '/en/cruises/for-families' },
      { label: 'Luxury', href: '/en/cruises/luxury' },
      { label: 'Yoga retreat', href: '/en/yoga' },
      { label: 'Cabin offers', href: '/en/cabin-offers' },
      { label: 'Holiday planner', href: '/en/holiday-planner' },
      { label: 'Trip reports', href: '/en/trip-reports' },
    ]
  },
  {
    label: 'Charter', href: '/en/charter/yacht-charter', items: [
      { label: 'Yacht charter', href: '/en/charter/yacht-charter' },
      { label: 'Crew charter', href: '/en/charter/crew-charter' },
    ]
  },
  {
    label: 'Destinations', href: '/en/destinations', items: [
      { label: 'All destinations', href: '/en/destinations' },
      { label: 'Croatia', href: '/en/destinations/croatia' },
      { label: 'Dalmatia from Split', href: '/en/cruises/dalmatia-croatia', unter: true },
      { label: 'Kornati from Zadar', href: '/en/cruises/kornati-croatia', unter: true },
      { label: 'Greece', href: '/en/destinations/greece' },
      { label: 'Turkey', href: '/en/destinations/turkey' },
      { label: 'Balearic Islands', href: '/en/destinations/balearic-islands' },
      { label: 'Canary Islands', href: '/en/destinations/canaries' },
      { label: 'Caribbean - BVI', href: '/en/destinations/caribbean-british-virgin-islands' },
      { label: 'Caribbean - Windward Islands', href: '/en/destinations/caribbean-windward-islands' },
      { label: 'Thailand', href: '/en/destinations/thailand' },
      { label: 'Seychelles', href: '/en/destinations/seychelles' },
    ]
  },
  {
    label: 'Yachts', href: '/en/yachts', items: [
      { label: 'Sailing yacht (monohull)', href: '/en/yachts#monohull' },
      { label: 'Sailing catamaran', href: '/en/yachts#katamaran' },
      { label: 'Motor yacht (monohull)', href: '/en/yachts#motoryacht' },
      { label: 'Power catamaran', href: '/en/yachts#motorkat' },
      { label: 'Yacht models', href: '/en/yacht-models' },
    ]
  },
  {
    label: 'Contact', href: '#kontakt', items: [
      { label: 'Contact form', href: '/en/contact' },
      { label: 'Get a quote', href: '#kontakt' },
      { label: 'FAQ', href: '/en/faq' },
      { label: 'Our team', href: '/en/contact/crew' },
      { label: 'For travel agencies / affiliates', href: '/en/contact/travel-agencies' },
    ]
  },
]

const navDe = [
  {
    label: 'Törns', href: '/toerns', items: [
      { label: 'Segelurlaub – Überblick', href: '/segelurlaub' },
      { label: 'Jetzt Buchen', href: '/buchen' },
      { label: 'Für Einsteiger', href: '/toerns/einsteiger' },
      { label: 'Für Freunde', href: '/toerns/freunde' },
      { label: 'Für Familien', href: '/toerns/familien' },
      { label: 'Luxury', href: '/toerns/luxury' },
      { label: 'Yoga-Retreat', href: '/yoga' },
      { label: 'Kabinen-Angebote', href: '/kabinen' },
      { label: 'Urlaubsplaner', href: '/urlaubsplaner' },
      { label: 'Törnberichte', href: '/toernberichte' },
    ]
  },
  {
    label: 'Charter', href: '/charter', items: [
      { label: 'Yacht-Charter anfragen', href: '/charter' },
      { label: 'Skipper- und Bord-Service', href: '/charter/skipper-und-bord-service' },
    ]
  },
  {
    label: 'Destinationen', href: '/destinationen', items: [
      { label: 'Alle Destinationen', href: '/destinationen' },
      { label: 'Kroatien', href: '/destinationen/kroatien' },
      // Buchbare Packages in Kroatien, eingerückt (Wunsch Sebastian Bauer, 29.12.2026)
      { label: 'Dalmatien ab Split', href: '/packages/dalmatien', unter: true },
      { label: 'Kornaten ab Zadar', href: '/packages/kornaten', unter: true },
      { label: 'Istrien ab Pula oder Krk', href: '/packages/istrien', unter: true },
      { label: 'Griechenland', href: '/destinationen/griechenland' },
      { label: 'Türkei', href: '/destinationen/tuerkei' },
      { label: 'Balearen', href: '/destinationen/balearen' },
      { label: 'Kanaren', href: '/destinationen/kanaren' },
      { label: 'Karibik-BVI', href: '/destinationen/karibik-bvi' },
      { label: 'Karibik-Windward Islands', href: '/destinationen/karibik-windward-islands' },
      { label: 'Thailand', href: '/destinationen/thailand' },
      { label: 'Seychellen', href: '/destinationen/seychellen' },
    ]
  },
  {
    label: 'Yachten', href: '/yachten', items: [
      { label: 'Segelyacht (Monohull)', href: '/yachten#monohull' },
      { label: 'Segel-Katamaran', href: '/yachten#katamaran' },
      { label: 'Motoryacht (Monohull)', href: '/yachten#motoryacht' },
      { label: 'Motor-Katamaran', href: '/yachten#motorkat' },
      { label: 'Yachtmodelle', href: '/yachtmodelle' },
    ]
  },
  {
    label: 'Kontakt', href: '#kontakt', items: [
      { label: 'Kontaktformular', href: '/kontakt' },
      { label: 'Unverbindlich anfragen', href: '#kontakt' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Unser Team', href: '/crew' },
      { label: 'Für Reisebüros/Affiliate-Partner', href: '/reisebuero' },
    ]
  },
]

export default function Navbar() {
  const [open, setOpen] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileCat, setMobileCat] = useState<string | null>(null)
  const lang = useLang()
  const { pathname } = useLocation()
  const nav = lang === 'en' ? navEn : navDe
  // Die Sprachen liegen auf verschiedenen Domains, der Wechsel ist also ein
  // echter Seitenaufruf und kein Routenwechsel innerhalb der Anwendung.
  const switchTo = (target: 'de' | 'en') => {
    if (target !== lang) window.location.assign(switchLangUrl(pathname, target))
  }

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: '#071b2f',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      boxShadow: '0 4px 30px rgba(0,0,0,0.25)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
        {/* Logo: volles Wort-Logo, sobald Platz da ist; kompaktes Icon im engen Zwischenbereich, damit nichts gestaucht wird */}
        <Link to={lang === 'en' ? '/en' : '/'} style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
          <img
            className="logo-full"
            src={lang === 'en' ? '/logo-en.webp' : '/logo.webp'}
            width={lang === 'en' ? 490 : 481}
            height={136}
            alt={lang === 'en' ? 'Yacht-Holiday' : 'Yacht-Urlaub'}
            style={{ height: '68px', width: 'auto', filter: 'brightness(0) invert(1)' }}
          />
          <img
            className="logo-compact"
            src="/logo-icon.png"
            width={19}
            height={40}
            alt={lang === 'en' ? 'Yacht-Holiday' : 'Yacht-Urlaub'}
            style={{ height: '40px', width: 'auto', display: 'none' }}
          />
        </Link>

        {/* Desktop Nav */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }} className="desktop-nav">
          {nav.map(item => (
            <div
              key={item.label}
              style={{ position: 'relative' }}
              onMouseEnter={() => setOpen(item.label)}
              onMouseLeave={() => setOpen(null)}
            >
              <button style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.88)',
                padding: '8px 14px', fontSize: '0.95rem', fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'DM Sans, DM Sans Fallback, sans-serif',
                transition: 'color 0.2s',
              }}
                onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.88)')}
              >
                {item.label} <span style={{ fontSize: '0.6rem', marginLeft: '2px' }}>▾</span>
              </button>
              {open === item.label && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0,
                  background: '#071b2f',
                  minWidth: '220px',
                  boxShadow: '0 16px 48px rgba(0,0,0,0.35)',
                  borderTop: '3px solid var(--gold)',
                  zIndex: 100,
                }}>
                  {item.items.map(sub => {
                    const isHash = sub.href.startsWith('#')
                    const linkStyle: React.CSSProperties = {
                      display: 'block', padding: 'unter' in sub ? '10px 18px 10px 34px' : '10px 18px',
                      fontSize: '0.82rem', color: 'rgba(255,255,255,0.82)', fontWeight: 400,
                      borderBottom: '1px solid rgba(255,255,255,0.07)',
                      transition: 'background 0.15s, color 0.15s', textDecoration: 'none',
                    }
                    const hoverIn = (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.style.background = 'rgba(245,158,11,0.15)'; e.currentTarget.style.color = 'var(--gold-light)' }
                    const hoverOut = (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'rgba(255,255,255,0.82)' }
                    return isHash
                      ? <a key={sub.label} href={sub.href} onClick={() => setOpen(null)} style={linkStyle} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>{sub.label}</a>
                      : <Link key={sub.label} to={sub.href} onClick={() => setOpen(null)} style={linkStyle} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>{sub.label}</Link>
                  })}
                </div>
              )}
            </div>
          ))}
          <Link to={lang === 'en' ? '/en/holiday-planner' : '/urlaubsplaner'} className="btn btn-primary" style={{ marginLeft: '12px', fontSize: '0.75rem', padding: '9px 20px' }}>
            {lang === 'en' ? 'Plan your holiday' : 'Urlaub planen'}
          </Link>
          <div style={{ marginLeft: '12px', display: 'flex', gap: '6px' }}>
            {(['de', 'en'] as const).map(l => (
              <button key={l} onClick={() => switchTo(l)} aria-label={l === 'de' ? 'Deutsch' : 'English'} style={{
                background: lang === l ? 'rgba(255,255,255,0.12)' : 'none',
                border: `1px solid rgba(255,255,255,${lang === l ? 0.5 : 0.2})`,
                color: lang === l ? '#fff' : 'rgba(255,255,255,0.5)',
                padding: '4px 10px', fontSize: '0.72rem', cursor: 'pointer', borderRadius: '2px',
              }}>{l.toUpperCase()}</button>
            ))}
          </div>
        </nav>

        {/* Mobile: Menü-Knopf, Sprachumschalter ganz rechts (Briefing PR 108 Nr. 29) */}
        <div className="mobile-nav-toggle" style={{ display: 'none', alignItems: 'center', gap: '6px' }}>
          <Link to={lang === 'en' ? '/en/holiday-planner' : '/urlaubsplaner'} className="nav-planen">{lang === 'en' ? 'Plan holiday' : 'Urlaub planen'}</Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={lang === 'en' ? 'Menu' : 'Menü'} aria-expanded={mobileOpen}
            style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer', minWidth: '40px', minHeight: '40px', padding: '0 6px' }}
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
          <div style={{ display: 'flex', gap: '4px' }}>
            {(['de', 'en'] as const).map(l => (
              <button key={l} onClick={() => { switchTo(l); setMobileOpen(false) }} aria-label={l === 'de' ? 'Deutsch' : 'English'} className={lang === l ? 'sprache-aktiv' : undefined} style={{
                background: lang === l ? 'rgba(255,255,255,0.12)' : 'none',
                border: `1px solid rgba(255,255,255,${lang === l ? 0.5 : 0.2})`,
                color: lang === l ? '#fff' : 'rgba(255,255,255,0.6)',
                padding: '4px 8px', fontSize: '0.72rem', cursor: 'pointer', borderRadius: '2px',
              }}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{ background: 'var(--navy)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {nav.map(item => {
            const expanded = mobileCat === item.label
            const closeMenu = () => { setMobileOpen(false); setMobileCat(null) }
            return (
            <div key={item.label}>
              <button
                onClick={() => setMobileCat(expanded ? null : item.label)}
                aria-expanded={expanded}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '14px 20px', color: 'rgba(255,255,255,0.75)', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif' }}
              >
                {item.label}
                <span style={{ fontSize: '0.7rem', display: 'inline-block', transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'none' }}>▾</span>
              </button>
              {expanded && item.items.map(sub => {
                const mobileStyle = { display: 'block', padding: 'unter' in sub ? '11px 32px 11px 50px' : '11px 32px', color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.05)', textDecoration: 'none' }
                return sub.href.startsWith('#')
                  ? <a key={sub.label} href={sub.href} onClick={closeMenu} style={mobileStyle}>{sub.label}</a>
                  : <Link key={sub.label} to={sub.href} onClick={closeMenu} style={mobileStyle}>{sub.label}</Link>
              })}
            </div>
          )})}
        </div>
      )}

      <style>{`
        @media (max-width: 1024px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: flex !important; }
        }
        @media (max-width: 380px) {
          .logo-full { height: 34px !important; }
        }
        @media (max-width: 1150px) and (min-width: 1025px) {
          .logo-full { display: none !important; }
          .logo-compact { display: block !important; }
        }
      `}</style>
    </header>
  )
}
