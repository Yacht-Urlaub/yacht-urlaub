/**
 * Absenden aller Formulare der Seite.
 *
 * Frueher gingen die meisten Formulare per POST auf "/" mit
 * data-netlify="true" an Netlify Forms. Das kann bei dieser Anwendung nicht
 * funktionieren: Netlify erkennt Formulare beim Build im statischen HTML,
 * hier werden sie aber erst zur Laufzeit von React erzeugt. Die Eingaben
 * landeten deshalb im Nichts — Netlify hatte kein einziges Formular
 * registriert.
 *
 * Alle Formulare laufen jetzt ueber dieselbe Netlify-Function, die per
 * Resend verschickt — derselbe Weg, den das Kontaktformular schon nutzte.
 * Und weil alles durch diese eine Stelle laeuft, haengt hier auch der
 * reCAPTCHA-Bot-Schutz: ein Token pro Absendevorgang, geprueft wird es
 * serverseitig.
 */
import { getRecaptchaToken } from './recaptcha'
import { langFromPath } from '../i18n'
import { trackEvent } from '../analytics'
import { setMetaNutzerdaten } from '../metaPixel'

export async function sendForm(
  formName: string,
  fields: Record<string, unknown>,
): Promise<boolean> {
  try {
    // langFromPath deckt beide Faelle ab: englische Domain und /en-Pfad
    const lang = typeof window === 'undefined' ? 'de' : langFromPath(window.location.pathname)
    const recaptchaToken = await getRecaptchaToken(formName, lang)
    const res = await fetch('/.netlify/functions/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // recaptchaState: Kennung "kommt aus unserem Formular". Ohne Token (Werbeblocker,
      // Netzausfall) meldet der Server eine abgewiesene Anfrage per Hinweismail an
      // uns — direkte Bot-Aufrufe der Function tragen sie nicht und bleiben stumm.
      body: JSON.stringify({ formName, ...fields, recaptchaToken, recaptchaState: recaptchaToken ? 'token' : 'unavailable' }),
    })
    // Schluesselereignis: erfolgreich abgesendete Anfrage (Kontakt, Kabine, Charter, ...)
    if (res.ok) {
      setMetaNutzerdaten(kontaktAus(fields)) // nur fuer die Meta Conversions API (gehasht), nie GA4
      trackEvent('generate_lead', { form_name: formName })
    }
    return res.ok
  } catch {
    return false
  }
}

// Kontaktfelder der verschiedenen Formulare (email/mail, telefon/phone/tel, vorname/nachname
// oder name) fuer die Conversions API. Nur Strings, keine Freitexte.
function kontaktAus(f: Record<string, unknown>) {
  const str = (...keys: string[]) => {
    for (const k of keys) { const v = f[k]; if (typeof v === 'string' && v.trim()) return v.trim() }
    return undefined
  }
  let fn = str('vorname', 'firstName')
  let ln = str('nachname', 'lastName')
  const name = str('name')
  if (!fn && !ln && name) {
    const teile = name.split(/\s+/)
    fn = teile[0]
    ln = teile.length > 1 ? teile[teile.length - 1] : undefined
  }
  const land = str('land', 'country')
  return { em: str('email', 'mail', 'e_mail'), ph: str('telefon', 'phone', 'tel'), fn, ln, country: land && /^[a-z]{2}$/i.test(land) ? land : undefined }
}
