import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from '../router'
import { useLang, MAIL } from '../i18n'
import { sendForm } from '../lib/sendForm'
import RecaptchaHinweis from './RecaptchaHinweis'
import { CABIN_OFFERS, TRIP_OPTIONS, isPast } from '../data/cabinOffers'

/**
 * Anfrageformular fuer Kojen und Kabinen (Uebersicht /kabinen und Toernseiten). Der Formularname "kabinen-buchung" bleibt
 * unveraendert (GA4 generate_lead, Google Ads). Voreingestellt ist die unverbindliche Anfrage: Pflicht sind dann nur Reise,
 * Name und E-Mail. Adresse, Zahlungsart und AGB erscheinen erst bei "verbindlich buchen".
 */
const T = {
  de: {
    mode: 'Was möchtest du?', ask: 'Unverbindlich anfragen', askSub: 'Wir melden uns mit allen Infos.', book: 'Verbindlich buchen', bookSub: 'Mit Adresse und Zahlungsart.',
    trip: 'Reise *', choose: 'Bitte wählen …', pax: 'Personen *', name: 'Vor- und Nachname *', mail: 'E-Mail *',
    tel: 'Telefon', optional: '(freiwillig)', street: 'Straße und Hausnummer *', zip: 'PLZ *', city: 'Ort *', pay: 'Zahlungsart *', payOpts: ['Überweisung', 'Kreditkarte'],
    notes: 'Nachricht', agb1: 'Ich habe die ', agb: 'AGB', agb2: ' gelesen und buche verbindlich.', agbTo: '/agb',
    sendAsk: 'Anfrage senden', sendBook: 'Verbindlich buchen', sending: 'wird gesendet …',
    thanks: 'Vielen Dank!', okAsk: 'Deine Anfrage ist bei uns angekommen. Wir melden uns so schnell wie möglich bei dir.', okBook: 'Deine Buchung ist bei uns angekommen. Wir melden uns so schnell wie möglich bei dir.',
    fail: `Deine Anfrage konnte nicht gesendet werden. Bitte versuch es noch einmal oder schreib an ${MAIL.de}.`,
  },
  en: {
    mode: 'What would you like to do?', ask: 'Ask without obligation', askSub: 'We get back to you with all the details.', book: 'Make a binding booking', bookSub: 'With address and payment method.',
    trip: 'Trip *', choose: 'Please choose …', pax: 'Guests *', name: 'Full name *', mail: 'Email *',
    tel: 'Phone', optional: '(optional)', street: 'Street address *', zip: 'ZIP / postcode *', city: 'City *', pay: 'Payment method *', payOpts: ['Bank transfer', 'Credit card'],
    notes: 'Message', agb1: 'I have read the ', agb: 'terms & conditions', agb2: ' and make a binding booking.', agbTo: '/en/terms',
    sendAsk: 'Send request', sendBook: 'Book now', sending: 'sending …',
    thanks: 'Thank you!', okAsk: 'We have received your request and will get back to you as soon as possible.', okBook: 'We have received your booking and will get back to you as soon as possible.',
    fail: `Your request could not be sent. Please try again or email us at ${MAIL.en}.`,
  },
}

/** `reise`/`onReise`: Auswahl liegt bei der Seite, damit die Angebotskarten sie vorbelegen koennen */
export default function CabinRequestForm({ reise, onReise }: { reise: string; onReise: (v: string) => void }) {
  const lang = useLang()
  const s = T[lang]
  const [f, setF] = useState({ personen: '1', name: '', email: '', telefon: '', adresse: '', plz: '', ort: '', anmerkungen: '', zahlungsart: s.payOpts[0] })
  const [modus, setModus] = useState<'anfrage' | 'buchen'>('anfrage')
  const [agb, setAgb] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const doneRef = useRef<HTMLDivElement>(null)
  const set = (k: keyof typeof f, v: string) => setF(o => ({ ...o, [k]: v }))
  const book = modus === 'buchen'

  useEffect(() => {
    if (state === 'sent') { doneRef.current?.focus({ preventScroll: true }); doneRef.current?.scrollIntoView({ block: 'center' }) }
  }, [state])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    const { personen, name, email, telefon, anmerkungen, adresse, plz, ort, zahlungsart } = f
    const ok = await sendForm('kabinen-buchung', {
      reise, personen, name, email, telefon, anmerkungen, modus,
      ...(book ? { adresse, plz, ort, zahlungsart } : {}),
    })
    setState(ok ? 'sent' : 'failed')
  }

  if (state === 'sent') {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="crf-done">
        <h3>{s.thanks}</h3>
        <p>{book ? s.okBook : s.okAsk}</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} data-form-name="kabinen-buchung" className="crf">
      <fieldset>
        <legend>{s.mode}</legend>
        <div className="crf-modes">
          {([['anfrage', s.ask, s.askSub], ['buchen', s.book, s.bookSub]] as const).map(([v, t, sub]) => (
            <label key={v} className={modus === v ? 'on' : undefined}>
              <input type="radio" name="modus" value={v} checked={modus === v} onChange={() => setModus(v)} />
              <span><b>{t}</b><small>{sub}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="crf-row crf-21">
        <div>
          <label htmlFor="kab-reise">{s.trip}</label>
          <select id="kab-reise" required name="reise" value={reise} onChange={e => onReise(e.target.value)}>
            <option value="">{s.choose}</option>
            {Object.entries(TRIP_OPTIONS[lang]).filter(([id]) => !(id in CABIN_OFFERS && isPast(CABIN_OFFERS[id as keyof typeof CABIN_OFFERS]))).map(([, o]) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="kab-personen">{s.pax}</label>
          <select id="kab-personen" required name="personen" value={f.personen} onChange={e => set('personen', e.target.value)}>
            {['1', '2', '3', '4'].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <div className="crf-row">
        <div><label htmlFor="kab-name">{s.name}</label><input id="kab-name" required name="name" autoComplete="name" value={f.name} onChange={e => set('name', e.target.value)} /></div>
        <div><label htmlFor="kab-email">{s.mail}</label><input id="kab-email" required type="email" name="email" autoComplete="email" value={f.email} onChange={e => set('email', e.target.value)} /></div>
      </div>
      <div><label htmlFor="kab-telefon">{s.tel} <span>{s.optional}</span></label><input id="kab-telefon" type="tel" name="telefon" autoComplete="tel" value={f.telefon} onChange={e => set('telefon', e.target.value)} /></div>
      {book && (
        <>
          <div><label htmlFor="kab-adresse">{s.street}</label><input id="kab-adresse" required name="adresse" autoComplete="street-address" value={f.adresse} onChange={e => set('adresse', e.target.value)} /></div>
          <div className="crf-row crf-12">
            <div><label htmlFor="kab-plz">{s.zip}</label><input id="kab-plz" required name="plz" autoComplete="postal-code" value={f.plz} onChange={e => set('plz', e.target.value)} /></div>
            <div><label htmlFor="kab-ort">{s.city}</label><input id="kab-ort" required name="ort" autoComplete="address-level2" value={f.ort} onChange={e => set('ort', e.target.value)} /></div>
          </div>
          <fieldset>
            <legend>{s.pay}</legend>
            <div className="crf-pay">
              {s.payOpts.map(z => <label key={z}><input type="radio" name="zahlungsart" value={z} checked={f.zahlungsart === z} onChange={() => set('zahlungsart', z)} /> {z}</label>)}
            </div>
          </fieldset>
        </>
      )}
      <div><label htmlFor="kab-anmerkungen">{s.notes} <span>{s.optional}</span></label><textarea id="kab-anmerkungen" name="anmerkungen" rows={3} value={f.anmerkungen} onChange={e => set('anmerkungen', e.target.value)} /></div>
      {book && (
        <label className="crf-agb"><input type="checkbox" required checked={agb} onChange={e => setAgb(e.target.checked)} /><span>{s.agb1}<Link to={s.agbTo}>{s.agb}</Link>{s.agb2}</span></label>
      )}
      {state === 'failed' && <p role="alert" className="crf-fail">{s.fail}</p>}
      <button type="submit" disabled={state === 'sending'} className="btn btn-primary">{state === 'sending' ? s.sending : book ? s.sendBook : s.sendAsk}</button>
      <RecaptchaHinweis align="left" />
    </form>
  )
}
