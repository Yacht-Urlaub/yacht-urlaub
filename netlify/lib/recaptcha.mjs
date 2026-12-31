// reCAPTCHA v3 auf dem Server prüfen (gleiche Logik wie in contact.mjs).
// Modus über RECAPTCHA_MODE: monitor (Vorgabe, nur protokollieren) oder enforce.

export const recaptchaErzwingen = () => process.env.RECAPTCHA_MODE === 'enforce'

export async function pruefeRecaptcha(token, remoteIp, host) {
  // Jede Domain hat ihr eigenes Schluesselpaar im Google-Konto. Der Browser
  // waehlt den Websiteschluessel nach Host (src/lib/recaptcha.ts), hier muss
  // derselbe Host denselben geheimen Schluessel treffen — sonst weist Google
  // das Token ab.
  const istEn = /(^|\.)yacht-holiday\.net$/.test(String(host || '').toLowerCase().split(':')[0])
  const secret = (istEn && process.env.RECAPTCHA_SECRET_EN) || process.env.RECAPTCHA_SECRET
  if (!secret) return { ok: true, grund: 'kein Schluessel hinterlegt' }
  if (!token) return { ok: false, grund: 'kein Token mitgeschickt' }

  const minScore = Number(process.env.RECAPTCHA_MIN_SCORE || '0.5')

  let body
  try {
    const params = new URLSearchParams({ secret, response: token })
    if (remoteIp) params.set('remoteip', remoteIp)
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    })
    body = await res.json()
  } catch (e) {
    // Google nicht erreichbar — das darf keine echte Anfrage kosten
    return { ok: true, grund: `Pruefung nicht moeglich: ${e?.message || e}` }
  }

  if (!body.success) {
    return { ok: false, grund: `abgelehnt: ${(body['error-codes'] || []).join(', ') || 'ohne Angabe'}` }
  }
  const score = typeof body.score === 'number' ? body.score : null
  if (score !== null && score < minScore) {
    return { ok: false, grund: `Score ${score} unter ${minScore}`, score }
  }
  return { ok: true, grund: 'bestanden', score, hostname: body.hostname }
}
