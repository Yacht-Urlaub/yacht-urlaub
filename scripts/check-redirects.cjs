// Simuliert Netlifys Weiterleitungslogik (public/_redirects vor netlify.toml, Reihenfolge, erzwungene Regeln
// gelten immer, nicht erzwungene nur ohne vorhandene Datei) und prueft die Trennung der beiden Domains.
// Live-Domains und Deploy-Previews (netlify.app-Host) taugen dafuer nicht: host-gebundene Regeln greifen dort nicht.
//
// Benoetigt @netlify/redirect-parser und netlify-redirector (nicht im Projekt, wie Playwright/sharp):
//   npm i --prefix /tmp/nlr @netlify/redirect-parser netlify-redirector
// Aufruf (nach dem Prerender; Dateigrundlage public/, mit FILES_DIR=dist auch dist/):
//   node scripts/check-redirects.cjs            # Pruefung, Exit 1 bei Abweichung
//   node scripts/check-redirects.cjs --toml-only # Vorher-Zustand ohne public/_redirects (zeigt den Fehler)
//   node scripts/check-redirects.cjs --list     # Tabelle der Beispiel-URLs
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')

const ROOT = path.resolve(__dirname, '..')
const NLR = process.env.NLR_DIR || '/tmp/nlr'
const req = createRequire(path.join(NLR, 'x.js'))
const nr = req('netlify-redirector')
const args = new Set(process.argv.slice(2))
const DE = 'www.yacht-urlaub.net'
const EN = 'www.yacht-holiday.net'

// dist/ ist = public/ + Vite-Assets; fuer die Pfadpruefung reicht public/ (Snapshots), nach einem Build zaehlt dist/
const fileRoot = path.join(ROOT, process.env.FILES_DIR || 'public')
const hasFile = p => {
  if (p === '/' || p === '') return true // Startseite: dist/index.html entsteht erst beim Build (apply-prerendered-home)
  const rel = decodeURIComponent(p).replace(/^\/+/, '')
  const f = path.join(fileRoot, rel)
  if (!f.startsWith(fileRoot)) return false
  if (fs.existsSync(f) && fs.statSync(f).isFile()) return true
  return fs.existsSync(path.join(f, 'index.html'))
}

async function main() {
  const { parseAllRedirects } = await import(path.join(NLR, 'node_modules/@netlify/redirect-parser/lib/index.js'))
  const redirectsFiles = args.has('--toml-only') ? [] : [path.join(ROOT, 'public/_redirects')]
  const parsed = await parseAllRedirects({ redirectsFiles, netlifyConfigPath: path.join(ROOT, 'netlify.toml'), configRedirects: [], minimal: false })
  if (parsed.errors.length) { console.error(parsed.errors); process.exit(2) }
  const matchers = []
  for (const r of parsed.redirects) matchers.push({ r, m: await nr.parseJSON(JSON.stringify([r]), { jwtSecret: '', jwtRole: '' }) })

  /** Ergebnis fuer eine Anfrage: { status, to } */
  function resolve(host, p, hops = 0) {
    if (hops > 6) return { status: 'LOOP', to: p }
    const [pathOnly, query = ''] = p.split('#')[0].split('?')
    for (const { r, m } of matchers) {
      const hit = m.match({ scheme: 'https', host, path: pathOnly, query: Object.fromEntries(new URLSearchParams(query)), headers: {}, cookieValues: {}, getHeader: () => '', getCookie: () => '' })
      if (!hit) continue
      // Query-Bedingung der Regel selbst pruefen (der Matcher wertet sie nicht aus)
      const qs = new URLSearchParams(query)
      if (Object.keys(r.query || {}).some(k => !qs.has(k))) continue
      if (!hit.force && hasFile(pathOnly)) continue // vorhandene Datei gewinnt
      if (hit.status === 200) return { status: 200, to: `(rewrite ${hit.to})` }
      if (hit.status >= 300 && hit.status < 400) {
        // Ziel auf derselben Domain: weiterverfolgen, damit Ketten sichtbar werden
        const m2 = hit.to.match(/^https:\/\/([^/]+)(\/.*)?$/)
        if (!m2) { const next = resolve(host, hit.to, hops + 1); return { status: hit.status, to: hit.to, final: next } }
        const next = resolve(m2[1], m2[2] || '/', hops + 1)
        return { status: hit.status, to: hit.to, final: next }
      }
      return { status: hit.status, to: hit.to }
    }
    return hasFile(pathOnly) ? { status: 200, to: '(Datei)' } : { status: 404, to: '(keine Regel/Datei)' }
  }
  const last = r => (r.final ? last(r.final) : r)

  const cases = [
    // [Host, Pfad, erwarteter Status der ersten Antwort, erwartetes Ziel (Teilstring) | null]
    [EN, '/yachtmodelle/lagoon-47/', 301, `https://${EN}/yacht-models/lagoon-47/`],
    [EN, '/yachtmodelle/bavaria-voyager-45/', 301, `https://${EN}/yacht-models/bavaria-voyager-45/`],
    [EN, '/yachtmodelle/lagoon-51/', 301, `https://${EN}/yacht-models/lagoon-51/`],
    [EN, '/destinationen/kroatien/', 301, `https://${EN}/destinations/croatia/`],
    [EN, '/destinationen/seychellen/', 301, `https://${EN}/destinations/seychelles/`],
    [EN, '/destinationen/kanaren/', 301, `https://${EN}/destinations/canaries/`],
    [EN, '/destinationen/tuerkei/', 301, `https://${EN}/destinations/turkey/`],
    [EN, '/reisebuero/', 301, `https://${EN}/contact/travel-agencies/`],
    [EN, '/yachten/', 301, `https://${EN}/yachts/`],
    [EN, '/segelurlaub/', 301, `https://${EN}/sailing-holiday/`],
    [EN, '/toerns/porto-heli/', 301, `https://${EN}/cruises/porto-heli/`],
    [EN, '/packages/istrien/', 301, `https://${DE}/packages/istrien/`],
    [EN, '/zufallspfad-xyz/', 404, '/__en/404.html'],
    [EN, '/yachtmodelle/gibt-es-nicht/', 404, '/__en/404.html'],
    [DE, '/zufallspfad-xyz/', 404, '/404.html'],
    [DE, '/yacht-models/', 301, `https://${EN}/yacht-models/`],
    [DE, '/destinations/croatia/', 301, `https://${EN}/destinations/croatia/`],
    [DE, '/yachtmodelle/lagoon-47/', 200, null],
    [DE, '/destinationen/kroatien/', 200, null],
    [DE, '/yachten/', 200, null],
    [EN, '/yacht-models/lagoon-47/', 200, null],
    [EN, '/destinations/croatia/', 200, null],
    [EN, '/yachts/', 200, null],
    [EN, '/', 200, null], [DE, '/', 200, null],
    [EN, '/faq/', 200, null], [DE, '/faq/', 200, null],
    [EN, '/yoga/', 200, null], [DE, '/yoga/', 200, null],
    // Skipper-Seite: /skipper/ ist auf die alte Adresse zurueckgezogen (genau ein Hop, EN-Domain ohne Zwischenschritt)
    [DE, '/skipper', 301, `https://${DE}/charter/skipper-und-bord-service/`],
    [DE, '/skipper/', 301, `https://${DE}/charter/skipper-und-bord-service/`],
    ['yacht-urlaub.net', '/skipper/', 301, `https://${DE}/charter/skipper-und-bord-service/`],
    [DE, '/charter/skipper-und-bord-service/', 200, null],
    [EN, '/skipper', 404, '/__en/404.html'],
    [EN, '/charter/skipper-und-bord-service/', 301, `https://${EN}/charter/crew-charter/`],
    [EN, '/charter/crew-charter/', 200, null],
    // Alte Startseiten-Adresse /home: genau eine 301 auf die Startseite der eigenen Domain (auch ohne www)
    [EN, '/home', 301, `https://${EN}/`],
    [EN, '/home/', 301, `https://${EN}/`],
    ['yacht-holiday.net', '/home', 301, `https://${EN}/`],
    ['yacht-holiday.net', '/home/', 301, `https://${EN}/`],
    [DE, '/home', 301, `https://${DE}/`],
    [DE, '/home/', 301, `https://${DE}/`],
    ['yacht-urlaub.net', '/home', 301, `https://${DE}/`],
    ['yacht-urlaub.net', '/home/', 301, `https://${DE}/`],
    // Einsteiger-Seite: Alt-Variante mit genau einer 301 auf die kanonische Adresse
    [DE, '/toerns/fuer-einsteiger/', 301, '/toerns/einsteiger/'],
    [DE, '/toerns/fuer-einsteiger', 301, '/toerns/einsteiger/'],
    [DE, '/toerns/einsteiger/', 200, null],
    // Tab-Weiterleitungen: absolute Location-URLs, Ziel auf der jeweiligen Domain
    [EN, '/yachts/sailing-yacht-monohull/', 301, `https://${EN}/yachts/#monohull`],
    [EN, '/yachts/sailing-catamaran/', 301, `https://${EN}/yachts/#katamaran`],
    [DE, '/yachten/segelyacht-monohull/', 301, `https://${DE}/yachten/#monohull`],
    [DE, '/yachten/motor-katamaran/', 301, `https://${DE}/yachten/#motorkat`],
  ]
  let bad = 0
  const rows = []
  for (const [host, p, st, to] of cases) {
    const r = resolve(host, p)
    const fin = last(r)
    const ok = r.status === st && (to === null || r.to.startsWith(to)) && (st !== 301 || fin.status === 200 || p.includes('sailing-yacht'))
    if (!ok) bad++
    rows.push(`${ok ? 'ok ' : 'FEHLER'} ${host}${p}  ->  ${r.status} ${r.to}${r.final ? `  (Ziel: ${fin.status})` : ''}`)
  }
  if (args.has('--list') || bad || args.has('--toml-only')) console.log(rows.join('\n'))

  // Alle Weiterleitungsziele der generierten Regeln muessen auf der Zielseite 200 liefern (keine Ketten/404)
  if (!args.has('--toml-only')) {
    let chain = 0
    for (const { r } of matchers) {
      if (/:splat|\*/.test(r.to) || !/^https:\/\//.test(r.to) || r.status !== 301 || !/^https:\/\/www\.yacht-(holiday|urlaub)\.net\//.test(r.from)) continue
      const m2 = r.to.match(/^https:\/\/([^/]+)(\/.*)?$/)
      const res = resolve(m2[1], m2[2] || '/')
      if (res.status !== 200) { chain++; console.log(`Ziel nicht 200: ${r.from} -> ${r.to}  (${res.status} ${res.to})`) }
    }
    bad += chain
  }
  console.log(bad ? `${bad} Abweichung(en)` : `Alle Pruefungen bestanden (${cases.length} Faelle, ${matchers.length} Regeln, Dateien aus ${path.basename(fileRoot)}/)`)
  process.exit(bad ? 1 : 0)
}
main().catch(e => { console.error(e); process.exit(2) })
