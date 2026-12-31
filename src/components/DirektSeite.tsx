import PinselTitel from './PinselTitel'
import { preisText } from '../lib/preis'
import { useEffect, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n'
import type { Package } from './Packages'
import { NUR_SEGELYACHT } from '../lib/direktbuchung'

// Bausteine der Package-Seite mit Direktbuchung (DIREKTBUCHUNG in lib/direktbuchung.ts), Umsetzungs-Briefing PR 108 (22.12.2026):
// Faktenzeile (Nr. 14), Belegung + Yachtwahl (13/18), Einsteiger (23), Nebenkosten fix/offen (30), Storno (21),
// Reiseunterlagen-Hinweis (42) und die Unternavigation mit aktivem Abschnitt (26/32).
// Nur belegte Angaben: Package-Daten, AGB (§ 3b) und das Briefing. Was fehlt, steht im Bericht an Manuel.

const DIREKT_ABSCHNITTE = [
  { id: 'highlights', de: 'Highlights', en: 'Highlights' },
  { id: 'fuer-wen', de: 'Für Einsteiger', en: 'First time?' },
  { id: 'belegung', de: 'Belegung', en: 'Group size' },
  { id: 'yacht', de: 'Yacht', en: 'Yacht' },
  { id: 'route', de: 'Route', en: 'Route' },
  { id: 'preise', de: 'Preise & Leistungen', en: 'Prices & inclusions' },
  { id: 'ablauf', de: 'Ablauf', en: 'How it works' },
  { id: 'bewertungen', de: 'Bewertungen', en: 'Reviews' },
  { id: 'fragen', de: 'FAQ', en: 'FAQ' },
] as const

const T = {
  de: {
    dauer: 'Dauer', gruppe: 'Gruppe', start: 'Start', anz: 'Anzahlung', hafen: 'Ausgangshafen', boot: 'Boot', fuer: 'Passt für',
    dauerW: '7, 10 oder 14 Tage', gruppeW: 'ab 4 Personen, Yacht nur für euch', anzW: '25 %, Rest 4 Wochen vor Reisebeginn',
    bootW: 'Segelyacht oder Segel-Katamaran', bootMono: 'Segelyacht (Einrumpfyacht)',
    einTitel: 'Zum ersten Mal auf einer Yacht?',
    einSub: 'Segelkenntnisse brauchst du nicht. Der Skipper führt die Yacht, mithelfen darfst du, musst du aber nicht.',
    ein: [
      ['Ein typischer Tag', 'Morgens Frühstück und Baden in der Bucht, mittags unter Segeln zur nächsten Insel, abends Hafen oder Ankerbucht.'],
      ['Segeln oder Motor', 'Das bestimmt der Wind: Bei gutem Wind wird gesegelt, bei Flaute fahrt ihr unter Motor.'],
      ['Sicherheit', 'Vor dem ersten Ablegen erklärt dir der Skipper Rettungswesten und die wichtigsten Regeln an Bord.'],
      ['Skipper-Briefing', 'Jeden Morgen besprecht ihr mit dem Skipper Wetter und Tagesziel.'],
    ] as [string, string][],
    belTitel: 'Wer ist an Bord?',
    belText: 'Ab 4 Personen gehört die Yacht nur eurer Gruppe, sie wird nicht mit anderen Gästen geteilt. Segelyachten fahren ab 4 Personen, Katamarane ab 6.',
    belTextMono: 'Ab 4 Personen gehört die Yacht nur eurer Gruppe, sie wird nicht mit anderen Gästen geteilt.',
    belKlein: 'Ihr seid weniger als vier? Dann findet ihr Mitsegler über unsere Törnbörse oder bucht einzelne Plätze in den',
    belKabinen: 'Kabinenangeboten', kabinenPfad: '/kabinen',
    belTab: ['Ihr seid', 'Passende Yacht'],
    belZeilen: [
      ['4 Personen', 'Segelyacht für 4'],
      ['5 Personen', 'Segelyacht für 6'],
      ['6 Personen', 'Segelyacht für 6 oder Katamaran für 6'],
      ['7–8 Personen', 'Segelyacht für 8 oder Katamaran für 8'],
      ['9–12 Personen', 'Katamaran für 10–12'],
    ] as [string, string][],
    belZeilenMono: [
      ['4 Personen', 'Segelyacht für 4'],
      ['5–6 Personen', 'Segelyacht für 6'],
      ['7–8 Personen', 'Segelyacht für 8'],
      ['ab 9 Personen', 'auf Anfrage'],
    ] as [string, string][],
    belPreis: (upgrade: string | null, mono: boolean) => `Den Preis ${mono ? '' : 'für Segelyacht oder Katamaran '}siehst du für deinen Termin unter „Termine & Preise“.${upgrade ? ` Neuwertige Yacht (max. 3 Jahre): zzgl. ${upgrade} € pro Person.` : ''}`,
    nkTitel: 'Was noch dazukommt',
    nkFix: 'Fix, vorab bekannt', nkOffen: 'Offen, vor Ort über die Bordkassa',
    fix: (rein: number, proYacht: boolean, sprit: string | null, comfort: string | null, gebuehr: string | null) => [
      `Endreinigung: ${proYacht ? `ca. ${rein} € pro Yacht, geteilt` : `${rein} € pro Person`}${comfort ? ` (im Comfort-Package für ${comfort} € enthalten, dazu Beibootmotor, WLAN${sprit ? ' und Bettwäsche' : ', Bettwäsche, Sprit und Marinagebühren im Heimathafen'})` : ''}`,
      ...(sprit ? [`Spritpauschale: ${sprit} € pro Person, optional bei der Buchung`] : []),
      ...(gebuehr ? [`Gebühren-Package: ${gebuehr} € pro Person, optional bei der Buchung, enthält alle Anlegegebühren`] : []),
    ],
    offenSprit: (pauschale: boolean) => pauschale ? 'Sprit nach Verbrauch, wenn du keine Pauschale buchst' : 'Sprit nach Verbrauch, wenn du kein Comfort-Package buchst',
    offen: [
      'Liegegebühren in Marina, Hafen oder Bucht: ca. 0–120 € pro Nacht und Yacht, geteilt',
      'Essen und Getränke, auch die Verpflegung des Skippers',
      'Ausflüge und Trinkgeld',
    ],
    nkNicht: 'Nicht enthalten sind außerdem Anreise und Reiserücktrittsversicherung.',
    stTitel: 'Stornierung und Mindestteilnehmer', stKern: 'Eine kostenlose Stornierung gibt es nicht, auch nicht, wenn du früh absagst.',
    st: [
      'Trittst du bis 8 Wochen vor Reisebeginn zurück, bleiben die bis dahin geleisteten Zahlungen bei uns; danach ist der volle Betrag fällig, oder 30 %, wenn wir deinen Platz neu vergeben können.',
      'Die Reise findet ab 4 Personen statt§, auf dem Katamaran ab 6§.',
      'Ob die Reise stattfindet, steht spätestens 6 Wochen vor Reisebeginn fest.',
    ],
    stVers: 'Wir empfehlen eine Reise-Stornoversicherung.', agb: 'AGB', agbPfad: '/agb',
    unterlagen: 'Alles Weitere zu Anreise, Gepäck und Bordleben bekommst du per E-Mail mit deinen Reiseunterlagen.',
    subnav: 'Abschnitte dieser Seite',
  },
  en: {
    dauer: 'Duration', gruppe: 'Group', start: 'Start', anz: 'Deposit', hafen: 'Departure port', boot: 'Boat', fuer: 'Great for',
    dauerW: '7, 10 or 14 days', gruppeW: 'from 4 people, the yacht is just yours', anzW: '25%, balance 4 weeks before departure',
    bootW: 'Sailing yacht or sailing catamaran', bootMono: 'Sailing yacht (monohull)',
    einTitel: 'First time on a yacht?',
    einSub: 'You don’t need to know how to sail. The skipper runs the yacht; you can lend a hand if you like, but you never have to.',
    ein: [
      ['A typical day', 'Breakfast and a swim in the bay, sailing to the next island at midday, a harbour or anchorage in the evening.'],
      ['Sail or engine', 'The wind decides: with good wind you sail, in a calm you motor.'],
      ['Safety', 'Before you first cast off, the skipper shows you the life jackets and the key rules on board.'],
      ['Skipper briefing', 'Every morning you go through the weather and the day’s destination with your skipper.'],
    ] as [string, string][],
    belTitel: 'Who’s on board?',
    belText: 'From 4 people the yacht belongs to your group only; it is never shared with other guests. Sailing yachts go from 4 people, catamarans from 6.',
    belTextMono: 'From 4 people the yacht belongs to your group only; it is never shared with other guests.',
    belKlein: 'Fewer than four of you? Find fellow sailors through our crew exchange or book single berths in our',
    belKabinen: 'cabin offers', kabinenPfad: '/en/cabin-offers',
    belTab: ['Your group', 'Suitable yacht'],
    belZeilen: [
      ['4 people', 'Sailing yacht for 4'],
      ['5 people', 'Sailing yacht for 6'],
      ['6 people', 'Sailing yacht for 6 or catamaran for 6'],
      ['7–8 people', 'Sailing yacht for 8 or catamaran for 8'],
      ['9–12 people', 'Catamaran for 10–12'],
    ] as [string, string][],
    belZeilenMono: [
      ['4 people', 'Sailing yacht for 4'],
      ['5–6 people', 'Sailing yacht for 6'],
      ['7–8 people', 'Sailing yacht for 8'],
      ['9 or more', 'on request'],
    ] as [string, string][],
    belPreis: (upgrade: string | null, mono: boolean) => `You’ll see the price ${mono ? '' : 'for a sailing yacht or catamaran '}for your dates under “Dates & prices”.${upgrade ? ` Nearly new yacht (max. 3 years old): plus €${upgrade} per person.` : ''}`,
    nkTitel: 'What comes on top',
    nkFix: 'Fixed, known in advance', nkOffen: 'Open, paid on site from the onboard kitty',
    fix: (rein: number, proYacht: boolean, sprit: string | null, comfort: string | null, gebuehr: string | null) => [
      `Final cleaning: ${proYacht ? `approx. €${rein} per yacht, shared` : `€${rein} per person`}${comfort ? ` (included in the Comfort package for €${comfort}, together with dinghy engine, Wi-Fi${sprit ? ' and bed linen' : ', bed linen, fuel and marina fees in the home port'})` : ''}`,
      ...(sprit ? [`Fuel flat rate: €${sprit} per person, optional when booking`] : []),
      ...(gebuehr ? [`Fees package: €${gebuehr} per person, optional when booking, includes all mooring fees`] : []),
    ],
    offenSprit: (pauschale: boolean) => pauschale ? 'Fuel as used, if you don’t book the flat rate' : 'Fuel as used, if you don’t book the Comfort package',
    offen: [
      'Mooring fees in marinas, harbours or bays: approx. €0–120 per night and yacht, shared',
      'Food and drinks, including the skipper’s meals',
      'Excursions and tips',
    ],
    nkNicht: 'Also not included: getting there and travel insurance.',
    stTitel: 'Cancellation and minimum group size', stKern: 'There is no free cancellation, even if you cancel early.',
    st: [
      'If you withdraw up to 8 weeks before departure, the payments made so far are kept; after that the full amount is due, or 30% if we can re-sell your place.',
      'The trip runs from 4 people§, on a catamaran from 6§.',
      'Whether the trip goes ahead is confirmed no later than 6 weeks before departure.',
    ],
    stVers: 'We recommend travel cancellation insurance.', agb: 'Terms and conditions', agbPfad: '/en/terms',
    unterlagen: 'Everything else about getting there, luggage and life on board comes by email with your travel documents.',
    subnav: 'Sections of this page',
  },
}

export function FaktenZeile({ pkg, start, hafen, dauer }: { pkg: Package; start: string; hafen: string; dauer?: string }) {
  const lang = useLang()
  const t = T[lang]
  const f: [string, string][] = [
    [t.dauer, dauer ?? t.dauerW], [t.gruppe, t.gruppeW], [t.start, start], [t.anz, t.anzW],
    [t.hafen, hafen], [t.boot, NUR_SEGELYACHT.has(pkg.id) ? t.bootMono : t.bootW], [t.fuer, pkg.tags.join(', ')],
  ]
  return (
    <dl className="pv-fakten dz-fakten">
      {f.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  )
}

export function Einsteiger() {
  const lang = useLang()
  const t = T[lang]
  return (
    <section id="fuer-wen" className="dz-block" aria-labelledby="dz-ein-titel">
      <h2 id="dz-ein-titel"><PinselTitel text={t.einTitel} /></h2>
      <p className="dz-sub">{t.einSub}</p>
      <ul className="dz-karten">
        {t.ein.map(([k, v]) => <li key={k}><h3>{k}</h3><p>{v}</p></li>)}
      </ul>
    </section>
  )
}

export function Belegung({ pkgDe }: { pkgDe: Package }) {
  const lang = useLang()
  const t = T[lang]
  const mono = NUR_SEGELYACHT.has(pkgDe.id)
  const upgrade = pkgDe.priceBlocks[0]?.premium.find(a => a.name === 'Premium-Yacht-Upgrade')?.price ?? null
  return (
    <section id="belegung" className="dz-block" aria-labelledby="dz-bel-titel">
      <h2 id="dz-bel-titel"><PinselTitel text={t.belTitel} /></h2>
      <p className="dz-sub">{mono ? t.belTextMono : t.belText}</p>
      <table className="dz-tabelle">
        <thead><tr><th scope="col">{t.belTab[0]}</th><th scope="col">{t.belTab[1]}</th></tr></thead>
        <tbody>{(mono ? t.belZeilenMono : t.belZeilen).map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
      </table>
      <p className="dz-klein">{t.belPreis(upgrade, mono)}</p>
      <p className="dz-klein">{t.belKlein} <Link to={t.kabinenPfad}>{t.belKabinen}</Link>.</p>
    </section>
  )
}

export function Nebenkosten({ pkgDe, reinigung, proYacht = false, abgaben }: { pkgDe: Package; reinigung: number; proYacht?: boolean; abgaben?: string }) {
  const lang = useLang()
  const t = T[lang]
  const z = (name: string) => pkgDe.priceBlocks[0]?.zusatz.find(a => a.name === name)?.price ?? null
  return (
    <section className="dz-nk" aria-labelledby="dz-nk-titel">
      <h3 id="dz-nk-titel">{t.nkTitel}</h3>
      <div className="dz-nk-spalten">
        <div>
          <h4>{t.nkFix}</h4>
          <ul>{t.fix(reinigung, proYacht, z('Spritpauschale'), z('Comfort-Package'), z('Gebühren-Package')).concat(abgaben ?? []).map(x => <li key={x}>{x}</li>)}</ul>
        </div>
        <div>
          <h4>{t.nkOffen}</h4>
          <ul>{[t.offenSprit(!!z('Spritpauschale')), ...t.offen].map(x => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      <p className="dz-klein">{t.nkNicht}</p>
    </section>
  )
}

export function Storno({ pkgId }: { pkgId: string }) {
  const lang = useLang()
  const t = T[lang]
  return (
    <section className="dz-storno" aria-labelledby="dz-st-titel">
      <h3 id="dz-st-titel">{t.stTitel}</h3>
      <p className="dz-storno-kern">{t.stKern}</p>
      {t.st.map(x => <p key={x}>{NUR_SEGELYACHT.has(pkgId) ? x.replace(/§.*§/, '') : x.replaceAll('§', '')}</p>)}
      <p className="dz-klein">{t.stVers} <Link to={t.agbPfad}>{t.agb} »</Link></p>
    </section>
  )
}

export function UnterlagenHinweis() {
  return <p className="dz-unterlagen">{T[useLang()].unterlagen}</p>
}

/** Unternavigation: erscheint erst nach dem Einstieg, markiert den aktiven Abschnitt (Briefing Nr. 26/32). */
export function DirektSubnav({ ab, cta }: { ab: string; cta: React.ReactNode }) {
  const lang = useLang()
  const [an, setAn] = useState(false)
  const [aktiv, setAktiv] = useState<string>('')
  const [preisImBild, setPreisImBild] = useState(false)
  useEffect(() => {
    let rahmen = 0
    const messen = () => {
      rahmen = 0
      const hero = document.querySelector('.pl-hero')
      setAn(!!hero && hero.getBoundingClientRect().bottom < 90)
      // aktiver Abschnitt: der letzte, dessen Oberkante über der Leiste liegt
      let akt = ''
      for (const a of DIREKT_ABSCHNITTE) {
        const el = document.getElementById(a.id)
        if (el && el.getBoundingClientRect().top < 170) akt = a.id
      }
      setAktiv(akt)
      // Nr. 26: höchstens ein Preis im Bild, also Leistenpreis aus bei Terminleiste und Preisbereich
      const mitPreis = [document.querySelector('.pv-termine'), document.getElementById('preise')]
      setPreisImBild(mitPreis.some(el => { const p = el?.getBoundingClientRect(); return !!p && p.top < window.innerHeight && p.bottom > 0 }))
    }
    // höchstens eine Messung pro Bild
    const pruefen = () => { if (!rahmen) rahmen = requestAnimationFrame(messen) }
    messen()
    window.addEventListener('scroll', pruefen, { passive: true })
    window.addEventListener('resize', pruefen)
    return () => { cancelAnimationFrame(rahmen); window.removeEventListener('scroll', pruefen); window.removeEventListener('resize', pruefen) }
  }, [])
  // aktiven Reiter am Handy in den sichtbaren Bereich der Leiste schieben
  useEffect(() => {
    if (!aktiv) return
    const link = document.querySelector<HTMLElement>(`.dz-subnav a[href="#${aktiv}"]`)
    const leiste = link?.parentElement
    if (link && leiste) leiste.scrollTo({ left: link.offsetLeft - leiste.offsetLeft - 16, behavior: 'smooth' })
  }, [aktiv])
  return (
    <nav className={`dz-subnav${an ? ' an' : ''}`} aria-label={T[lang].subnav} inert={!an}>
      <div className="container dz-subnav-innen">
        <div className="dz-subnav-links">
          {DIREKT_ABSCHNITTE.map(a => (
            <a key={a.id} href={`#${a.id}`} className={aktiv === a.id ? 'aktiv' : undefined} aria-current={aktiv === a.id ? 'location' : undefined}>{a[lang]}</a>
          ))}
        </div>
        <span className="dz-subnav-preis" style={preisImBild ? { visibility: 'hidden' } : undefined}>{lang === 'en' ? 'from' : 'ab'} {preisText(ab, lang)}</span>
        {cta}
      </div>
    </nav>
  )
}
