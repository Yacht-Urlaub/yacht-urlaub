import PinselTitel from './PinselTitel'
import { useEffect, useState } from 'react'
import { Link } from '../router'
import { useLang } from '../i18n'
import type { Package, DetailSection } from './Packages'
import { faqsDe } from '../data/faqDe'
import { faqsEn } from '../data/faqEn'
import { reviews } from '../data/reviews'
import { RECHNER_EVENT, STAND_EVENT, type BuchungsStand, type RechnerWahl } from '../lib/direktbuchung'
import { ABGABEN, ENDREINIGUNG, PACKAGE_BEWERTUNG } from '../data/packageLanding'
import { WhatsAppIcon } from './Icons'

// Bausteine der Package-Landingpages (Conversion-Runde 14.12.2026, „Paket A“):
// Bewertung unter den Gründen, Reiseverlauf als Stationen, „Was kostet meine Woche wirklich?“, „So einfach geht's“,
// Fragen & Antworten und der kleine Zweitweg „Frage per WhatsApp“. Alle Zahlen und Antworten kommen aus vorhandenen
// Daten (Package-Hinweise und -Zusatzpakete, FAQ-Seite, Google-Rezensionen); nichts davon wird hier neu behauptet.

const WA = 'https://wa.me/436602652481'
function waLink(lang: 'de' | 'en', titel: string) {
  const text = lang === 'en' ? `Hello, I have a question about "${titel}":` : `Hallo, ich habe eine Frage zum Package „${titel}“:`
  return `${WA}?text=${encodeURIComponent(text)}`
}

// Zusatzpakete des Rechners → Namen der Extras in Planyo (netlify/lib/packages.mjs)
const PLANYO_ID: Record<string, string> = { Spritpauschale: 'Spritpauschale', 'Comfort-Package': 'Comfort_Package', 'Gebühren-Package': 'Geb__hren_Package', 'Premium-Yacht-Upgrade': 'Premium_Yacht_Upgrade', 'Bord-Service': 'Bord_Service' }
const tagText = (iso: string, lang: 'de' | 'en') =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'))
const eurTsd = (x: number, lang: 'de' | 'en') => lang === 'en' ? `€${Math.round(x).toLocaleString('en-GB')}` : `€ ${Math.round(x).toLocaleString('de-DE')}`

const T = {
  de: {
    google: 'Google-Rezension', mehr: 'Weiterlesen', weniger: 'Weniger', station: 'Station',
    verlauf: 'Deine Woche Station für Station', verlaufSub: 'So sieht die Route aus. Wind und Wetter bestimmen am Ende die Reihenfolge, dein Skipper plant jeden Tag mit euch.',
    kostenTitel: 'Was kostet meine Woche wirklich?',
    kostenSub: 'Grundpreis plus alles, was vor Ort dazukommt, pro Person gerechnet. Stell ein, wie viele ihr an Bord seid.',
    personen: 'Personen an Bord', grund: 'Grundpreis (Yacht + Skipper)', reinigung: 'Endreinigung',
    sprit: 'Sprit', spritPausch: 'Spritpauschale, vorab buchbar', spritFaq: 'Richtwert bei Segelyachten',
    liege: 'Liegegebühren', liegePausch: 'Gebühren-Package, vorab buchbar', liegeFaq: 'Marina, Hafen oder Bucht: ca. 0–120 € pro Nacht und Yacht, geteilt',
    proviant: 'Proviant & Essen', proviantFaq: 'je nach Crew, Richtwert', abgaben: 'Abgaben vor Ort',
    proYacht: (b: string) => `${b} pro Yacht, geteilt`, proPerson: 'pro Person',
    bis: (b: string) => `bis ${b}`, verbrauch: (b: string) => `mit viel Restaurant und Marina bis ${b}`,
    summe: 'Deine Woche, realistisch', pp: 'pro Person', bei: (n: number) => `bei ${n} Personen an Bord`,
    hinweis: 'Richtwerte aus den Hinweisen dieses Packages und unseren FAQ. Verbindlich ist der Preis bei der Buchung. Sprit, Liegegebühren und Proviant zahlt ihr gemeinsam über die Bordkassa, außer ihr bucht die Pauschalen. Nicht enthalten: Anreise, Ausflüge, lokale Abgaben und Trinkgeld.',
    katHinweis: 'Ab 9 Personen fahrt ihr auf einem Katamaran. Der Aufpreis ist hier noch nicht enthalten, du siehst ihn bei der Buchung.', katFix: 'Ab 9 Personen fahrt ihr auf einem Katamaran, das Upgrade ist eingerechnet.',
    kat: 'Aufpreis Katamaran', ab: (d: string) => `ab ${tagText(d, 'de')}`, verbunden: 'Deine Auswahl gilt gleich für die Buchung weiter unten.',
    optTitel: 'Was möchtet ihr dazubuchen?', rest: 'Sprit nach Verbrauch, Richtwert', zugebucht: 'zugebucht, pro Person',
    opt: { Spritpauschale: 'Spritpauschale', 'Comfort-Package': 'Comfort-Package (mit Endreinigung)', 'Gebühren-Package': 'Gebühren-Package (alle Anlegegebühren)', 'Premium-Yacht-Upgrade': 'Premium-Yacht-Upgrade', 'Bord-Service': 'Bord-Service', Einzelkabine: 'Einzelkabine', 'Katamaran-Upgrade': 'Katamaran-Upgrade' } as Record<string, string>,
    alleFaq: 'Alle Kosten im Detail (FAQ)', faqPfad: '/faq',
    schritteTitel: 'So einfach geht’s',
    schritte: (direkt: boolean): [string, string][] => [
      ['Termin wählen', direkt ? 'Freie Termine und Preise siehst du live im Kalender. Gebucht wird direkt online.' : 'Im Buchungskalender siehst du freie Termine und Preise und buchst direkt online.'],
      direkt ? ['25 % anzahlen', 'Mit der Anzahlung ist deine Reise fix. Der Rest ist 4 Wochen vor Reisebeginn fällig.']
        : ['Anzahlung leisten', 'Du bekommst die Bestätigung als Rechnung. Mit der ersten Zahlung (üblicherweise 25 %) ist deine Yacht fix gebucht.'],
      ['Vorbesprechung, dann an Bord', '2–3 Monate vor Reisebeginn bekommst du Packliste und alle Infos. Am Starttag übernehmt ihr mit eurem Skipper die Yacht.'],
    ],
    faqTitel: 'Fragen, die uns oft gestellt werden', zuZweit: 'Wir sind nur zu zweit oder allein. Geht das?',
    kleinDazu: (kabine: string | null) => `Ja. Gesegelt wird ab 4 Personen. Buchst du für 1 bis 3 Personen, werden weitere Mitreisende dazugebucht und ihr segelt gemeinsam.${kabine ? ` Wer eine Kabine für sich möchte, wählt die Einzelkabine (zzgl. € ${kabine},- pro Person).` : ''}`,
    kleinKabinen: (kat: boolean) => `Eine Yacht startet ab 4 Personen${kat ? ' (Katamaran ab 6)' : ''}. Allein oder zu zweit buchst du am besten einzelne Plätze über unsere Kabinenangebote.`,
    kabinenLink: 'Zu den Kabinenangeboten', kabinenPfad: '/kabinen',
    frage: 'Deine Frage ist nicht dabei?', frageWa: 'Schreib uns auf WhatsApp', frageKurz: 'Frage per WhatsApp',
  },
  en: {
    google: 'Google review, translated from German', mehr: 'Read more', weniger: 'Show less', station: 'Stop',
    verlauf: 'Your week, stop by stop', verlaufSub: 'This is the route. Wind and weather decide the final order; your skipper plans each day with you.',
    kostenTitel: 'What will my week really cost?',
    kostenSub: 'Base price plus everything that comes on top, per person. Set how many of you will be on board.',
    personen: 'People on board', grund: 'Base price (yacht + skipper)', reinigung: 'Final cleaning',
    sprit: 'Fuel', spritPausch: 'fuel flat rate, bookable in advance', spritFaq: 'guide value for sailing yachts',
    liege: 'Mooring fees', liegePausch: 'fees package, bookable in advance', liegeFaq: 'marina, harbour or bay: approx. €0–120 per night and yacht, shared',
    proviant: 'Provisions & food', proviantFaq: 'depends on the crew, guide value', abgaben: 'Local fees',
    proYacht: (b: string) => `${b} per yacht, shared`, proPerson: 'per person',
    bis: (b: string) => `up to ${b}`, verbrauch: (b: string) => `up to ${b} with lots of restaurants and marinas`,
    summe: 'Your week, realistically', pp: 'per person', bei: (n: number) => `with ${n} people on board`,
    hinweis: 'Guide values from this package’s notes and our FAQ. The price at booking is binding. Fuel, mooring fees and provisions are paid together from the onboard kitty unless you book the flat rates. Not included: travel, excursions, local taxes and tips.',
    katHinweis: 'From 9 people you sail on a catamaran. The surcharge is not included here yet; you will see it when you book.', katFix: 'From 9 people you sail on a catamaran; the upgrade is included in the calculation.',
    kat: 'Catamaran surcharge', ab: (d: string) => `from ${tagText(d, 'en')}`, verbunden: 'Your choices carry over to the booking below.',
    optTitel: 'What would you like to add?', rest: 'fuel by consumption, guide value', zugebucht: 'added, per person',
    opt: { Spritpauschale: 'Fuel flat rate', 'Comfort-Package': 'Comfort Package (with final cleaning)', 'Gebühren-Package': 'Fees package (all mooring fees)', 'Premium-Yacht-Upgrade': 'Premium yacht upgrade', 'Bord-Service': 'Onboard service', Einzelkabine: 'Single cabin', 'Katamaran-Upgrade': 'Catamaran upgrade' } as Record<string, string>,
    alleFaq: 'All costs in detail (FAQ)', faqPfad: '/en/faq',
    schritteTitel: 'It’s this easy',
    schritte: (direkt: boolean): [string, string][] => [
      ['Pick your dates', direkt ? 'See available dates and prices live in the calendar and book directly online.' : 'The booking calendar shows available dates and prices, and you book directly online.'],
      direkt ? ['Pay a 25% deposit', 'The deposit secures your trip. The balance is due 4 weeks before departure.']
        : ['Pay the deposit', 'You receive your confirmation as an invoice. With the first payment (usually 25%) your yacht is firmly booked.'],
      ['Briefing, then on board', '2–3 months before departure you get the packing list and all details. On day one you take over the yacht with your skipper.'],
    ],
    faqTitel: 'Questions we are often asked', zuZweit: 'There are only two of us, or I travel alone. Is that possible?',
    kleinDazu: (kabine: string | null) => `Yes. Trips run from 4 people. If you book for 1 to 3 people, further guests are added and you sail together.${kabine ? ` If you’d like a cabin to yourself, choose the single cabin (plus €${kabine} per person).` : ''}`,
    kleinKabinen: (kat: boolean) => `A yacht sails from 4 people${kat ? ' (catamaran from 6)' : ''}. Travelling alone or as a couple, it’s best to book individual berths via our cabin offers.`,
    kabinenLink: 'See cabin offers', kabinenPfad: '/en/cabin-offers',
    frage: 'Your question isn’t here?', frageWa: 'Message us on WhatsApp', frageKurz: 'Ask on WhatsApp',
  },
}

// ---------- Bewertung unter den drei Gründen ----------
function auszug(text: string, max = 260) {
  if (text.length <= max) return text
  const satz = text.slice(0, max).match(/^.*[.!?](?=\s)/s)
  return satz && satz[0].length > 120 ? satz[0] : `${text.slice(0, max).replace(/\s+\S*$/, '')} …`
}

export function PackageBewertung({ pkgId }: { pkgId: string }) {
  const lang = useLang()
  const r = reviews[PACKAGE_BEWERTUNG[pkgId] ?? 0]
  if (!r) return null
  return (
    <figure className="pl-zitat">
      <div className="pl-zitat-sterne" role="img" aria-label={lang === 'en' ? '5 out of 5 stars' : '5 von 5 Sternen'}>★★★★★</div>
      <blockquote>{lang === 'en' ? `“${auszug(r.textEn)}”` : `„${auszug(r.text)}“`}</blockquote>
      <figcaption>{lang === 'en' ? (r.nameEn ?? r.name) : r.name} · {T[lang].google}</figcaption>
    </figure>
  )
}

// ---------- Reiseverlauf als Stationen ----------
function Station({ nr, name, text }: { nr: number; name: string; text: string }) {
  const lang = useLang()
  const [offen, setOffen] = useState(false)
  const lang_ = text.length > 220
  return (
    <li className="pl-station">
      <span className="pl-station-nr" aria-hidden="true">{nr}</span>
      <div>
        <h4>{name}</h4>
        <p className={lang_ && !offen ? 'zu' : undefined}>{text}</p>
        {lang_ && (
          <button type="button" className="pl-station-mehr" aria-expanded={offen} onClick={() => setOffen(o => !o)}>
            {offen ? T[lang].weniger : T[lang].mehr}
          </button>
        )}
      </div>
    </li>
  )
}

// Karte zur Route über den Buchstaben in Überschrift („Route A1 …“) und Bildunterschrift („Route A (…)“, „Routes A & B (…)“)
const kartenBuchstabe = (h?: string) => /route\s+([A-Z])/i.exec(h ?? '')?.[1].toUpperCase()

export function Reiseverlauf({ sections, karten }: { sections: DetailSection[]; karten?: { src: string; caption: string }[] }) {
  const lang = useLang()
  const routen = sections.filter(s => s.stops.length > 1)
  const nurText = sections.filter(s => s.stops.length <= 1)
  // Griechenland: die Einsteigerroute A2 steht zuerst offen, sie passt für die meisten ersten Törns
  const [aktiv, setAktiv] = useState(() => Math.max(0, routen.findIndex(s => /\bA2\b/.test(s.heading ?? ''))))
  return (
    <>
      <p className="pl-verlauf-sub">{T[lang].verlaufSub}</p>
      {nurText.map((s, i) => (
        <div key={`t${i}`} style={{ marginBottom: '1.5rem' }}>
          {s.heading && <h3 className="pl-verlauf-h3">{s.heading}</h3>}
          {s.intro && <p className="pl-verlauf-intro">{s.intro}</p>}
          {s.stops.map(st => <Station key={st.name} nr={1} name={st.name} text={st.text} />)}
        </div>
      ))}
      {routen.length > 1 && (
        <div className="pl-routen-wahl" role="tablist">
          {routen.map((s, i) => (
            <button key={i} type="button" role="tab" aria-selected={aktiv === i} className={aktiv === i ? 'an' : undefined} onClick={() => setAktiv(i)}>
              {(s.heading ?? `Route ${i + 1}`).replace(/^Details zur /, '').replace(/^(Route details|Details for route) /i, 'Route ')}
              {/\b(A2|C)\b/.test(s.heading ?? '') && <small>{lang === 'en' ? 'for beginners' : 'für Einsteiger'}</small>}
            </button>
          ))}
        </div>
      )}
      {routen.map((s, i) => (
        // Alle Routen bleiben im HTML (Suchmaschinen, Snapshot); sichtbar ist nur die gewählte
        <div key={i} hidden={routen.length > 1 && aktiv !== i}>
          {s.heading && <h3 className="pl-verlauf-h3">{s.heading}</h3>}
          {karten?.filter(k => new RegExp(`\\b${kartenBuchstabe(s.heading) ?? '-'}\\b`).test(k.caption.split('(')[0])).map(k => (
            <figure key={k.src} className="pl-routen-karte">
              <img src={k.src} alt={k.caption} loading="lazy" decoding="async" />
              <figcaption>{k.caption}</figcaption>
            </figure>
          ))}
          {s.intro && <p className="pl-verlauf-intro">{s.intro}</p>}
          <ol className="pl-ablauf">
            {s.stops.map((st, j) => <Station key={j} nr={j + 1} name={st.name} text={st.text} />)}
          </ol>
        </div>
      ))}
    </>
  )
}

// ---------- Was kostet meine Woche wirklich? ----------
const rund = (n: number) => Math.round(n / 10) * 10
const eur = (n: number, lang: 'de' | 'en') => lang === 'en' ? `€${rund(n).toLocaleString('en-GB')}` : `€ ${rund(n).toLocaleString('de-DE')}`

// direkt (Dalmatien): Zusatzpakete per Häkchen, die Summe rechnet mit (Briefing Nr. 31), und kein Absprung auf die FAQ-Seite (Nr. 41)
export function KostenRechner({ pkgDe, ab, direkt = false, verbunden = direkt }: { pkgDe: Package; ab: string; direkt?: boolean; verbunden?: boolean }) {
  const lang = useLang()
  const t = T[lang]
  const [n, setN] = useState(6)
  const [opt, setOpt] = useState<string[]>(['Spritpauschale'])
  // Direktbuchung: Rechner und Buchungsstrecke zeigen dieselbe Auswahl (Wunsch Manuel, 29.12.2026). Bis zur ersten Wahl des Gastes
  // steht der Rechner auf seiner Vorgabe, danach folgt er der Buchung: Personen, Extras, Einzelkabine, Termin, Dauer und Katamaran.
  const [buchung, setBuchung] = useState<BuchungsStand | null>(null)
  useEffect(() => {
    if (!direkt) return
    const on = (e: Event) => {
      const s = (e as CustomEvent<BuchungsStand>).detail
      if (!s || s.pkg !== pkgDe.id || !s.gewaehlt) return
      setBuchung(s)
      setN(s.personen)
      setOpt([...Object.keys(PLANYO_ID).filter(k => s.extras.includes(PLANYO_ID[k])), ...(s.kabinen > 0 ? ['Einzelkabine'] : [])])
    }
    window.addEventListener(STAND_EVENT, on)
    return () => window.removeEventListener(STAND_EVENT, on)
  }, [direkt, pkgDe.id])
  const waehle = (personen: number, wahl: string[]) => {
    setN(personen); setOpt(wahl)
    if (!direkt) return
    const detail: RechnerWahl = { pkg: pkgDe.id, personen, extras: wahl.map(x => PLANYO_ID[x]).filter(Boolean), einzelkabine: wahl.includes('Einzelkabine') }
    window.dispatchEvent(new CustomEvent(RECHNER_EVENT, { detail }))
  }
  const termin = buchung?.start && buchung.grundpreis ? buchung : null
  const dauer = termin?.dauer ?? 7
  const f = dauer / 7 // Planyo rechnet Zusatzpakete anteilig je Woche, die Richtwerte ebenso
  const kat = termin?.katAufpreis ? termin.katAufpreis / termin.personen : null
  const basis = termin?.grundpreis ?? Number(String(ab).replace(/[^\d]/g, ''))
  const block = pkgDe.priceBlocks[0]
  if (!basis || !block) return null
  const addon = (name: string) => Number(block.zusatz.find(a => a.name === name)?.price ?? 0) || null
  const spritP = addon('Spritpauschale')
  const gebuehrP = addon('Gebühren-Package')
  const optionen = direkt ? [...block.zusatz, ...block.premium].filter(a => t.opt[a.name]) : []
  // Ab 9 Personen gibt es nur Katamarane (Tabelle „Wer ist an Bord?“): festen Aufpreis einrechnen (BVI), sonst darauf hinweisen
  const nurKat = n >= 9 && pkgDe.accommodations.some(a => /katamaran/i.test(a.title))
  const katFest = optionen.some(a => a.name === 'Katamaran-Upgrade')
  const gewaehlt = (name: string) => opt.includes(name) || (name === 'Katamaran-Upgrade' && nurKat)
  const an = (name: string) => optionen.some(a => a.name === name) && gewaehlt(name)
  const spritFix = spritP && (!direkt || an('Spritpauschale')) ? spritP : null
  const gebuehrFix = gebuehrP && (!direkt || an('Gebühren-Package')) ? gebuehrP : null
  const comfort = an('Comfort-Package')
  // Istrien: Comfort-Package enthält den Sprit, eine eigene Spritpauschale gibt es dort nicht
  const spritInkl = comfort && !spritP
  const abgaben = ABGABEN[pkgDe.id]
  const rein = ENDREINIGUNG[pkgDe.id] ?? { art: 'person', von: 20, bis: 40 }
  const zeilen: { label: string; info: string; von: number; bis: number }[] = [
    { label: t.grund, info: `${t.pp} · ${dauer} ${lang === 'en' ? 'days' : 'Tage'}${termin ? ` ${t.ab(termin.start!)}` : ''}`, von: basis, bis: basis },
    ...(kat ? [{ label: t.kat, info: t.pp, von: kat, bis: kat }] : []),
    ...(comfort ? [] : [rein.art === 'person'
      ? { label: t.reinigung, info: t.proPerson, von: rein.von, bis: rein.bis }
      : { label: t.reinigung, info: t.proYacht(`${rein.ab ? (lang === 'en' ? 'from ' : 'ab ') : ''}€ ${rein.von}`), von: rein.von / n, bis: rein.bis / n }]),
    ...(spritInkl ? [] : [spritFix ? { label: t.sprit, info: t.spritPausch, von: spritFix * f, bis: spritFix * f } : { label: t.sprit, info: direkt ? t.rest : t.spritFaq, von: 30 * f, bis: 60 * f }]),
    gebuehrFix ? { label: t.liege, info: t.liegePausch, von: gebuehrFix * f, bis: gebuehrFix * f } : { label: t.liege, info: t.liegeFaq, von: 0, bis: (120 * dauer) / n },
    ...(abgaben ? [{ label: t.abgaben, info: abgaben.kurz[lang], von: abgaben.von * f, bis: abgaben.bis * f }] : []),
    { label: t.proviant, info: t.proviantFaq, von: 150 * f, bis: 400 * f },
    ...optionen.filter(a => a.name !== 'Spritpauschale' && a.name !== 'Gebühren-Package' && gewaehlt(a.name)).map(a => ({ label: t.opt[a.name], info: t.zugebucht, von: Number(a.price) * f, bis: Number(a.price) * f })),
  ]
  const von = zeilen.reduce((s, z) => s + z.von, 0)
  const bis = zeilen.reduce((s, z) => s + z.bis, 0)
  return (
    <section className="pl-kosten" aria-labelledby="pl-kosten-titel" data-track-visible="cost_calculator">
      <h2 id="pl-kosten-titel"><PinselTitel text={t.kostenTitel} /></h2>
      <p className="pl-kosten-sub">{t.kostenSub}</p>
      <label className="pl-kosten-regler">
        <span>{t.personen}: <strong>{n}</strong></span>
        <input type="range" min={Math.min(4, n)} max={direkt ? Math.max(12, n) : 10} step={1} value={n} onChange={e => waehle(Number(e.target.value), opt)} />
      </label>
      {optionen.length > 0 && (
        <fieldset className="pl-kosten-opt">
          <legend>{t.optTitel}</legend>
          {optionen.map(a => (
            <label key={a.name}>
              <input type="checkbox" checked={gewaehlt(a.name)} disabled={a.name === 'Katamaran-Upgrade' && nurKat} onChange={() => waehle(n, opt.includes(a.name) ? opt.filter(x => x !== a.name) : [...opt, a.name])} />
              <span>{t.opt[a.name]}</span><strong>+ {eurTsd(Number(a.price) * f, lang)}</strong>
            </label>
          ))}
          {verbunden && <p className="pl-kosten-verbunden">{t.verbunden}</p>}
        </fieldset>
      )}
      {nurKat && !kat && <p className="pl-kosten-kat" role="status">{katFest ? t.katFix : t.katHinweis}</p>}
      <dl className="pl-kosten-liste">
        {zeilen.map(z => (
          <div key={z.label}>
            <dt>{z.label}<small>{z.info}</small></dt>
            <dd>{eur(z.von, lang)}{rund(z.von) !== rund(z.bis) && <small>{t.bis(eur(z.bis, lang))}</small>}</dd>
          </div>
        ))}
        <div className="summe">
          <dt>{t.summe}<small>{t.pp} · {t.bei(n)}</small></dt>
          <dd aria-live="polite">{lang === 'en' ? 'approx. ' : 'ca. '}{eur(von, lang)}{rund(von) !== rund(bis) && <small>{t.verbrauch(eur(bis, lang))}</small>}</dd>
        </div>
      </dl>
      <p className="pl-kosten-hinweis">{abgaben ? t.hinweis.replace(', lokale Abgaben', '').replace(', local taxes', '') : t.hinweis}{!direkt && <> <Link to={t.faqPfad}>{t.alleFaq} »</Link></>}</p>
    </section>
  )
}

// ---------- So einfach geht's ----------
export function SoEinfach({ direkt }: { direkt: boolean }) {
  const lang = useLang()
  const t = T[lang]
  return (
    <section className="pl-schritte" aria-labelledby="pl-schritte-titel">
      <h2 id="pl-schritte-titel"><PinselTitel text={t.schritteTitel} /></h2>
      <ol>
        {t.schritte(direkt).map(([titel, text], i) => (
          <li key={titel}><span aria-hidden="true">{i + 1}</span><h3>{titel}</h3><p>{text}</p></li>
        ))}
      </ol>
    </section>
  )
}

// ---------- Fragen & Antworten ----------
// Fragen von der FAQ-Seite (DE/EN gleiche Reihenfolge), gesucht über den deutschen Fragetext
const FAQ_AUSWAHL = [
  'Sind Segelkenntnisse erforderlich?',
  'Benötige ich einen Bootsführerschein?',
  'Was passiert bei Seekrankheit?',
  'Können Kinder mitreisen? Gibt es ein Mindestalter?',
  'Wie gehen wir bei schlechtem Wetter vor?',
  'Was ist eigentlich die Bordkassa?',
  'Was passiert, wenn ich meine Reise stornieren oder umbuchen muss?',
]
// Kleingruppen-Regel je Package, aus den Preis-Hinweisen (Packages.tsx, priceBlocks[0].notes)
const KLEIN: Record<string, { art: 'dazu' | 'kabinen'; kat?: boolean }> = {
  dalmatien: { art: 'dazu' }, kornaten: { art: 'dazu' }, istrien: { art: 'dazu' },
  griechenland: { art: 'kabinen', kat: true }, 'karibik-bvi': { art: 'kabinen', kat: true }, 'karibik-grenadinen': { art: 'kabinen', kat: true },
}

export function PackageFaq({ pkgDe, titel }: { pkgDe: Package; titel: string }) {
  const lang = useLang()
  const t = T[lang]
  const liste = lang === 'en' ? faqsEn : faqsDe
  const fragen = FAQ_AUSWAHL.map(q => faqsDe.findIndex(f => f.q === q)).filter(i => i >= 0).map(i => liste[i])
  const klein = KLEIN[pkgDe.id] ?? { art: 'kabinen' }
  const kabine = pkgDe.priceBlocks[0]?.premium.find(a => a.name === 'Einzelkabine')?.price ?? null
  return (
    <section id="fragen" className="pl-faq" aria-labelledby="pl-faq-titel">
      <h2 id="pl-faq-titel"><PinselTitel text={t.faqTitel} /></h2>
      <details>
        <summary>{t.zuZweit}</summary>
        <p>
          {klein.art === 'dazu' ? t.kleinDazu(kabine) : t.kleinKabinen(!!klein.kat)}
          {klein.art === 'kabinen' && <> <Link to={t.kabinenPfad}>{t.kabinenLink} »</Link></>}
        </p>
      </details>
      {fragen.map(f => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
      <p className="pl-faq-wa">
        {t.frage}{' '}
        <a href={waLink(lang, titel)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={16} style={{ verticalAlign: '-3px' }} /> {t.frageWa}</a>
      </p>
    </section>
  )
}

export function WaKurz({ titel, className }: { titel: string; className?: string }) {
  const lang = useLang()
  return (
    <a href={waLink(lang, titel)} target="_blank" rel="noopener noreferrer" className={className}>
      <WhatsAppIcon size={15} style={{ verticalAlign: '-3px', marginRight: '5px' }} />{T[lang].frageKurz}
    </a>
  )
}
