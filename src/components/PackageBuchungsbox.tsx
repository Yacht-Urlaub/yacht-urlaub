import { useEffect, useState } from 'react'
import { useLang, type Lang } from '../i18n'
import { STAND_EVENT, zurStrecke, type BuchungsStand } from '../lib/direktbuchung'

// Bausteine der Package-Vorlage mit Direktbuchung (Konzept Block 1, Pos. 2.1):
// Vertrauensleiste, Buchungskarte (Desktop, läuft rechts mit) und Preisleiste (Handy, unten).
// Die Karte und die Leiste lesen den Stand der Buchungsstrecke mit (Ereignis aus Buchungsstrecke.tsx),
// rechnen selbst nichts und führen per Klick zur Strecke.

const T = {
  de: {
    ab: 'ab', pp: 'p. P.', tage: 'Tage', personen: 'Personen', gesamt: 'Gesamtpreis', anzahlung: 'Anzahlung',
    deineReise: 'Ihre Reise', waehlen: 'Termin wählen', weiter: 'Weiter zur Buchung', termine: 'Termine & Preise',
    planyo: 'Freie Termine und Preise live aus unserem Buchungssystem',
    v: [
      ['Nur 25 % Anzahlung', 'Rest bis 4 Wochen vor Reisebeginn'],
      ['Skipper inklusive', 'deutschsprachig, mit langjähriger Erfahrung'],
      ['Sichere Zahlung', 'Karte über Stripe oder Überweisung'],
      ['Persönliche Beratung', 'Mo–Fr 10–19 Uhr, Sa 13–17 Uhr'],
    ],
    tel: 'Anrufen', wa: 'WhatsApp',
  },
  en: {
    ab: 'from', pp: 'p. p.', tage: 'days', personen: 'people', gesamt: 'Total', anzahlung: 'Deposit',
    deineReise: 'Your trip', waehlen: 'Choose dates', weiter: 'Continue booking', termine: 'Dates & prices',
    planyo: 'Available dates and prices live from our booking system',
    v: [
      ['Only 25 % deposit', 'balance due 4 weeks before departure'],
      ['Skipper included', 'experienced, RYA-level YACHT-HOLIDAY skipper'],
      ['Secure payment', 'card via Stripe or bank transfer'],
      ['Personal advice', 'Mon–Fri 10am–7pm, Sat 1–5pm (CET)'],
    ],
    tel: 'Call', wa: 'WhatsApp',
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

const Haken = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
)

export function Vertrauen({ variante = 'leiste' }: { variante?: 'leiste' | 'liste' }) {
  const t = T[useLang()]
  return (
    <ul className={`pv-vertrauen ${variante}`}>
      {t.v.map(([titel, text]) => (
        <li key={titel}><span className="pv-haken"><Haken /></span><span><strong>{titel}</strong><small>{text}</small></span></li>
      ))}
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
            <div className="pv-karte-zeile"><span>{t.gesamt}</span><strong>{s.gesamt !== null ? eur(s.gesamt, lang) : '…'}</strong></div>
            {s.anzahlung !== null && <div className="pv-karte-zeile klein"><span>{t.anzahlung} 25 %</span><span>{eur(s.anzahlung, lang)}</span></div>}
          </>
        ) : (
          <>
            <p className="pv-karte-termin">{t.deineReise}</p>
            <p className="pv-karte-ab"><small>{t.ab}</small> € {ab},- <small>{t.pp}</small></p>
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
      const el = document.getElementById('buchen')
      if (!el) return setSichtbar(false)
      const r = el.getBoundingClientRect()
      setSichtbar(window.scrollY > 320 && (r.bottom < 0 || r.top > window.innerHeight))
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
  const gewaehlt = !!s?.start && s.gesamt !== null
  return (
    <div className={`pv-leiste${sichtbar ? ' an' : ''}`} aria-hidden={!sichtbar}>
      <div>
        {gewaehlt && s ? (
          <><small>{t.gesamt} · {s.dauer} {t.tage}</small><strong>{eur(s.gesamt!, lang)}</strong></>
        ) : (
          <><small>{t.ab}</small><strong>€ {ab},- <small>{t.pp}</small></strong></>
        )}
      </div>
      <button type="button" className="btn btn-gold" tabIndex={sichtbar ? 0 : -1} onClick={zurStrecke}>{gewaehlt ? t.weiter : t.termine}</button>
    </div>
  )
}
