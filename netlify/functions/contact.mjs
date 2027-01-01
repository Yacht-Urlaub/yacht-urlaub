// Netlify Function: alle Formulare der Seite → Resend
//
// Erwartet POST mit JSON. Pflicht sind eine E-Mail-Adresse und ein Name;
// alles Weitere ist frei. Die Formulare heissen ihre Felder unterschiedlich
// (name vs. vorname/nachname, phone vs. telefon, message vs. nachricht bzw.
// anmerkung/anmerkungen), deshalb werden die gaengigen Varianten hier
// zusammengefuehrt. Alle uebrigen Felder landen unveraendert in der Mail.
//
// Umgebung: RESEND_API_KEY (Pflicht), CONTACT_TO, RESEND_FROM, RESEND_FROM_EN,
//           RECAPTCHA_SECRET, RECAPTCHA_SECRET_EN, RECAPTCHA_MODE,
//           RECAPTCHA_MIN_SCORE.

const FORM_LABELS = {
  kontakt: 'Kontaktformular',
  anfrage: 'Anfrage-Formular (Seitenende)',
  urlaubsplaner: 'Urlaubsplaner',
  'kabinen-buchung': 'Kabinen-Buchung',
  'kabinen-wunschtermin': 'Mitsegeln: Wunschtermin',
  'sailaway-anfrage': 'Sail-Away-Anmeldung',
  'partner-anfrage': 'Reisebüro / Affiliate',
  'skipper-anfrage': 'Skipper- und Bord-Service',
  'charter-anfrage': 'Yacht-Charter-Anfrage',
  'crew-anfrage': 'Anfrage an die Crew',
  'porto-heli-buchung': 'Verbindliche Buchungsanfrage Porto Heli',
  'tuerkei-anfrage': 'Anfrage Segelreise Türkei',
  'kroatien-anfrage': 'Anfrage Segelurlaub Kroatien',
  'kanaren-anfrage': 'Anfrage Segelurlaub Kanaren',
  'griechenland-anfrage': 'Anfrage Segelurlaub Griechenland',
  'balearen-anfrage': 'Anfrage Segelurlaub Balearen',
  'jci-sailing-anfrage': 'JCI Sail Retreat 2027 (Landingpage, EN)',
  'yachtmodell-anfrage': 'Yachtmodell-Anfrage',
}

// Felder, die als Absenderangaben gelten und nicht noch einmal
// in der Feldliste auftauchen sollen
const NAME_KEYS = ['name', 'vorname', 'nachname']
const PHONE_KEYS = ['phone', 'telefon']
const MESSAGE_KEYS = ['message', 'nachricht', 'anmerkung', 'anmerkungen']
const CONSUMED = new Set([...NAME_KEYS, ...PHONE_KEYS, ...MESSAGE_KEYS, 'email', 'formName', 'form-name',
  // technisch, gehoert nicht in die Mail
  'recaptchaToken', 'recaptchaState'])

const LABELS = {
  destination: 'Destination', toerntyp: 'Törn-Typ', personen: 'Personen',
  datum_von: 'Reise von', datum_bis: 'Reise bis', yacht: 'Yacht',
  buchungsabsicht: 'Buchungsabsicht', gefunden: 'Gefunden über',
  kontaktart: 'Bevorzugter Kontakt', newsletter: 'Newsletter',
  reviere: 'Reviere', beginn: 'Beginn', dauer: 'Dauer (Tage)',
  buchung: 'Buchungsart', kommunikation: 'Kommunikation',
  geburtsjahr: 'Geburtsjahr', erfahren: 'Aufmerksam geworden durch',
  reise: 'Reise', adresse: 'Adresse', plz: 'PLZ', ort: 'Ort',
  zahlungsart: 'Zahlungsart', modus: 'Modus', gruppe: 'Gruppe',
  getraenke: 'Getränke', yachtTyp: 'Yacht-Typ', kabinen: 'Kabinen',
  revier: 'Revier', alter: 'Alter', start: 'Start', ende: 'Ende',
  // Yachtmodell-Anfrage (skipperWunsch statt skipper: das Feld 'skipper' heisst bei Porto Heli Kosten)
  modell: 'Yachtmodell', werft: 'Werft', zeitraum: 'Zeitraum', skipperWunsch: 'Skipper', seite: 'Seite',
  // Porto-Heli-Buchung (Kalkulation nur intern)
  yachtIntern: 'Yacht (intern)', bookingManagerYachtId: 'Booking-Manager-Yacht-ID',
  von: 'Anreise (Freitag)', bis: 'Abreise (Freitag)', naechte: 'Nächte', gaeste: 'Gäste',
  endpreisKunde: 'Endpreis laut Website (EUR)', listenpreis: 'Listenpreis Charter (EUR)',
  rabattProzent: 'Rabatt (%)', charterNachRabatt: 'Charter nach Rabatt (EUR)',
  operationsFee: 'Nebenkosten / Operations-Fee (EUR)', skipper: 'Skipper (EUR)',
  rundung: 'Rundung (EUR)', preisstand: 'Preisstand', sprache: 'Sprache der Seite',
  // Tuerkei-Anfrage
  // JCI Sail Retreat 2027
  land: 'Land', lom: 'Local organisation (LOM)', jciBuchung: 'Buchung', jciPlaetze: 'Plätze (Kabine)', jciGruppe: 'Gruppengröße (Yacht)',
  jciHostess: 'Hostess', jciErfahrung: 'Segelerfahrung', jciTwinning: 'Twinning gewünscht', geschaetzterPreis: 'Geschätzte Summe',
  ausgangshafen: 'Ausgangshafen', crew: 'Crew', anreise: 'Anreise ab', reisedauer: 'Dauer', erwachsene: 'Erwachsene', kinder: 'Kinder',
}

/**
 * reCAPTCHA v3 pruefen.
 *
 * Rueckgabe: { ok, grund, score }. ok=false heisst "sieht nach Bot aus" —
 * ob daraus eine Ablehnung wird, entscheidet der Modus:
 *
 *   RECAPTCHA_MODE=monitor   (Vorgabe) nur protokollieren, nichts abweisen
 *   RECAPTCHA_MODE=enforce   abweisen
 *
 * Der Umweg ueber "monitor" ist Absicht: Wenn die beiden Domains im
 * Google-Konto nicht eingetragen sind, liefert der Browser gar kein Token
 * — mit sofortigem Abweisen waeren dann alle Anfragen weg, und zwar
 * unbemerkt. Erst nach dem Blick in die Funktionsprotokolle auf enforce
 * stellen.
 *
 * Ohne RECAPTCHA_SECRET passiert gar nichts; die Formulare laufen wie zuvor.
 */
async function pruefeRecaptcha(token, remoteIp, host) {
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

const pick = (data, keys) => {
  for (const k of keys) {
    const v = data?.[k]
    if (v !== undefined && v !== null && String(v).trim()) return String(v).trim()
  }
  return ''
}

const fmt = (v) => {
  if (Array.isArray(v)) return v.join(', ')
  if (typeof v === 'boolean') return v ? 'ja' : 'nein'
  return String(v)
}

// Absenderangaben und Mailtext aus den Formulardaten zusammenbauen
function composeMail(formKey, data) {
  const formLabel = FORM_LABELS[formKey] || formKey
  const email = pick(data, ['email'])
  // Das Kurzformular "Kein passender Termin?" (/kabinen) fragt keinen Namen ab: dort steht die E-Mail-Adresse an seiner Stelle
  const name = pick(data, ['name']) ||
    [pick(data, ['vorname']), pick(data, ['nachname'])].filter(Boolean).join(' ') ||
    (formKey === 'kabinen-wunschtermin' ? email : '')
  const phone = pick(data, PHONE_KEYS)
  const message = pick(data, MESSAGE_KEYS)

  const extras = Object.entries(data)
    .filter(([k, v]) => !CONSUMED.has(k) && v !== '' && v !== null && v !== undefined &&
      !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `${LABELS[k] || k}: ${fmt(v)}`)

  const lines = [
    `Formular: ${formLabel}`,
    '',
    `Name: ${name}`,
    `E-Mail: ${email}`,
    `Telefon: ${phone || '-'}`,
  ]
  if (extras.length) lines.push('', '--- Angaben aus dem Formular ---', ...extras)
  if (message) lines.push('', '--- Nachricht ---', message)
  return { formLabel, name, email, lines }
}

/**
 * Abgewiesene Anfrage melden (nur im Modus "enforce").
 *
 * Eine echte Interessentin mit blockiertem Google-Skript, nicht eingetragener
 * Domain oder zu niedrigem Score sieht nur eine Fehlermeldung — ohne Meldung
 * ginge die Anfrage unbemerkt verloren. Deshalb geht, wenn Name und gueltige
 * E-Mail vorliegen, eine Hinweismail mit allen Angaben an CONTACT_TO; der
 * Betreff beginnt mit "[ABGEWIESEN]" und laesst sich per Filter sortieren.
 * Fehler hier duerfen die Abweisung nicht verhindern.
 */
const HINWEIS_MAX = 5
const hinweise = [] // { t, email } der zuletzt gesendeten Hinweismails

async function meldeAbgewiesen(formKey, data, grund) {
  try {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) return
    const { formLabel, name, email, lines } = composeMail(formKey, data)
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return

    // Kein Postfach-Flut durch Bots:
    // 1) Nur Anfragen aus unserem eigenen Formular (traegt "recaptchaState",
    //    siehe src/lib/sendForm.ts). Direkte Aufrufe der Function bleiben stumm.
    if (!data.recaptchaState) {
      console.log(`[recaptcha] ${formKey}: keine Hinweismail (Aufruf nicht aus dem Formular)`)
      return
    }
    // 2) Hoechstens HINWEIS_MAX Mails pro Stunde je Function-Instanz, und je
    //    E-Mail-Adresse nur eine. (Der Zaehler lebt im Arbeitsspeicher der
    //    Instanz — Obergrenze gegen Fluten, kein exaktes Limit.)
    const jetzt = Date.now()
    while (hinweise.length && jetzt - hinweise[0].t > 3600_000) hinweise.shift()
    if (hinweise.length >= HINWEIS_MAX || hinweise.some(h => h.email === email.toLowerCase())) {
      console.log(`[recaptcha] ${formKey}: keine Hinweismail (Limit/Duplikat)`)
      return
    }
    hinweise.push({ t: jetzt, email: email.toLowerCase() })
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'Yacht-Urlaub Kontakt <kontakt@yacht-urlaub.net>',
        to: [process.env.CONTACT_TO || 'info@yacht-urlaub.net'],
        reply_to: email,
        subject: `[ABGEWIESEN] ${formLabel}: Anfrage von ${name}`,
        text: [
          'Diese Anfrage wurde von der Bot-Pruefung (reCAPTCHA) abgewiesen und NICHT als normale Anfrage zugestellt.',
          `Grund: ${grund}`,
          'Die Person hat auf der Website eine Fehlermeldung gesehen. Sieht die Anfrage echt aus, bitte direkt antworten (Antwort geht an die angegebene E-Mail-Adresse).',
          '',
          ...lines,
        ].join('\n'),
      }),
    })
    console.log(`[recaptcha] ${formKey}: Hinweismail ${res.ok ? 'gesendet' : `fehlgeschlagen (${res.status})`}`)
  } catch (e) {
    console.log(`[recaptcha] ${formKey}: Hinweismail nicht moeglich: ${e?.message || e}`)
  }
}

// ── Eingangsbestaetigung an den Kunden (nur Porto-Heli-Buchung) ──
// Kurze Mail: was wurde angefragt, und dass die Buchungsbestaetigung folgt.
// Interne Kalkulation und Booking-Manager-ID stehen bewusst NICHT darin.
const WOCHENTAG = { de: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }
const MONATE_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const datum = (iso, lang) => {
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return String(iso)
  const [y, m, t] = iso.split('-')
  return lang === 'en' ? `${WOCHENTAG.en[d.getUTCDay()]} ${+t} ${MONATE_EN[+m - 1]} ${y}` : `${WOCHENTAG.de[d.getUTCDay()]} ${t}.${m}.${y}`
}
const euro = (n, lang) =>
  Number.isFinite(Number(n)) ? (lang === 'en' ? `€${Number(n).toLocaleString('en-GB')}` : `${Number(n).toLocaleString('de-DE')} €`) : String(n)

function kundenMail(data) {
  const lang = data.sprache === 'en' ? 'en' : 'de'
  const vorname = String(pick(data, ['name'])).split(/\s+/)[0] || ''
  const wann = `${datum(data.von, lang)} – ${datum(data.bis, lang)}`
  if (lang === 'en') {
    return {
      subject: 'Your booking request for Porto Heli – we have received it',
      text: [
        `Hello ${vorname},`,
        '',
        'thank you for your booking request. This is what we received:',
        '',
        'Destination: Porto Heli, Peloponnese',
        `Yacht: ${data.yacht} (with skipper)`,
        `Trip: ${wann} (7 nights)`,
        `Guests: ${data.gaeste}`,
        `Total price: ${euro(data.endpreisKunde, lang)} including skipper`,
        '',
        'What happens next: we check availability and confirm the booking to you within 24 hours. The contract only comes into being with our booking confirmation. It contains all contract and payment information (50% on booking, 50% six weeks before departure). If the week is no longer available, we will let you know and, if you wish, offer you an alternative. You pay nothing as long as no booking has been confirmed.',
        '',
        'Questions? Simply reply to this e-mail or call us on +43 1 997 15 82.',
        '',
        'Kind regards',
        'Your Yacht-Holiday team',
      ].join('\n'),
    }
  }
  return {
    subject: 'Deine Buchungsanfrage für Porto Heli – wir haben sie erhalten',
    text: [
      `Hallo ${vorname},`,
      '',
      'vielen Dank für deine Buchungsanfrage. Das haben wir erhalten:',
      '',
      'Destination: Porto Heli, Peloponnes',
      `Yacht: ${data.yacht} (mit Skipper)`,
      `Reise: ${wann} (7 Nächte)`,
      `Gäste: ${data.gaeste}`,
      `Gesamtpreis: ${euro(data.endpreisKunde, lang)} inklusive Skipper`,
      '',
      'So geht es weiter: Wir prüfen die Verfügbarkeit und bestätigen dir die Buchung innerhalb von 24 Stunden. Erst mit unserer Buchungsbestätigung kommt der Vertrag zustande. Sie enthält alle Vertrags- und Zahlungsinformationen (50 % bei Buchung, 50 % sechs Wochen vor Reiseantritt). Ist die Woche nicht mehr verfügbar, sagen wir dir Bescheid und schlagen dir auf Wunsch eine Alternative vor. Du zahlst nichts, solange keine Buchung bestätigt wurde.',
      '',
      'Fragen? Antworte einfach auf diese E-Mail oder ruf uns an: +43 1 997 15 82.',
      '',
      'Herzliche Grüße',
      'Dein Yacht-Urlaub-Team',
    ].join('\n'),
  }
}

// Eingangsbestaetigung fuer die Tuerkei-Anfrage (unverbindliche Anfrage, kein Preis)
function tuerkeiMail(data) {
  const lang = data.sprache === 'en' ? 'en' : 'de'
  const vorname = String(pick(data, ['name'])).split(/\s+/)[0] || ''
  const wann = data.anreise ? datum(data.anreise, lang) : (lang === 'en' ? 'still open' : 'noch offen')
  const gaeste = `${data.erwachsene || '?'}${data.kinder && data.kinder !== '0' ? ` + ${data.kinder}` : ''}`
  const dauerEn = { '7 Nächte': '7 nights', '10 Nächte': '10 nights', '14 Nächte': '14 nights', Flexibel: 'flexible' }
  const typEn = { Katamaran: 'catamaran', Segelyacht: 'sailing yacht', Motoryacht: 'motor yacht', Offen: 'open' }
  const crewEn = { 'Mit Skipper': 'with skipper', 'Skipper + Hostess': 'skipper + hostess', 'Ohne Skipper (mit Schein)': 'without skipper (licence required)' }
  const hafenEn = { Einweg: 'one-way (with surcharge)', 'Bitte beraten': 'please advise me' }
  if (lang === 'en') {
    return {
      subject: 'Your enquiry for a sailing holiday in Turkey – we have received it',
      text: [
        `Hello ${vorname},`,
        '',
        'thank you for your enquiry. This is what we received:',
        '',
        `Departure port: ${hafenEn[data.ausgangshafen] || data.ausgangshafen}`,
        `Yacht: ${typEn[data.yachtTyp] || data.yachtTyp}, ${crewEn[data.crew] || data.crew}`,
        `Arrival from: ${wann} (${dauerEn[data.reisedauer] || data.reisedauer})`,
        `Guests: ${gaeste}`,
        '',
        'What happens next: we will send you suitable yachts with a final price within 24 hours. Your enquiry is free and non-binding; a contract only comes into being once you confirm an offer.',
        '',
        'Questions? Simply reply to this e-mail or call us on +43 1 997 15 82.',
        '',
        'Kind regards',
        'Your Yacht-Holiday team',
      ].join('\n'),
    }
  }
  return {
    subject: 'Deine Anfrage für eine Segelreise in der Türkei – wir haben sie erhalten',
    text: [
      `Hallo ${vorname},`,
      '',
      'vielen Dank für deine Anfrage. Das haben wir erhalten:',
      '',
      `Ausgangshafen: ${data.ausgangshafen}`,
      `Yacht: ${data.yachtTyp}, ${data.crew}`,
      `Anreise ab: ${wann} (${data.reisedauer})`,
      `Gäste: ${gaeste}`,
      '',
      'So geht es weiter: Wir schicken dir innerhalb von 24 Stunden passende Yachten mit Endpreis. Deine Anfrage ist kostenlos und unverbindlich; ein Vertrag kommt erst zustande, wenn du ein Angebot bestätigst.',
      '',
      'Fragen? Antworte einfach auf diese E-Mail oder ruf uns an: +43 1 997 15 82.',
      '',
      'Herzliche Grüße',
      'Dein Yacht-Urlaub-Team',
    ].join('\n'),
  }
}

// Eingangsbestaetigung fuer die Kroatien-Anfrage (unverbindliche Anfrage, kein Preis)
function kroatienMail(data) {
  const lang = data.sprache === 'en' ? 'en' : 'de'
  const vorname = String(pick(data, ['name'])).split(/\s+/)[0] || ''
  const wann = data.anreise ? datum(data.anreise, lang) : (lang === 'en' ? 'still open' : 'noch offen')
  const gaeste = `${data.erwachsene || '?'}${data.kinder && data.kinder !== '0' ? ` + ${data.kinder}` : ''}`
  const dauerEn = { '7 Nächte': '7 nights', '10 Nächte': '10 nights', '14 Nächte': '14 nights', Flexibel: 'flexible' }
  const typEn = { Katamaran: 'catamaran', Segelyacht: 'sailing yacht', Motoryacht: 'motor yacht', Offen: 'open' }
  const crewEn = { 'Mit Skipper': 'with skipper', 'Skipper + Hostess': 'skipper + hostess', 'Ohne Skipper (mit Schein)': 'without skipper (licence required)', Kojenreise: 'cabin (berth) cruise' }
  const revierEn = { 'Istrien & Kvarner (Krk/Pula)': 'Istria & Kvarner (Krk/Pula)', 'Kornaten (Zadar)': 'Kornati (Zadar)', 'Dalmatien (Split)': 'Dalmatia (Split)', 'Bitte beraten': 'please advise me' }
  if (lang === 'en') {
    return {
      subject: 'Your enquiry for a sailing holiday in Croatia – we have received it',
      text: [
        `Hello ${vorname},`,
        '',
        'thank you for your enquiry. This is what we received:',
        '',
        `Sailing area: ${revierEn[data.revier] || data.revier}`,
        `Yacht: ${typEn[data.yachtTyp] || data.yachtTyp}, ${crewEn[data.crew] || data.crew}`,
        `Arrival from: ${wann} (${dauerEn[data.reisedauer] || data.reisedauer})`,
        `Guests: ${gaeste}`,
        '',
        'What happens next: we will send you suitable yachts with a final price within 24 hours. Your enquiry is free and non-binding; a contract only comes into being once you confirm an offer.',
        '',
        'Questions? Simply reply to this e-mail or call us on +43 1 997 15 82.',
        '',
        'Kind regards',
        'Your Yacht-Holiday team',
      ].join('\n'),
    }
  }
  return {
    subject: 'Deine Anfrage für einen Segelurlaub in Kroatien – wir haben sie erhalten',
    text: [
      `Hallo ${vorname},`,
      '',
      'vielen Dank für deine Anfrage. Das haben wir erhalten:',
      '',
      `Revier: ${data.revier}`,
      `Yacht: ${data.yachtTyp}, ${data.crew}`,
      `Anreise ab: ${wann} (${data.reisedauer})`,
      `Gäste: ${gaeste}`,
      '',
      'So geht es weiter: Wir schicken dir innerhalb von 24 Stunden passende Yachten mit Endpreis. Deine Anfrage ist kostenlos und unverbindlich; ein Vertrag kommt erst zustande, wenn du ein Angebot bestätigst.',
      '',
      'Fragen? Antworte einfach auf diese E-Mail oder ruf uns an: +43 1 997 15 82.',
      '',
      'Herzliche Grüße',
      'Dein Yacht-Urlaub-Team',
    ].join('\n'),
  }
}

// Eingangsbestaetigung fuer die Kanaren-Anfrage (unverbindliche Anfrage, kein Preis, Winterrevier)
function kanarenMail(data) {
  const lang = data.sprache === 'en' ? 'en' : 'de'
  const vorname = String(pick(data, ['name'])).split(/\s+/)[0] || ''
  const wann = data.anreise ? datum(data.anreise, lang) : (lang === 'en' ? 'still open' : 'noch offen')
  const gaeste = `${data.erwachsene || '?'}${data.kinder && data.kinder !== '0' ? ` + ${data.kinder}` : ''}`
  const dauerEn = { '7 Nächte': '7 nights', '10 Nächte': '10 nights', '14 Nächte': '14 nights', Flexibel: 'flexible' }
  const typEn = { Katamaran: 'catamaran', Segelyacht: 'sailing yacht', Motoryacht: 'motor yacht', Offen: 'open' }
  const crewEn = { 'Mit Skipper': 'with skipper', 'Skipper + Hostess': 'skipper + hostess', 'Ohne Skipper (mit Schein)': 'without skipper (licence required)' }
  const hafenEn = { 'Teneriffa Ost (Radazul / Santa Cruz)': 'Tenerife East (Radazul / Santa Cruz)', 'Teneriffa Süd (Las Galletas / San Miguel)': 'Tenerife South (Las Galletas / San Miguel)', 'Gran Canaria (Pasito Blanco / Las Palmas)': 'Gran Canaria (Pasito Blanco / Las Palmas)', 'Bitte beraten': 'please advise me' }
  const abflugEn = { Wien: 'Vienna', München: 'Munich', Zürich: 'Zurich', Anderer: 'other' }
  if (lang === 'en') {
    return {
      subject: 'Your enquiry for a sailing holiday in the Canary Islands – we have received it',
      text: [
        `Hello ${vorname},`,
        '',
        'thank you for your enquiry. This is what we received:',
        '',
        `Departure port: ${hafenEn[data.hafen] || data.hafen}`,
        `Yacht: ${typEn[data.yachtTyp] || data.yachtTyp}, ${crewEn[data.crew] || data.crew}`,
        `Arrival from: ${wann} (${dauerEn[data.reisedauer] || data.reisedauer})`,
        `Guests: ${gaeste}`,
        `Departure airport: ${abflugEn[data.abflug] || data.abflug}`,
        '',
        'What happens next: we will send you suitable yachts with a final price within 24 hours. Your enquiry is free and non-binding; a contract only comes into being once you confirm an offer.',
        '',
        'Questions? Simply reply to this e-mail or call us on +43 1 997 15 82.',
        '',
        'Kind regards',
        'Your Yacht-Holiday team',
      ].join('\n'),
    }
  }
  return {
    subject: 'Deine Anfrage für einen Segelurlaub auf den Kanaren – wir haben sie erhalten',
    text: [
      `Hallo ${vorname},`,
      '',
      'vielen Dank für deine Anfrage. Das haben wir erhalten:',
      '',
      `Ausgangshafen: ${data.hafen}`,
      `Yacht: ${data.yachtTyp}, ${data.crew}`,
      `Anreise ab: ${wann} (${data.reisedauer})`,
      `Gäste: ${gaeste}`,
      `Abflughafen: ${data.abflug}`,
      '',
      'So geht es weiter: Wir schicken dir innerhalb von 24 Stunden passende Yachten mit Endpreis. Deine Anfrage ist kostenlos und unverbindlich; ein Vertrag kommt erst zustande, wenn du ein Angebot bestätigst.',
      '',
      'Fragen? Antworte einfach auf diese E-Mail oder ruf uns an: +43 1 997 15 82.',
      '',
      'Herzliche Grüße',
      'Dein Yacht-Urlaub-Team',
    ].join('\n'),
  }
}

// Eingangsbestaetigung fuer die Griechenland-Anfrage (unverbindliche Anfrage, kein Preis)
function griechenlandMail(data) {
  const lang = data.sprache === 'en' ? 'en' : 'de'
  const vorname = String(pick(data, ['name'])).split(/\s+/)[0] || ''
  const wann = data.anreise ? datum(data.anreise, lang) : (lang === 'en' ? 'still open' : 'noch offen')
  const gaeste = `${data.erwachsene || '?'}${data.kinder && data.kinder !== '0' ? ` + ${data.kinder}` : ''}`
  const dauerEn = { '7 Tage': '7 days', '10 Tage': '10 days', '14 Tage': '14 days', Flexibel: 'flexible' }
  const typEn = { Katamaran: 'catamaran', Segelyacht: 'sailing yacht', Motoryacht: 'motor yacht', Offen: 'open' }
  const crewEn = { 'Mit Skipper': 'with skipper', 'Skipper + Hostess': 'skipper + hostess', 'Ohne Skipper (mit Schein)': 'bareboat (licence required)' }
  const revierEn = {
    'Korfu & Paxos': 'Corfu & Paxos', 'Lefkas & Kefalonia': 'Lefkada & Kefalonia', 'Kefalonia & Zakynthos': 'Kefalonia & Zakynthos',
    'Sporaden · Mamma Mia': 'Sporades · Mamma Mia', 'Athen · Saronisch': 'Athens · Saronic', 'Porto Heli · Peloponnes': 'Porto Heli · Peloponnese',
    'Kalamata · Messenien': 'Kalamata · Messinia', Kykladen: 'Cyclades', Dodekanes: 'Dodecanese', 'Bitte beraten': 'please advise me',
  }
  if (lang === 'en') {
    return {
      subject: 'Your request for a sailing vacation in Greece – we have received it',
      text: [
        `Hello ${vorname},`,
        '',
        'thank you for your request. This is what we received:',
        '',
        `Sailing area: ${revierEn[data.revier] || data.revier}`,
        `Yacht: ${typEn[data.yachtTyp] || data.yachtTyp}, ${crewEn[data.crew] || data.crew}`,
        `Start date: ${wann} (${dauerEn[data.reisedauer] || data.reisedauer})`,
        `Guests: ${gaeste}`,
        '',
        'What happens next: we will send you suitable yachts with a final price within 24 hours. Your request is free and non-binding; a contract only comes into being once you confirm an offer.',
        '',
        'Questions? Simply reply to this email or call us on +43 1 997 15 82.',
        '',
        'Kind regards',
        'Your Yacht-Holiday team',
      ].join('\n'),
    }
  }
  return {
    subject: 'Deine Anfrage für einen Segelurlaub in Griechenland – wir haben sie erhalten',
    text: [
      `Hallo ${vorname},`,
      '',
      'vielen Dank für deine Anfrage. Das haben wir erhalten:',
      '',
      `Revier: ${data.revier}`,
      `Yacht: ${data.yachtTyp}, ${data.crew}`,
      `Anreise ab: ${wann} (${data.reisedauer})`,
      `Gäste: ${gaeste}`,
      '',
      'So geht es weiter: Wir schicken dir innerhalb von 24 Stunden passende Yachten mit Endpreis. Deine Anfrage ist kostenlos und unverbindlich; ein Vertrag kommt erst zustande, wenn du ein Angebot bestätigst.',
      '',
      'Fragen? Antworte einfach auf diese E-Mail oder ruf uns an: +43 1 997 15 82.',
      '',
      'Herzliche Grüße',
      'Dein Yacht-Urlaub-Team',
    ].join('\n'),
  }
}

// Eingangsbestaetigung fuer die Balearen-Anfrage (unverbindliche Anfrage, kein Preis)
function balearenMail(data) {
  const lang = data.sprache === 'en' ? 'en' : 'de'
  const vorname = String(pick(data, ['name'])).split(/\s+/)[0] || ''
  const wann = data.anreise ? datum(data.anreise, lang) : (lang === 'en' ? 'still open' : 'noch offen')
  const gaeste = `${data.erwachsene || '?'}${data.kinder && data.kinder !== '0' ? ` + ${data.kinder}` : ''}`
  const dauerEn = { '7 Tage': '7 days', '14 Tage': '14 days', Flexibel: 'flexible' }
  const typEn = { Katamaran: 'catamaran', Segelyacht: 'sailing yacht', Motoryacht: 'motor yacht', Offen: 'open' }
  const crewEn = { 'Mit Skipper': 'with skipper', 'Skipper + Hostess': 'skipper + hostess', 'Ohne Skipper (mit Schein)': 'bareboat (licence required)' }
  const routeEn = { 'Mallorca & Menorca': 'Mallorca & Menorca', 'Mallorcas Westküste': 'Mallorca’s west coast', 'Südosten & Cabrera': 'South-east & Cabrera', 'Ibiza & Formentera': 'Ibiza & Formentera', 'Bitte beraten': 'please advise me' }
  if (lang === 'en') {
    return {
      subject: 'Your request for a sailing vacation in the Balearic Islands – we have received it',
      text: [
        `Hello ${vorname},`,
        '',
        'thank you for your request. This is what we received:',
        '',
        `Route: ${routeEn[data.route] || data.route}`,
        `Yacht: ${typEn[data.yachtTyp] || data.yachtTyp}, ${crewEn[data.crew] || data.crew}`,
        `Start date: ${wann} (${dauerEn[data.reisedauer] || data.reisedauer})`,
        `Guests: ${gaeste}`,
        '',
        'What happens next: we will send you suitable yachts with a final price within 24 hours. Your request is free and non-binding; a contract only comes into being once you confirm an offer.',
        '',
        'Questions? Simply reply to this email or call us on +43 1 997 15 82.',
        '',
        'Kind regards',
        'Your Yacht-Holiday team',
      ].join('\n'),
    }
  }
  return {
    subject: 'Deine Anfrage für einen Segelurlaub auf den Balearen – wir haben sie erhalten',
    text: [
      `Hallo ${vorname},`,
      '',
      'vielen Dank für deine Anfrage. Das haben wir erhalten:',
      '',
      `Route: ${data.route}`,
      `Yacht: ${data.yachtTyp}, ${data.crew}`,
      `Anreise ab: ${wann} (${data.reisedauer})`,
      `Gäste: ${gaeste}`,
      '',
      'So geht es weiter: Wir schicken dir innerhalb von 24 Stunden passende Yachten mit Endpreis. Deine Anfrage ist kostenlos und unverbindlich; ein Vertrag kommt erst zustande, wenn du ein Angebot bestätigst.',
      '',
      'Fragen? Antworte einfach auf diese E-Mail oder ruf uns an: +43 1 997 15 82.',
      '',
      'Herzliche Grüße',
      'Dein Yacht-Urlaub-Team',
    ].join('\n'),
  }
}

// Eingangsbestaetigung fuer die JCI-Sail-Retreat-Anfrage (nur Englisch, unverbindliche Anfrage; Zahlung erst nach Bestaetigung)
function jciMail(data) {
  const vorname = String(pick(data, ['vorname', 'name'])).split(/\s+/)[0] || ''
  const was = data.jciBuchung === 'Whole yacht' ? 'a whole yacht' : (String(data.jciPlaetze || '').startsWith('2') ? 'a shared cabin for two' : 'a berth in a shared cabin')
  return {
    subject: 'JCI Sail Retreat 2027 – we have received your request',
    text: [
      `Hello ${vorname},`,
      '',
      'thank you for your request for the JCI Sail Retreat (11–18 September 2027, Athens, Greece). This is what we received:',
      '',
      `Booking: ${was}`,
      `Estimated total: ${data.geschaetzterPreis || '-'}`,
      '',
      'What happens next: your request is non-binding. We will get back to you shortly to confirm your place. Once confirmed, you pay 50 % right away and the remaining 50 % six weeks before departure.',
      '',
      'Questions? Simply reply to this e-mail.',
      '',
      'Kind regards',
      'Your Yacht-Holiday team',
    ].join('\n'),
  }
}

// Absender und Antwortadresse der Kundenbestaetigung je Sprache. Englische Kunden sehen "Yacht-Holiday".
// Die Absender-ADRESSE bleibt die in Resend verifizierte aus RESEND_FROM, nur der Anzeigename wechselt.
// Ist yacht-holiday.net in Resend verifiziert, in Netlify RESEND_FROM_EN setzen (z. B. "Yacht-Holiday <...@yacht-holiday.net>").
function kundenAbsender(lang) {
  const basis = process.env.RESEND_FROM || 'Yacht-Urlaub Kontakt <kontakt@yacht-urlaub.net>'
  if (lang !== 'en') return { from: basis, reply_to: process.env.CONTACT_TO || 'info@yacht-urlaub.net' }
  const adresse = (basis.match(/<([^>]+)>/)?.[1] || basis).trim()
  return { from: process.env.RESEND_FROM_EN || `Yacht-Holiday <${adresse}>`, reply_to: 'office@yacht-holiday.net' }
}

async function sendeKundenbestaetigung(formKey, data, email) {
  if (!['porto-heli-buchung', 'tuerkei-anfrage', 'kroatien-anfrage', 'kanaren-anfrage', 'griechenland-anfrage', 'balearen-anfrage', 'jci-sailing-anfrage'].includes(formKey)) return
  try {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) return
    const { subject, text } = formKey === 'tuerkei-anfrage' ? tuerkeiMail(data) : formKey === 'kroatien-anfrage' ? kroatienMail(data) : formKey === 'kanaren-anfrage' ? kanarenMail(data) : formKey === 'griechenland-anfrage' ? griechenlandMail(data) : formKey === 'balearen-anfrage' ? balearenMail(data) : formKey === 'jci-sailing-anfrage' ? jciMail(data) : kundenMail(data)
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...kundenAbsender(data.sprache === 'en' || formKey === 'jci-sailing-anfrage' ? 'en' : 'de'),
        to: [email],
        subject,
        text,
      }),
    })
    console.log(`[buchung] ${formKey}: Eingangsbestaetigung ${res.ok ? 'gesendet' : `fehlgeschlagen (${res.status})`}`)
  } catch (e) {
    // darf die Anfrage nicht gefaehrden: das Team hat die Mail schon
    console.log(`[buchung] ${formKey}: Eingangsbestaetigung nicht moeglich: ${e?.message || e}`)
  }
}

export default async (req) => {
  const json = (obj, status = 200) =>
    new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } })

  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let data
  try { data = await req.json() } catch { return json({ error: 'Ungültige Anfrage' }, 400) }

  const formKey = pick(data, ['formName', 'form-name']) || 'kontakt'

  // Bot-Pruefung zuerst: billiger als alles Weitere, und ein Bot soll nicht
  // aus den Feldfehlern lernen, welche Angaben das Formular erwartet.
  const captcha = await pruefeRecaptcha(
    data.recaptchaToken,
    req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim(),
    req.headers.get('x-forwarded-host') || req.headers.get('host'),
  )
  const enforce = (process.env.RECAPTCHA_MODE || 'monitor').toLowerCase() === 'enforce'
  if (!captcha.ok) {
    console.log(`[recaptcha] ${formKey}: ${captcha.grund}${enforce ? ' → abgewiesen' : ' → durchgelassen (monitor)'}`)
    if (enforce) {
      await meldeAbgewiesen(formKey, data, captcha.grund)
      return json({ error: 'Deine Anfrage konnte nicht geprüft werden. Bitte lade die Seite neu und versuch es noch einmal.' }, 403)
    }
  } else {
    console.log(`[recaptcha] ${formKey}: ${captcha.grund}${captcha.score != null ? `, Score ${captcha.score}, Host ${captcha.hostname}` : ''}`)
  }

  const { formLabel: mailLabel, name, email, lines } = composeMail(formKey, data)

  if (!name || !email) return json({ error: 'Bitte Name und E-Mail ausfüllen.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Bitte eine gültige E-Mail angeben.' }, 400)

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return json({ error: 'Server nicht konfiguriert (RESEND_API_KEY fehlt).' }, 500)

  const to = process.env.CONTACT_TO || 'info@yacht-urlaub.net'
  // Absender-Domain muss in Resend verifiziert sein; sonst onboarding@resend.dev (nur an Account-Mail)
  const from = process.env.RESEND_FROM || 'Yacht-Urlaub Kontakt <kontakt@yacht-urlaub.net>'

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `${mailLabel}: Anfrage von ${name}`,
      text: lines.join('\n'),
    }),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    return json({ error: 'E-Mail konnte nicht gesendet werden.', detail: detail.slice(0, 300) }, 502)
  }
  await sendeKundenbestaetigung(formKey, data, email)
  return json({ ok: true })
}
