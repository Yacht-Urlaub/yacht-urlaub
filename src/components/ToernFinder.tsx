import PinselTitel from './PinselTitel'
import Lotse from './Lotse'
import { useState } from 'react'
import { Link } from '../router'
import { useLang, enPkgPath } from '../i18n'
import { trackEvent } from '../analytics'
import { packages } from './Packages'
import { packagesEn } from '../data/packagesEn'

// Startseite: Törn-Finder (Conversion-Runde 14.12.2026). Drei Klicks, danach eine Empfehlung aus den vorhandenen
// Packages. Grundlage sind nur deren Tags (Familie/Freunde/Einsteiger/Entdecker) und das Revier; die Startseite
// bleibt allgemein, weil die Empfehlung aus den Antworten entsteht und immer auch die passende Törn-Art verlinkt.
// Messung: toern_finder mit den drei Antwort-Schlüsseln (keine Freitexte), siehe docs/analytics.md.

type Wer = 'familie' | 'freunde' | 'zweit'
type Wohin = 'mittelmeer' | 'karibik' | 'egal'
type Art = 'einsteiger' | 'entdecken' | 'luxus'

const KARIBIK = new Set(['karibik-bvi', 'karibik-grenadinen'])
const TAG: Record<Wer | Art, string | null> = { familie: 'Familie', freunde: 'Freunde', zweit: null, einsteiger: 'Einsteiger', entdecken: 'Entdecker', luxus: null }

const T = {
  de: {
    kicker: 'Törn-Finder', titel: 'Welcher Törn passt zu dir?', sub: 'Drei Fragen, dann zeigen wir dir passende Reisen.',
    f1: 'Wer kommt mit?', f2: 'Wohin zieht es dich?', f3: 'Wie soll sich die Woche anfühlen?',
    a1: { familie: 'Familie mit Kindern', freunde: 'Freundesgruppe', zweit: 'Zu zweit oder allein' },
    a2: { mittelmeer: 'Mittelmeer, kurze Anreise', karibik: 'Karibik, Fernreise', egal: 'Ist mir egal' },
    a3: { einsteiger: 'Erstes Mal segeln', entdecken: 'Inseln entdecken', luxus: 'Komfort & Luxus' },
    ergebnis: 'Das passt zu dir', neu: 'Neu starten', zurueck: 'Zurück', ab: 'ab', pp: 'p. P.', ansehen: 'Ansehen',
    art: { familie: 'Alle Familientörns', freunde: 'Alle Törns mit Freunden', einsteiger: 'Törns für Einsteiger', luxus: 'Luxury-Törns', zweit: 'Kabinenangebote ansehen' },
    zweitHinweis: 'Die Packages starten ab 4 Personen. Allein oder zu zweit buchst du einzelne Plätze in unseren Kabinenangeboten oder segelst mit anderen Gästen mit.',
    pfade: { familie: '/toerns/familien', freunde: '/toerns/freunde', einsteiger: '/toerns/einsteiger', luxus: '/toerns/luxury', zweit: '/kabinen' },
  },
  en: {
    kicker: 'Cruise finder', titel: 'Which cruise suits you?', sub: 'Three questions, then we’ll show you trips that fit.',
    f1: 'Who’s coming?', f2: 'Where would you like to go?', f3: 'How should the week feel?',
    a1: { familie: 'Family with children', freunde: 'Group of friends', zweit: 'Two of us, or on my own' },
    a2: { mittelmeer: 'Mediterranean, short trip', karibik: 'Caribbean, long-haul', egal: 'Don’t mind' },
    a3: { einsteiger: 'First time sailing', entdecken: 'Exploring islands', luxus: 'Comfort & luxury' },
    ergebnis: 'Our suggestions for you', neu: 'Start again', zurueck: 'Back', ab: 'from', pp: 'p. p.', ansehen: 'View',
    art: { familie: 'All family cruises', freunde: 'All cruises with friends', einsteiger: 'Cruises for beginners', luxus: 'Luxury cruises', zweit: 'See cabin offers' },
    zweitHinweis: 'The packages start from 4 people. Travelling alone or as a couple, you can book individual berths in our cabin offers or join other guests.',
    pfade: { familie: '/en/cruises/for-families', freunde: '/en/cruises/for-friends', einsteiger: '/en/cruises/for-beginners', luxus: '/en/cruises/luxury', zweit: '/en/cabin-offers' },
  },
}

function Knopf({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="tf-wahl" onClick={onClick}>{label}</button>
}

export default function ToernFinder() {
  const lang = useLang()
  const t = T[lang]
  const [wer, setWer] = useState<Wer | null>(null)
  const [wohin, setWohin] = useState<Wohin | null>(null)
  const [art, setArt] = useState<Art | null>(null)
  const schritt = !wer ? 1 : !wohin ? 2 : !art ? 3 : 4

  const neu = () => { setWer(null); setWohin(null); setArt(null) }
  const fertig = (a: Art) => {
    setArt(a)
    trackEvent('toern_finder', { finder_wer: wer ?? '', finder_wohin: wohin ?? '', finder_art: a })
  }

  let vorschlaege: { id: string; titel: string; bild: string; preis: string; href: string }[] = []
  if (schritt === 4) {
    const liste = lang === 'en' ? packagesEn : packages
    vorschlaege = packages
      .filter(p => (lang === 'de' || enPkgPath[p.id]) && (wohin === 'egal' || (wohin === 'karibik') === KARIBIK.has(p.id)))
      .map((p, i) => {
        const tw = wer ? TAG[wer] : null
        const ta = art ? TAG[art] : null
        return { p, punkte: (tw && p.tags.includes(tw) ? 2 : 0) + (ta && p.tags.includes(ta) ? 1 : 0), i }
      })
      .sort((a, b) => b.punkte - a.punkte || a.i - b.i)
      .slice(0, 2)
      .map(({ p }) => {
        const x = liste.find(q => q.id === p.id) ?? p
        return { id: p.id, titel: x.title, bild: x.cardImg, preis: x.price, href: lang === 'en' ? `/en/cruises/${enPkgPath[p.id]}` : `/packages/${p.id}` }
      })
  }
  const artSchluessel = wer === 'zweit' ? 'zweit' : art === 'luxus' ? 'luxus' : art === 'einsteiger' ? 'einsteiger' : (wer ?? 'freunde')

  return (
    <section className="tf" aria-labelledby="tf-titel">
      <div className="container tf-innen">
        <p className="se-kicker">{t.kicker}</p>
        <h2 id="tf-titel"><PinselTitel text={t.titel} /></h2>
        <p className="tf-sub">{t.sub}</p>
        <div className="tf-punkte" aria-hidden="true">{[1, 2, 3].map(i => <span key={i} className={schritt > i ? 'voll' : schritt === i ? 'an' : undefined} />)}</div>

        <Lotse key={schritt === 4 ? 'fertig' : 'frage'} pose={schritt === 4 ? 'daumen' : 'denken'}
          text={schritt === 4 ? (lang === 'en' ? 'I think this suits you.' : 'Das passt zu euch.') : (lang === 'en' ? 'Three questions, then I’ll know what suits you.' : 'Drei Fragen, dann weiß ich, was zu euch passt.')} />
        <div className="tf-karte" aria-live="polite">
          {schritt === 1 && (<>
            <h3>{t.f1}</h3>
            <div className="tf-wahlen">{(Object.keys(t.a1) as Wer[]).map(k => <Knopf key={k} label={t.a1[k]} onClick={() => setWer(k)} />)}</div>
          </>)}
          {schritt === 2 && (<>
            <h3>{t.f2}</h3>
            <div className="tf-wahlen">{(Object.keys(t.a2) as Wohin[]).map(k => <Knopf key={k} label={t.a2[k]} onClick={() => setWohin(k)} />)}</div>
            <button type="button" className="tf-zurueck" onClick={() => setWer(null)}>‹ {t.zurueck}</button>
          </>)}
          {schritt === 3 && (<>
            <h3>{t.f3}</h3>
            <div className="tf-wahlen">{(Object.keys(t.a3) as Art[]).map(k => <Knopf key={k} label={t.a3[k]} onClick={() => fertig(k)} />)}</div>
            <button type="button" className="tf-zurueck" onClick={() => setWohin(null)}>‹ {t.zurueck}</button>
          </>)}
          {schritt === 4 && (<>
            <h3>{t.ergebnis}</h3>
            {wer === 'zweit' && <p className="tf-hinweis">{t.zweitHinweis}</p>}
            <div className="tf-ergebnis">
              {vorschlaege.map(v => (
                <Link key={v.id} to={v.href} className="tf-paket">
                  <img src={v.bild} alt="" loading="lazy" width={400} height={267} />
                  <span className="tf-paket-text"><strong>{v.titel}</strong><small>{t.ab} € {v.preis},- {t.pp}</small></span>
                  <span className="tf-paket-pfeil" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
            <div className="tf-fuss">
              <Link to={t.pfade[artSchluessel]} className="btn btn-gold">{t.art[artSchluessel]}</Link>
              <button type="button" className="tf-zurueck" onClick={neu}>↺ {t.neu}</button>
            </div>
          </>)}
        </div>
      </div>
    </section>
  )
}
