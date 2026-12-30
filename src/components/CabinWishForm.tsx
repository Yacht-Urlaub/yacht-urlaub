import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLang, MAIL } from '../i18n'
import { sendForm } from '../lib/sendForm'
import RecaptchaHinweis from './RecaptchaHinweis'

/** Kurzformular "Kein passender Termin?": Revier, Zeitraum, Personen, E-Mail. Formularname kabinen-wunschtermin (generate_lead). */
const T = {
  de: {
    area: 'Revier', areas: ['Egal, Hauptsache segeln', 'Kroatien', 'Griechenland', 'Türkei', 'Balearen', 'Kanaren', 'Karibik', 'Seychellen', 'Thailand'],
    when: 'Zeitraum *', ph: 'z. B. Juli oder August 2027', pax: 'Personen', mail: 'E-Mail *', send: 'Wunschtermin senden', sending: 'wird gesendet …',
    ok: 'Danke, dein Wunschtermin ist bei uns angekommen. Wir melden uns bei dir.', fail: `Das hat nicht geklappt. Bitte versuch es noch einmal oder schreib an ${MAIL.de}.`,
  },
  en: {
    area: 'Sailing area', areas: ['Open to anything', 'Croatia', 'Greece', 'Turkey', 'Balearic Islands', 'Canary Islands', 'Caribbean', 'Seychelles', 'Thailand'],
    when: 'When *', ph: 'e.g. July or August 2027', pax: 'Guests', mail: 'Email *', send: 'Send my dates', sending: 'sending …',
    ok: 'Thank you, we have received your dates and will get back to you.', fail: `That did not work. Please try again or email us at ${MAIL.en}.`,
  },
}

/** area: vorausgewaehltes Revier (Toernseiten ohne buchbaren Termin) */
export default function CabinWishForm({ area }: { area?: string }) {
  const lang = useLang()
  const s = T[lang]
  const [f, setF] = useState({ revier: area && s.areas.includes(area) ? area : s.areas[0], zeitraum: '', personen: '1', email: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const set = (k: keyof typeof f, v: string) => setF(o => ({ ...o, [k]: v }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setState(await sendForm('kabinen-wunschtermin', f) ? 'sent' : 'failed')
  }

  if (state === 'sent') return <div role="status" className="crf-done"><p>{s.ok}</p></div>
  return (
    <form onSubmit={submit} data-form-name="kabinen-wunschtermin" className="crf">
      <div className="crf-row">
        <div><label htmlFor="kw-revier">{s.area}</label><select id="kw-revier" name="revier" value={f.revier} onChange={e => set('revier', e.target.value)}>{s.areas.map(a => <option key={a}>{a}</option>)}</select></div>
        <div><label htmlFor="kw-zeitraum">{s.when}</label><input id="kw-zeitraum" required name="zeitraum" placeholder={s.ph} value={f.zeitraum} onChange={e => set('zeitraum', e.target.value)} /></div>
      </div>
      <div className="crf-row">
        <div><label htmlFor="kw-personen">{s.pax}</label><select id="kw-personen" name="personen" value={f.personen} onChange={e => set('personen', e.target.value)}>{['1', '2', '3', '4', '5+'].map(n => <option key={n}>{n}</option>)}</select></div>
        <div><label htmlFor="kw-email">{s.mail}</label><input id="kw-email" required type="email" name="email" autoComplete="email" value={f.email} onChange={e => set('email', e.target.value)} /></div>
      </div>
      {state === 'failed' && <p role="alert" className="crf-fail">{s.fail}</p>}
      <button type="submit" disabled={state === 'sending'} className="btn btn-primary">{state === 'sending' ? s.sending : s.send}</button>
      <RecaptchaHinweis align="left" />
    </form>
  )
}
