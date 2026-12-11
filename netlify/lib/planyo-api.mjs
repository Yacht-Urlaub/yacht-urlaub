// Gemeinsamer Zugang zur Planyo-REST-API für alle Netlify-Functions.
//
// Hält Endpoint (Sandbox/Live), API-Key und Hash-Key an einer Stelle.
// Umgebung: PLANYO_API_KEY (Pflicht), PLANYO_HASH_KEY (optional),
// PLANYO_SITE_ID (Vorgabe 46954), PLANYO_SANDBOX="1" für sandbox.planyo.com.
//
// Wer hier eine schreibende Methode aufruft, hält sich an CLAUDE.md
// („Planyo: Änderungen nur mit größter Sorgfalt“).

import { createHash } from 'node:crypto'

export const SITE_ID = () => process.env.PLANYO_SITE_ID || '46954'
export const istSandbox = () => process.env.PLANYO_SANDBOX === '1'

export class PlanyoFehler extends Error {
  constructor(message, code) {
    super(message)
    this.code = code
  }
}

export async function planyoAufruf(method, params = {}, { lang = 'de', timeout = 15000 } = {}) {
  const apiKey = process.env.PLANYO_API_KEY
  if (!apiKey) throw new PlanyoFehler('Planyo ist nicht konfiguriert', 'config')
  const endpoint = istSandbox() ? 'https://sandbox.planyo.com/rest/' : 'https://www.planyo.com/rest/'

  const body = new URLSearchParams({ method, api_key: apiKey, language: lang === 'en' ? 'EN' : 'DE' })
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') body.set(k, String(v))
  }
  const hashKey = process.env.PLANYO_HASH_KEY
  if (hashKey) {
    const ts = String(Math.floor(Date.now() / 1000))
    body.set('hash_timestamp', ts)
    body.set('hash_key', createHash('md5').update(hashKey + ts + method).digest('hex'))
  }

  let antwort
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(timeout),
    })
    antwort = await res.json()
  } catch (err) {
    console.error('planyo: Anfrage fehlgeschlagen', method, err?.message)
    throw new PlanyoFehler('Planyo nicht erreichbar', 'netz')
  }
  if (antwort?.response_code !== 0) {
    console.error('planyo: Fehler', method, antwort?.response_code, antwort?.response_message)
    throw new PlanyoFehler(antwort?.response_message || 'Planyo-Fehler', antwort?.response_code)
  }
  return antwort.data
}

export function jsonAntwort(obj, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  })
}
