import { useEffect, useState } from 'react'
import { preisText } from '../lib/preis'
import { useLang, type Lang } from '../i18n'
import { STAND_EVENT, WAHL_EVENT, zurStrecke, type BuchungsStand, type TerminWahl } from '../lib/direktbuchung'
import { HeadsetIcon, KapitaenIcon, MuenzeIcon, SchlossIcon } from './Icons'
import { ladeKalender, type Kalender } from '../lib/planyo'

// Bausteine der Package-Vorlage mit Direktbuchung (Konzept Block 1, Pos. 2.1):
// Vertrauensleiste, Buchungskarte (Desktop, läuft rechts mit) und Preisleiste (Handy, unten).
// Die Karte und die Leiste lesen den Stand der Buchungsstrecke mit (Ereignis aus Buchungsstrecke.tsx),
// rechnen selbst nichts und führen per Klick zur Strecke.

const T = {
  de: {
    ab: 'ab', pp: 'p. P.', tage: 'Tage', personen: 'Personen', gesamt: 'Gesamtpreis', gesamtAlle: (n: number) => `Gesamtpreis für alle ${n}`, anzahlung: 'Anzahlung',
    deineReise: 'Deine Reise', waehlen: 'Termine & Preise', weiter: 'Weiter zur Buchung', termine: 'Termine & Preise',
    planyo: 'Freie Termine und Preise live aus unserem Buchungssystem',
    v: [
      ['Nur 25 % Anzahlung', 'Rest bis 4 Wochen vor Reisebeginn'],
      ['Skipper inklusive', 'deutschsprachig, mit langjähriger Erfahrung'],
      ['Sichere Zahlung', 'Karte über Stripe oder Überweisung'],
      ['Persönliche Beratung', 'Mo–Fr 10–19 Uhr, Sa 13–17 Uhr'],
    ],
    tel: 'Anrufen', wa: 'WhatsApp',
    naechste: 'Nächste freie Termine', woche: '7 Tage', anfrage: 'Termine auf Anfrage', anfrageText: 'Gerade können wir keine freien Termine anzeigen. Schreib uns, wir finden einen Termin für euch.', anfrageKnopf: 'Unverbindlich anfragen', alle: 'Alle Termine', laedt: 'Termine werden geladen …', plaetze: (n: number) => `noch ${n} Plätze`,
  },
  en: {
    ab: 'from', pp: 'p. p.', tage: 'days', personen: 'people', gesamt: 'Total', gesamtAlle: (n: number) => `Total for all ${n}`, anzahlung: 'Deposit',
    deineReise: 'Your trip', waehlen: 'Dates & prices', weiter: 'Continue booking', termine: 'Dates & prices',
    planyo: 'Available dates and prices live from our booking system',
    v: [
      ['Only 25 % deposit', 'balance due 4 weeks before departure'],
      ['Skipper included', 'experienced, RYA-level YACHT-HOLIDAY skipper'],
      ['Secure payment', 'card via Stripe or bank transfer'],
      ['Personal advice', 'Mon–Fri 10am–7pm, Sat 1–5pm (CET)'],
    ],
    tel: 'Call', wa: 'WhatsApp',
    naechste: 'Next available dates', woche: '7 days', anfrage: 'Dates on request', anfrageText: 'We can’t show available dates right now. Drop us a line and we’ll find dates for you.', anfrageKnopf: 'Ask without obligation', alle: 'All dates', laedt: 'Loading dates …', plaetze: (n: number) => `${n} places left`,
  },
}

const eur = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'de-AT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
const kurz = (s: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z'))

function useBuchungsStand(pkg: string): BuchungsStand | null {
  const [stand, setStand] = useState<BuchungsStand | null>(null)
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<BuchungsStand>).detail
      if (d?.pkg === pkg) setStand(d)
    }
    window.addEventListener(STAND_EVENT, on)
    return () => window.removeEventListener(STAND_EVENT, on)
  }, [pkg])
  return stand
}

// Reihenfolge wie in T.v: Anzahlung, Skipper, Zahlung, Beratung
const V_ICONS = [MuenzeIcon, KapitaenIcon, SchlossIcon, HeadsetIcon]

export function Vertrauen({ variante = 'leiste' }: { variante?: 'leiste' | 'liste' }) {
  const t = T[useLang()]
  return (
    <ul className={`pv-vertrauen ${variante}`}>
      {t.v.map(([titel, text], i) => {
        const Icon = V_ICONS[i]
        return (
        <li key={titel}><span className="pv-haken"><Icon size={20} aria-hidden="true" /></span><span><strong>{titel}</strong><small>{text}</small></span></li>
        )
      })}
    </ul>
  )
}

export function Kontaktwege() {
  const t = T[useLang()]
  return (
    <div className="pv-kontakt">
      <a href="tel:+4319971582">{t.tel}: +43 1 997 15 82</a>
      <a href="https://wa.me/436602652481" target="_blank" rel="noopener noreferrer">{t.wa}</a>
    </div>
  )
}

/** Desktop: Buchungskarte in der rechten Spalte, klebt beim Scrollen. */
export function BuchungsKarte({ pkg, ab }: { pkg: string; ab: string }) {
  const lang = useLang()
  const t = T[lang]
  const s = useBuchungsStand(pkg)
  const gewaehlt = !!s?.start
  return (
    <aside className="pv-karte" aria-label={t.deineReise}>
      <div className="pv-karte-kopf">
        {gewaehlt && s ? (
          <>
            <p className="pv-karte-termin">{kurz(s.start!, lang)} – {kurz(s.ende!, lang)} · {s.dauer} {t.tage} · {s.personen} {t.personen}</p>
            <div className="pv-karte-zeile"><span>{s.personen > 1 ? t.gesamtAlle(s.personen) : t.gesamt}</span><strong>{s.gesamt !== null ? eur(s.gesamt, lang) : '…'}</strong></div>
            {s.anzahlung !== null && <div className="pv-karte-zeile klein"><span>{t.anzahlung} 25 %</span><span>{eur(s.anzahlung, lang)}</span></div>}
          </>
        ) : (
          <>
            <p className="pv-karte-termin">{t.deineReise}</p>
            <p className="pv-karte-ab"><small>{t.ab}</small> {preisText(ab, lang)} <small>{t.pp}</small></p>
            <p className="pv-karte-hinweis">{t.planyo}</p>
          </>
        )}
        <button type="button" className="btn btn-gold pv-karte-knopf" onClick={zurStrecke}>{gewaehlt ? t.weiter : t.waehlen}</button>
      </div>
      <Vertrauen variante="liste" />
      <Kontaktwege />
    </aside>
  )
}

/** Handy: Preisleiste unten, sobald die Strecke nicht im Bild ist. */
export function BuchungsLeiste({ pkg, ab }: { pkg: string; ab: string }) {
  const lang = useLang()
  const t = T[lang]
  const s = useBuchungsStand(pkg)
  const [sichtbar, setSichtbar] = useState(false)
  useEffect(() => {
    const pruefen = () => {
      // Direktseite: ganzer Abschnitt „Preise & Leistungen“, damit nie zwei Preise gleichzeitig sichtbar sind (Briefing Nr. 26)
      const el = document.querySelector('.dz-seite #preise') || document.getElementById('buchen')
      if (!el) return setSichtbar(false)
      const r = el.getBoundingClientRect()
      const hero = document.querySelector('.pl-hero')
      const nachHero = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 320
      setSichtbar(nachHero && (r.bottom < 0 || r.top > window.innerHeight))
    }
    pruefen()
    window.addEventListener('scroll', pruefen, { passive: true })
    window.addEventListener('resize', pruefen)
    return () => { window.removeEventListener('scroll', pruefen); window.removeEventListener('resize', pruefen) }
  }, [])
  useEffect(() => {
    document.body.classList.toggle('pv-leiste-an', sichtbar)
    return () => document.body.classList.remove('pv-leiste-an')
  }, [sichtbar])
  const gewaehlt = !!s?.start
  return (
    <div className={`pv-leiste${sichtbar ? ' an' : ''}`} aria-hidden={!sichtbar}>
      <div>
        {gewaehlt && s ? (
          <><small>{s.personen > 1 ? t.gesamtAlle(s.personen) : t.gesamt} · {s.dauer} {t.tage}</small><strong>{s.gesamt !== null ? eur(s.gesamt, lang) : '…'}</strong></>
        ) : (
          <><small>{t.ab}</small><strong>{preisText(ab, lang)} <small>{t.pp}</small></strong></>
        )}
      </div>
      <button type="button" className="btn btn-gold" tabIndex={sichtbar ? 0 : -1} onClick={zurStrecke}>{gewaehlt ? t.weiter : t.termine}</button>
    </div>
  )
}

const wt = (s: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z'))

/** Oben auf der Seite: die nächsten buchbaren 7-Tage-Termine mit Preis aus Planyo. Klick übernimmt den Termin in die Strecke. */
export function NaechsteTermine({ pkg, ohneErsatz = false }: { pkg: string; ohneErsatz?: boolean }) {
  const lang = useLang()
  const t = T[lang]
  const [kal, setKal] = useState<Kalender | null>(null)
  const [fehler, setFehler] = useState(false)
  useEffect(() => {
    if (window.__PRERENDER__) return
    let aktiv = true
    ladeKalender(pkg, lang).then((k) => { if (aktiv) setKal(k) }).catch(() => { if (aktiv) setFehler(true) })
    return () => { aktiv = false }
  }, [pkg, lang])
  const heute = new Date().toISOString().slice(0, 10)
  const termine = kal
    ? Object.keys(kal.tage).sort().filter((d) => d > heute && (kal.tage[d][7]?.frei ?? 0) > 0).slice(0, 4)
    : []
  const waehle = (start: string) => {
    window.dispatchEvent(new CustomEvent<TerminWahl>(WAHL_EVENT, { detail: { pkg, start, dauer: 7 } }))
    requestAnimationFrame(zurStrecke)
  }
  // Briefing Nr. 2: lädt das Buchungsmodul keine Termine, steht ein Hinweis mit Kontaktweg statt einer Lücke
  if (fehler || (kal && termine.length === 0)) {
    // Steht die Buchungsstrecke direkt darunter, zeigt sie den Hinweis selbst (nicht doppelt)
    if (ohneErsatz) return null
    return (
      <div className="pv-termine pv-termine-anfrage" data-track-visible="dates_on_request">
        <p>{t.anfrage}</p>
        <span style={{ color: 'var(--gray)', fontSize: '0.88rem', flex: '1 1 260px' }}>{t.anfrageText}</span>
        <a href="#kontakt" className="btn btn-primary">{t.anfrageKnopf}</a>
        <Kontaktwege />
      </div>
    )
  }
  return (
    <div className="pv-termine" data-track-visible="next_dates">
      <p className="pv-termine-titel">{t.naechste} <span>· {t.woche}, {t.pp}</span></p>
      <div className="pv-termine-liste">
        {!kal && <span className="pv-termine-laedt">{t.laedt}</span>}
        {termine.map((d) => {
          const k = kal!.tage[d][7]!
          return (
            <button key={d} type="button" className="pv-termin" onClick={() => waehle(d)}>
              <strong>{wt(d, lang)}</strong>
              <span>{eur(k.preis, lang)}</span>
              {k.frei <= 4 && <em>{t.plaetze(k.frei)}</em>}
            </button>
          )
        })}
        {kal && <button type="button" className="pv-termin alle" onClick={zurStrecke}>{t.alle} →</button>}
      </div>
    </div>
  )
}

/** Kleiner Hinweis „Nächster freier Termin“ für Package-Karten (Startseite). Lädt den Kalender erst, wenn die Karte ins Bild kommt. */
export function NaechsterTermin({ pkg }: { pkg: string }) {
  const lang = useLang()
  const [an, setAn] = useState(false)
  const [kal, setKal] = useState<Kalender | null>(null)
  const [fehler, setFehler] = useState(false)
  const [el, setEl] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!el || window.__PRERENDER__) return
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setAn(true); io.disconnect() } }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [el])
  useEffect(() => {
    if (!an) return
    let aktiv = true
    ladeKalender(pkg, lang).then((k) => { if (aktiv) setKal(k) }).catch(() => { if (aktiv) setFehler(true) })
    return () => { aktiv = false }
  }, [an, pkg, lang])
  const heute = new Date().toISOString().slice(0, 10)
  const d = kal ? Object.keys(kal.tage).sort().find((x) => x > heute && (kal.tage[x][7]?.frei ?? 0) > 0) : undefined
  const k = d ? kal!.tage[d][7]! : null
  return (
    <p ref={setEl} className="pv-naechster" aria-live="polite">
      {k && d ? (
        <>
          <span>{lang === 'en' ? 'Next available' : 'Nächster freier Termin'}</span>{' '}
          <strong>{kurz(d, lang)}</strong> · {T[lang].ab} {eur(k.preis, lang)} {T[lang].pp}
        </>
      ) : (!fehler && kal) ? <span>{T[lang].anfrage}</span> : ' '}
    </p>
  )
}
