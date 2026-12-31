import PinselTitel from './PinselTitel'
import { useLang } from '../i18n'
import { Link } from '../router'
import { packages } from './Packages'
import PinselWorte from './PinselWorte'
import { istB } from '../lib/seite'
import { useRef, useEffect, useMemo, useState, useCallback } from 'react'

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
  /** Trailer-Schlagworte (Pinselschrift oben rechts), passend zum Clip; drei je Block im Takt DAUER / 3 */
  worte: string[]
}

// Blockdauer = Cliplänge (alle Clips mindestens 6 s), die Blöcke laufen endlos im Kreis. Kein loop am einzelnen Video,
// sonst springt der Clip beim Überblenden sichtbar an den Anfang
const DAUER = 6000

// Seite A (Rückmeldung Manuel, 29.12.2026): kein anonymer Skipper im ersten Block, dort fährt die Yacht unter Segeln;
// „Ruhe“ zeigt die stille Bucht statt der ernst blickenden Frau
// /video/* liegt ein Jahr im Browser-Cache: getauschte Clips brauchen einen neuen Dateinamen (29.12.2026)
const DATEI: Record<string, string> = { durchatmen: 'natur', familie: 'familie2', gaeste: 'gaeste2' }
// Seite B: Szenen aus „Tales of a Skipper“ (Produktion Sebastian Bauer) und neue Szenen im selben Stil. Regel: jeder Clip nur einmal
const DATEI_B: Record<string, string> = {
  leben: 'skipper-polo', freunde: 'freunde-sprung', familie: 'skipper-polo-gaeste', durchatmen: 'tisch-an-deck',
  gaeste: 'skipper-polo-karte', skipper: 'skipper-polo', natur: 'kanal', luxus: 'tisch-an-deck',
}
// Seite B: Worte passend zur Szene mit der Seekarte
const WORTE_B: Record<string, Record<'de' | 'en', string[]>> = { gaeste: { de: ['Frag mich.', 'Dein Kurs.', 'Ahoi!'], en: ['Ask me.', 'Your route.', 'Ahoy!'] } }
// Seite B zeigt im Block Familie erwachsene Gäste, deshalb ohne „Kinder“ in der Überschrift
const TITEL_B: Record<string, Record<'de' | 'en', string>> = { familie: { de: 'Eine Woche, die ihr nie vergesst.', en: 'A week you will never forget.' } }
const datei = (key: string) => (istB ? `/video/tales/${DATEI_B[key]}` : `/video/start/${DATEI[key] ?? key}`)

const BLOECKE: Record<'de' | 'en', Block[]> = {
  de: [
    { key: 'leben', tab: 'Zum ersten Mal', worte: ['Leinen los!', 'Mitkommen.', 'Ahoi!'], kicker: 'Segelurlaub mit Skipper', titel: 'Keiner von euch kann segeln? Perfekt.',
      text: 'Ihr bringt eure Leute mit, wir den Skipper. Er segelt, plant die Route und kennt die Buchten. Ihr habt Urlaub.',
      cta: { label: 'Klingt nach uns', to: '#euch' } },
    { key: 'durchatmen', tab: 'Ruhe', worte: ['Handy aus.', 'Salz.', 'Sonne.'], kicker: 'Tu dir etwas Gutes', titel: 'Endlich durchatmen.',
      text: 'Morgens in der stillen Bucht schwimmen, abends in der Hafentaverne sitzen. Um Route, Hafen und Anker kümmert sich dein Skipper.',
      cta: { label: 'Törns ohne Vorkenntnisse', to: '/toerns/einsteiger' } },
    { key: 'freunde', tab: 'Freunde', worte: ['Anlauf …', 'Sprung!', 'Nochmal!'], kicker: 'Eine Yacht, deine Leute, eine Woche', titel: 'Die beste Woche mit deinen Freunden.',
      text: 'Vom Bug springen, an Deck kochen, bis spät in die Nacht erzählen. Geschichten, über die ihr in zwanzig Jahren noch lacht.',
      cta: { label: 'Törns mit Freunden', to: '/toerns/freunde' } },
    { key: 'familie', tab: 'Familie', worte: ['Sommer.', 'Lachen.', 'Zusammen.'], kicker: 'Gemeinsam statt nebeneinander', titel: 'Zeit, die deine Kinder nie vergessen.',
      text: 'Schnorcheln in der Bucht, einmal selbst ans Steuer, abends ein Eis im Hafen. Ein Urlaub, den die ganze Familie zusammen erlebt.',
      cta: { label: 'Törns für Familien', to: '/toerns/familien' } },
    { key: 'natur', tab: 'Natur', worte: ['Türkis.', 'Glasklar.', 'Nur ihr.'], kicker: 'Wasser, so klar wie Glas', titel: 'Buchten, die man nur vom Wasser aus erreicht.',
      text: 'Ankern über hellem Sand, unbewohnte Inseln, ein Sternenhimmel ohne Stadtlicht. Kroatien, Griechenland, Karibik.',
      cta: { label: 'Reiseziele entdecken', to: '/destinationen' } },
    { key: 'luxus', tab: 'Luxus', worte: ['Platz.', 'Stille.', 'Wow.'], kicker: 'Urlaub, der sich nach mehr anfühlt', titel: 'Ein Hauch Luxus.',
      text: 'Ein Katamaran mit viel Platz, Frühstück an Deck und Buchten, in denen nur eure Yacht vor Anker liegt.',
      cta: { label: 'Luxury-Törns', to: '/toerns/luxury' } },
    { key: 'skipper', tab: 'Skipper inklusive', worte: ['Er steuert.', 'Du genießt.', 'Ahoi!'], kicker: 'Warum Yacht-Urlaub', titel: 'Skipper inklusive. Segelschein nicht nötig.',
      text: 'Ein erfahrener, deutschsprachiger Skipper steuert, plant die Route und kennt die schönsten Buchten. Mithelfen darfst du, musst du aber nicht.',
      cta: { label: 'So läuft ein Segelurlaub', to: '/segelurlaub' } },
    { key: 'gaeste', tab: 'Persönlich', worte: ['Sundowner.', 'Erzählen.', 'Bleiben.'], kicker: 'Warum Yacht-Urlaub', titel: 'Seit über 10 Jahren. Persönlich beraten.',
      text: '★ 5,0 bei Google, Trusted Shops 5,00. Wir planen deinen Törn mit dir – am Telefon, per WhatsApp, oder du buchst direkt online.',
      cta: { label: 'Kostenlos beraten lassen', to: '/kontakt' } },
  ],
  en: [
    { key: 'leben', tab: 'First time', worte: ['Cast off!', 'Come along.', 'Ahoy!'], kicker: 'Sailing holidays with skipper', titel: 'None of you can sail? Perfect.',
      text: 'You bring your people, we bring the skipper. They sail, plan the route and know the bays. You’re on holiday.',
      cta: { label: 'Sounds like us', to: '#euch' } },
    { key: 'durchatmen', tab: 'Unwind', worte: ['Phone off.', 'Salt.', 'Sun.'], kicker: 'Do something good for yourself', titel: 'Finally breathe again.',
      text: 'Swim in a quiet bay in the morning, dine in a harbour tavern at night. Your skipper takes care of route, harbour and anchor.',
      cta: { label: 'No experience needed', to: '/en/cruises/for-beginners' } },
    { key: 'freunde', tab: 'Friends', worte: ['Ready …', 'Jump!', 'Again!'], kicker: 'One yacht, your people, one week', titel: 'The best week with your friends.',
      text: 'Jump off the bow, cook on deck, talk until late at night. Stories you will still be laughing about twenty years from now.',
      cta: { label: 'Cruises with friends', to: '/en/cruises/for-friends' } },
    { key: 'familie', tab: 'Family', worte: ['Summer.', 'Laughter.', 'Together.'], kicker: 'Together, not side by side', titel: 'Time your kids will never forget.',
      text: 'Snorkelling in the bay, a turn at the helm, ice cream in the harbour at night. A holiday the whole family shares.',
      cta: { label: 'Cruises for families', to: '/en/cruises/for-families' } },
    { key: 'natur', tab: 'Nature', worte: ['Turquoise.', 'Crystal clear.', 'Just you.'], kicker: 'Water as clear as glass', titel: 'Bays you can only reach by sea.',
      text: 'Anchoring over white sand, uninhabited islands, a night sky without city lights. Croatia, Greece, the Caribbean.',
      cta: { label: 'Explore destinations', to: '/en/destinations' } },
    { key: 'luxus', tab: 'Luxury', worte: ['Space.', 'Silence.', 'Wow.'], kicker: 'A holiday that feels like more', titel: 'A touch of luxury.',
      text: 'A spacious catamaran, breakfast on deck and bays where only your yacht lies at anchor.',
      cta: { label: 'Luxury cruises', to: '/en/cruises/luxury' } },
    { key: 'skipper', tab: 'Skipper included', worte: ['Skipper on.', 'You relax.', 'Ahoy!'], kicker: 'Why Yacht-Holiday', titel: 'Skipper included. No licence needed.',
      text: 'An experienced skipper sails the yacht, plans the route and knows the best bays. Lend a hand if you like – you never have to.',
      cta: { label: 'How a sailing holiday works', to: '/en/sailing-holiday' } },
    { key: 'gaeste', tab: 'Personal', worte: ['Sundowner.', 'Stories.', 'Stay.'], kicker: 'Why Yacht-Holiday', titel: '10+ years. Personal advice.',
      text: '★ 5.0 on Google, Trusted Shops 5.00. We plan your trip with you – by phone, on WhatsApp, or you book directly online.',
      cta: { label: 'Free personal advice', to: '/en/contact' } },
  ],
}

// Im normalen Durchlauf nur Blöcke, in denen sich die Gäste wiedererkennen (Menschen an Bord, 29.12.2026).
// Natur, Luxus und Skipper bleiben für Anzeigen erreichbar: ?thema=luxus stellt den Block an den Anfang.
const DURCHLAUF = ['leben', 'freunde', 'familie', 'durchatmen', 'gaeste']

function auswahl(alle: Block[]): Block[] {
  const liste = DURCHLAUF.map((k) => alle.find((b) => b.key === k)!)
  if (typeof window === 'undefined') return liste
  const q = new URLSearchParams(window.location.search)
  const wunsch = (q.get('thema') || q.get('utm_content') || '').toLowerCase()
  const start = alle.find((b) => b.key === wunsch)
  // Blöcke mit demselben Clip wie der Startblock entfallen, damit sich nichts wiederholt
  return start ? [start, ...liste.filter((b) => b.key !== wunsch && datei(b.key) !== datei(wunsch))] : liste
}

export default function Hero() {
  const lang = useLang()
  const en = lang === 'en'
  const abMin = Math.min(...packages.map(p => Number(p.price)).filter(n => n > 0))
  const liste = useMemo(() => auswahl(BLOECKE[lang]), [lang])
  const [aktiv, setAktiv] = useState(0)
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
  const suffix = mobil && !istB ? 'mobil' : '720'

  return (
    <section
      id="home"
      className={`hero-bloecke${istB ? ' szene' : ''}${istB && /skipper/.test(datei(b.key)) ? ' mit-figur' : ''}`}
      aria-roledescription="carousel"
      aria-label={en ? 'Sailing holidays with Yacht-Holiday' : 'Segelurlaub mit Yacht-Urlaub'}
    >
      {/* Hintergründe: je Block Poster + (nachgeladen) Video, überblendet */}
      <div className="hb-medien" aria-hidden="true">
        {liste.map((x, i) => (
          <div key={x.key} className={`hb-medium${i === aktiv ? ' an' : ''}${/skipper-/.test(datei(x.key)) ? ' figur' : ''}`}>
            <picture>
              <source media="(max-width: 767px)" srcSet={`${datei(x.key)}-${istB ? '720' : 'mobil'}.webp`} />
              <img
                src={`${datei(x.key)}-720.webp`}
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
                muted playsInline preload="auto" tabIndex={-1}
                src={`${datei(x.key)}-${suffix}.mp4`}
              />
            )}
          </div>
        ))}
        <div className="hb-verlauf" />
      </div>
      <PinselWorte key={b.key} worte={(istB && WORTE_B[b.key]?.[lang]) || b.worte} takt={DAUER / 3} pause={pause} />

      <div className="container hb-inhalt">
        {/* Briefing PR 108 Nr. 5: fester Anker ohne Scrollen, unabhängig vom laufenden Block; Preis = günstigstes Package */}
        <p className="hb-anker">{en
          ? `Sailing holidays with skipper · from 4 people · from €${abMin} pp · Croatia, Greece, Caribbean`
          : `Segelurlaub mit Skipper · ab 4 Personen · ab ${abMin} € p. P. · Kroatien, Griechenland, Karibik`}</p>
        <div key={b.key} className="hb-text" aria-live="polite">
          <p className="hb-kicker">{b.kicker}</p>
          <h1 className="hb-titel"><PinselTitel text={(istB && TITEL_B[b.key]?.[lang]) || b.titel} /></h1>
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
