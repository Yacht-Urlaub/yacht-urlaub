import { useLang } from '../i18n'
import { Link } from '../router'
import { packages } from './Packages'
import { useRef, useEffect, useState, useCallback } from 'react'

// Startseiten-Hero (13.12.2026): wechselnde Videoblöcke statt eines einzigen Films.
// Jeder Block greift einen Ansatz der Meta-Anzeigen auf (Ruhe, Freunde, Familie, Natur, Luxus)
// oder einen Grund, bei Yacht-Urlaub zu buchen (Skipper inklusive, persönliche Beratung + Bewertungen).
// Clips: Envato (lizenziert im Workspace „Yacht-Urlaub (EAGLE PICTURES)“), je 6 s, Desktop 1280×720,
// Handy 540×960, unter /video/start/. Geladen wird nur der laufende und der nächste Block.
// Anzeigen können per ?thema=<key> (z. B. thema=freunde) direkt mit dem passenden Block starten.

type Block = {
  key: string
  kicker: string
  titel: string
  text: string
  cta: { label: string; to: string }
  tab: string
}

const DAUER = 6000

const BLOECKE: Record<'de' | 'en', Block[]> = {
  de: [
    { key: 'leben', tab: 'Yacht-Urlaub', kicker: 'Segelurlaub & Yachtreisen mit Skipper', titel: 'Urlaub, der ein Leben lang bleibt.',
      text: 'Türkisblaue Buchten, Zeit mit deinen Liebsten und ein Skipper, der sich um alles kümmert. Von Kroatien bis in die Karibik.',
      cta: { label: 'Deinen Törn finden', to: '#sehnsucht' } },
    { key: 'durchatmen', tab: 'Ruhe', kicker: 'Tu dir etwas Gutes', titel: 'Endlich durchatmen.',
      text: 'Morgens in der stillen Bucht schwimmen, abends in der Hafentaverne sitzen. Um Route, Hafen und Anker kümmert sich dein Skipper.',
      cta: { label: 'Törns ohne Vorkenntnisse', to: '/toerns/einsteiger' } },
    { key: 'freunde', tab: 'Freunde', kicker: 'Eine Yacht, deine Leute, eine Woche', titel: 'Die beste Woche mit deinen Freunden.',
      text: 'Vom Bug springen, an Deck kochen, bis spät in die Nacht erzählen. Geschichten, über die ihr in zwanzig Jahren noch lacht.',
      cta: { label: 'Törns mit Freunden', to: '/toerns/freunde' } },
    { key: 'familie', tab: 'Familie', kicker: 'Gemeinsam statt nebeneinander', titel: 'Zeit, die deine Kinder nie vergessen.',
      text: 'Schnorcheln in der Bucht, einmal selbst ans Steuer, abends ein Eis im Hafen. Ein Urlaub, den die ganze Familie zusammen erlebt.',
      cta: { label: 'Törns für Familien', to: '/toerns/familien' } },
    { key: 'natur', tab: 'Natur', kicker: 'Wasser, so klar wie Glas', titel: 'Buchten, die man nur vom Wasser aus erreicht.',
      text: 'Ankern über hellem Sand, unbewohnte Inseln, ein Sternenhimmel ohne Stadtlicht. Kroatien, Griechenland, Karibik.',
      cta: { label: 'Reiseziele entdecken', to: '/destinationen' } },
    { key: 'luxus', tab: 'Luxus', kicker: 'Urlaub, der sich nach mehr anfühlt', titel: 'Ein Hauch Luxus.',
      text: 'Ein Katamaran mit viel Platz, Frühstück an Deck und Buchten, in denen nur eure Yacht vor Anker liegt.',
      cta: { label: 'Luxury-Törns', to: '/toerns/luxury' } },
    { key: 'skipper', tab: 'Skipper inklusive', kicker: 'Warum Yacht-Urlaub', titel: 'Skipper inklusive. Segelschein nicht nötig.',
      text: 'Ein erfahrener, deutschsprachiger Skipper steuert, plant die Route und kennt die schönsten Buchten. Mithelfen darfst du, musst du aber nicht.',
      cta: { label: 'So läuft ein Segelurlaub', to: '/segelurlaub' } },
    { key: 'gaeste', tab: 'Persönlich', kicker: 'Warum Yacht-Urlaub', titel: 'Seit über 10 Jahren. Persönlich beraten.',
      text: '★ 5,0 bei Google, Trusted Shops 5,00. Wir planen deinen Törn mit dir – am Telefon, per WhatsApp, oder du buchst direkt online.',
      cta: { label: 'Kostenlos beraten lassen', to: '/kontakt' } },
  ],
  en: [
    { key: 'leben', tab: 'Yacht-Holiday', kicker: 'Sailing holidays & yacht trips with skipper', titel: 'A holiday that stays with you for life.',
      text: 'Turquoise bays, time with the people you love and a skipper who takes care of everything. From Croatia to the Caribbean.',
      cta: { label: 'Find your trip', to: '#sehnsucht' } },
    { key: 'durchatmen', tab: 'Unwind', kicker: 'Do something good for yourself', titel: 'Finally breathe again.',
      text: 'Swim in a quiet bay in the morning, dine in a harbour tavern at night. Your skipper takes care of route, harbour and anchor.',
      cta: { label: 'No experience needed', to: '/en/cruises/for-beginners' } },
    { key: 'freunde', tab: 'Friends', kicker: 'One yacht, your people, one week', titel: 'The best week with your friends.',
      text: 'Jump off the bow, cook on deck, talk until late at night. Stories you will still be laughing about twenty years from now.',
      cta: { label: 'Cruises with friends', to: '/en/cruises/for-friends' } },
    { key: 'familie', tab: 'Family', kicker: 'Together, not side by side', titel: 'Time your kids will never forget.',
      text: 'Snorkelling in the bay, a turn at the helm, ice cream in the harbour at night. A holiday the whole family shares.',
      cta: { label: 'Cruises for families', to: '/en/cruises/for-families' } },
    { key: 'natur', tab: 'Nature', kicker: 'Water as clear as glass', titel: 'Bays you can only reach by sea.',
      text: 'Anchoring over white sand, uninhabited islands, a night sky without city lights. Croatia, Greece, the Caribbean.',
      cta: { label: 'Explore destinations', to: '/en/destinations' } },
    { key: 'luxus', tab: 'Luxury', kicker: 'A holiday that feels like more', titel: 'A touch of luxury.',
      text: 'A spacious catamaran, breakfast on deck and bays where only your yacht lies at anchor.',
      cta: { label: 'Luxury cruises', to: '/en/cruises/luxury' } },
    { key: 'skipper', tab: 'Skipper included', kicker: 'Why Yacht-Holiday', titel: 'Skipper included. No licence needed.',
      text: 'An experienced skipper sails the yacht, plans the route and knows the best bays. Lend a hand if you like – you never have to.',
      cta: { label: 'How a sailing holiday works', to: '/en/sailing-holiday' } },
    { key: 'gaeste', tab: 'Personal', kicker: 'Why Yacht-Holiday', titel: '10+ years. Personal advice.',
      text: '★ 5.0 on Google, Trusted Shops 5.00. We plan your trip with you – by phone, on WhatsApp, or you book directly online.',
      cta: { label: 'Free personal advice', to: '/en/contact' } },
  ],
}

function startIndex(liste: Block[]): number {
  if (typeof window === 'undefined') return 0
  const q = new URLSearchParams(window.location.search)
  const wunsch = (q.get('thema') || q.get('utm_content') || '').toLowerCase()
  const i = liste.findIndex((b) => b.key === wunsch)
  return i >= 0 ? i : 0
}

export default function Hero() {
  const lang = useLang()
  const en = lang === 'en'
  const abMin = Math.min(...packages.map(p => Number(p.price)).filter(n => n > 0))
  const liste = BLOECKE[lang]
  const [aktiv, setAktiv] = useState(() => startIndex(liste))
  const [videos, setVideos] = useState(false) // erst nach dem Laden der Seite, nie im Snapshot
  const [mobil] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(min-width: 768px)').matches)
  const [pause, setPause] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const refs = useRef<(HTMLVideoElement | null)[]>([])

  // Videos erst nach dem Seitenaufbau; nicht bei reduzierter Bewegung, Datensparmodus, 2G/3G oder im Snapshot
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const langsam = conn?.saveData || /2g|3g/.test(conn?.effectiveType ?? '')
    if (reduce || langsam || window.__PRERENDER__) return
    const start = () => setVideos(true)
    if (document.readyState === 'complete') { const t = window.setTimeout(start, 0); return () => window.clearTimeout(t) }
    window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])

  // Geladen wird nur der laufende und der nächste Block (die übrigen kommen aus dem Browser-Cache zurück)
  const laden = (i: number) => videos && (i === aktiv || i === (aktiv + 1) % liste.length)

  // Nur der aktive Block spielt
  useEffect(() => {
    refs.current.forEach((v, i) => {
      if (!v) return
      if (i === aktiv && !pause) { v.currentTime = 0; v.play().catch(() => {}) } else v.pause()
    })
  }, [aktiv, pause, videos])

  // Automatisch weiter
  useEffect(() => {
    if (pause) return
    const t = window.setTimeout(() => setAktiv((a) => (a + 1) % liste.length), DAUER)
    return () => window.clearTimeout(t)
  }, [aktiv, pause, liste.length])

  const gehe = useCallback((i: number) => { setAktiv(i) }, [])
  const b = liste[aktiv]
  const suffix = mobil ? 'mobil' : '720'

  return (
    <section
      id="home"
      className="hero-bloecke"
      aria-roledescription="carousel"
      aria-label={en ? 'Sailing holidays with Yacht-Holiday' : 'Segelurlaub mit Yacht-Urlaub'}
    >
      {/* Hintergründe: je Block Poster + (nachgeladen) Video, überblendet */}
      <div className="hb-medien" aria-hidden="true">
        {liste.map((x, i) => (
          <div key={x.key} className={`hb-medium${i === aktiv ? ' an' : ''}`}>
            <picture>
              <source media="(max-width: 767px)" srcSet={`/video/start/${x.key}-mobil.webp`} />
              <img
                src={`/video/start/${x.key}-720.webp`}
                alt=""
                width={1280}
                height={720}
                {...(i === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
                decoding="async"
              />
            </picture>
            {laden(i) && (
              <video
                ref={(el) => { refs.current[i] = el }}
                muted loop playsInline preload="auto" tabIndex={-1}
                src={`/video/start/${x.key}-${suffix}.mp4`}
              />
            )}
          </div>
        ))}
        <div className="hb-verlauf" />
      </div>

      <div className="container hb-inhalt">
        {/* Briefing PR 108 Nr. 5: fester Anker ohne Scrollen, unabhängig vom laufenden Block; Preis = günstigstes Package */}
        <p className="hb-anker">{en
          ? `Sailing holidays with skipper · from 4 people · from €${abMin} pp · Croatia, Greece, Caribbean`
          : `Segelurlaub mit Skipper · ab 4 Personen · ab ${abMin} € p. P. · Kroatien, Griechenland, Karibik`}</p>
        <div key={b.key} className="hb-text" aria-live="polite">
          <p className="hb-kicker">{b.kicker}</p>
          <h1 className="hb-titel">{b.titel}</h1>
          <p className="hb-sub">{b.text}</p>
          <div className="hb-ctas">
            {b.cta.to.startsWith('#')
              ? <a href={b.cta.to} className="btn btn-gold">{b.cta.label} ↓</a>
              : <Link to={b.cta.to} className="btn btn-gold">{b.cta.label} →</Link>}
            <Link to={en ? '/en/cruises' : '/toerns'} className="btn btn-outline">
              {en ? 'All trips & dates' : 'Alle Törns & Termine'}
            </Link>
          </div>
        </div>

        {/* Kapitel-Leiste: zeigt Fortschritt, jedes Thema direkt anwählbar */}
        <div className="hb-kapitel" role="tablist" aria-label={en ? 'Topics' : 'Themen'}>
          {liste.map((x, i) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={i === aktiv}
              className={`hb-tab${i === aktiv ? ' an' : ''}${i === aktiv && !pause ? ' laeuft' : ''}`}
              onClick={() => gehe(i)}
              style={{ ['--dauer' as string]: `${DAUER}ms` }}
            >
              <span className="hb-balken"><span /></span>
              <span className="hb-tablabel">{x.tab}</span>
            </button>
          ))}
          <button
            type="button"
            className="hb-pause"
            onClick={() => setPause((p) => !p)}
            aria-label={pause ? (en ? 'Play' : 'Abspielen') : (en ? 'Pause' : 'Anhalten')}
          >
            {pause ? '▶' : '❚❚'}
          </button>
        </div>
      </div>
    </section>
  )
}
