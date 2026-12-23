// Netlify Function: Meta Conversions API (serverseitige Ergänzung zum Meta-Pixel).
//
// POST /.netlify/functions/meta-capi
//   { event_name, event_id, event_source_url, custom_data?, fbp?, fbc?, user? }
//   user (optional, nur Lead/Purchase): { em, ph, fn, ln, country } im Klartext,
//   wird HIER normalisiert und SHA-256-gehasht; Klartext verlässt den Server nie.
//
// Der Browser ruft das nur NACH Einwilligung auf (src/metaPixel.ts), mit derselben
// event_id wie fbq() -> Meta dedupliziert Browser- und Server-Ereignis.
// IP-Adresse und User-Agent kommen aus der Anfrage selbst.
//
// Umgebungsvariablen (Netlify, nie ins Repo):
//   META_CAPI_TOKEN      Zugriffstoken (Events Manager -> Datensatz -> Einstellungen ->
//                        Conversions API -> "Zugriffstoken generieren")
//   META_CAPI_TEST_CODE  optional: Testcode aus "Test-Events" (nur zum Prüfen, danach löschen)
// Ohne Token antwortet die Function mit 204 und tut nichts.
//
// Doku: docs/analytics.md, Abschnitt "Conversions API".

import { createHash } from 'node:crypto'

const PIXEL_ID = '934962698069526'
const API = `https://graph.facebook.com/v25.0/${PIXEL_ID}/events`

// Nur diese Ereignisse (Spiegel von META_EVENTS in src/metaPixel.ts + PageView)
const ERLAUBT = new Set([
  'PageView', 'ViewContent', 'Lead', 'Contact', 'InitiateCheckout', 'Purchase',
  'PlannerStart', 'PlannerStep', 'PlannerYachtSelect',
])
const MIT_NUTZERDATEN = new Set(['Lead', 'Purchase'])
const HOSTS = /^(www\.)?(yacht-urlaub\.net|yacht-holiday\.net)$|\.netlify\.app$|^localhost$|\.localhost$/

const sha = (s) => createHash('sha256').update(s).digest('hex')
const txt = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// Normalisierung nach Meta-Vorgaben (kleinschreiben, Leerzeichen/Sonderzeichen weg)
function nutzerDaten(u) {
  if (!u || typeof u !== 'object') return {}
  const out = {}
  const em = txt(u.em).toLowerCase()
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) out.em = [sha(em)]
  let ph = txt(u.ph).replace(/[^\d+]/g, '')
  if (ph.startsWith('+')) ph = ph.slice(1)
  else if (ph.startsWith('00')) ph = ph.slice(2)
  if (/^\d{7,15}$/.test(ph)) out.ph = [sha(ph)]
  const fn = txt(u.fn, 60).toLowerCase().replace(/[^\p{L}]/gu, '')
  if (fn) out.fn = [sha(fn)]
  const ln = txt(u.ln, 60).toLowerCase().replace(/[^\p{L}]/gu, '')
  if (ln) out.ln = [sha(ln)]
  const country = txt(u.country, 2).toLowerCase()
  if (/^[a-z]{2}$/.test(country)) out.country = [sha(country)]
  return out
}

// Eigene Parameter: nur flache, kurze Werte (keine Freitexte/Kundendaten)
function eigeneDaten(cd) {
  if (!cd || typeof cd !== 'object') return undefined
  const out = {}
  for (const [k, v] of Object.entries(cd).slice(0, 12)) {
    if (!/^[a-z_]{1,40}$/.test(k)) continue
    if (typeof v === 'number' && isFinite(v)) out[k] = v
    else if (typeof v === 'string') out[k] = v.slice(0, 100)
    else if (Array.isArray(v)) out[k] = v.slice(0, 10).map((x) => String(x).slice(0, 60))
  }
  return Object.keys(out).length ? out : undefined
}

const leer = () => new Response(null, { status: 204 })

export default async (req, context) => {
  if (req.method !== 'POST') return new Response('Nur POST', { status: 405 })
  const token = process.env.META_CAPI_TOKEN
  if (!token) return leer()

  let b
  try { b = await req.json() } catch { return new Response('Ungültig', { status: 400 }) }
  const name = txt(b?.event_name, 40)
  const id = txt(b?.event_id, 64)
  if (!ERLAUBT.has(name) || !/^[\w-]{8,64}$/.test(id)) return new Response('Ungültig', { status: 400 })

  let quelle
  try { quelle = new URL(txt(b.event_source_url, 500)) } catch { return new Response('Ungültig', { status: 400 }) }
  if (!HOSTS.test(quelle.hostname)) return new Response('Ungültig', { status: 400 })

  const user_data = {
    client_ip_address: context?.ip || req.headers.get('x-nf-client-connection-ip') || undefined,
    client_user_agent: req.headers.get('user-agent') || undefined,
    fbp: /^fb\.\d\.\d+\.\d+$/.test(txt(b.fbp, 100)) ? txt(b.fbp, 100) : undefined,
    fbc: /^fb\.\d\.\d+\.[\w-]+$/.test(txt(b.fbc, 300)) ? txt(b.fbc, 300) : undefined,
    ...(MIT_NUTZERDATEN.has(name) ? nutzerDaten(b.user) : {}),
  }
  const event = {
    event_name: name,
    event_time: Math.floor(Date.now() / 1000),
    event_id: id,
    action_source: 'website',
    event_source_url: quelle.href,
    user_data,
    custom_data: eigeneDaten(b.custom_data),
  }
  const body = { data: [event], access_token: token }
  if (process.env.META_CAPI_TEST_CODE) body.test_event_code = process.env.META_CAPI_TEST_CODE

  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const antwort = (await r.text()).slice(0, 300)
    if (!r.ok) console.error('meta-capi', r.status, antwort)
    // Nur Ereignisname + Meta-Antwort (events_received, fbtrace_id), nie Nutzerdaten
    else if (process.env.META_CAPI_TEST_CODE) console.log('meta-capi ok', name, antwort)
  } catch (e) {
    console.error('meta-capi', e?.message)
  }
  return leer()
}
