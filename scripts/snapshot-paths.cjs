// Gemeinsame Hilfen fuer die Skripte, die die vorgerenderten Snapshots lesen (check-schema, Bild-Sitemaps).
// Spiegelt die Zuordnung Sitemap-Adresse -> Snapshot-Datei aus update-sitemap-lastmod.cjs.
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const SITES = [
  { sitemap: 'public/sitemap.xml', base: 'https://www.yacht-urlaub.net', host: 'de' },
  { sitemap: 'public/sitemap-en.xml', base: 'https://www.yacht-holiday.net', host: 'en' },
]
// Pfade, die es auf beiden Domains gibt: die EN-Fassung liegt unter public/__en/
const COLLIDES = new Set(['/faq', '/yoga'])

function snapshotFile(host, urlPath) {
  if (urlPath === '/') return path.join(ROOT, 'prerendered', `home-${host}.html`)
  const dir = host === 'en' && COLLIDES.has(urlPath) ? path.join('public', '__en', urlPath) : path.join('public', urlPath)
  return path.join(ROOT, dir, 'index.html')
}

/** Alle Seiten der Sitemaps: { host, base, loc, urlPath, file, html|null } */
function pages() {
  const out = []
  for (const { sitemap, base, host } of SITES) {
    const xml = fs.readFileSync(path.join(ROOT, sitemap), 'utf-8')
    for (const m of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const loc = m[1]
      const urlPath = loc.replace(base, '').replace(/\/$/, '') || '/'
      const file = snapshotFile(host, urlPath)
      out.push({ host, base, loc, urlPath, file, html: fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : null })
    }
  }
  return out
}

const decode = s => s
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&ndash;/g, '–').replace(/&mdash;/g, '—')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))

/** JSON-LD-Knoten (@graph aufgeloest) eines Snapshots */
function jsonLdNodes(html) {
  const nodes = []
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data
    try { data = JSON.parse(decode(m[1])) } catch { try { data = JSON.parse(m[1]) } catch { continue } }
    const stack = Array.isArray(data) ? [...data] : [data]
    while (stack.length) {
      const n = stack.shift()
      if (!n || typeof n !== 'object') continue
      if (Array.isArray(n['@graph'])) stack.push(...n['@graph'])
      nodes.push(n)
    }
  }
  return nodes
}

/** Sichtbarer Text der Seite (ohne Skripte/Styles/JSON-LD/Head) */
function visibleText(html) {
  const body = (/<body[\s\S]*<\/body>/i.exec(html) || [html])[0]
  return decode(body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
}

/** Eurobetraege (ganze Euro) aus Text: "€ 1.390,–", "€ 5,600.–", "€ 100 000,-", "1.390 €", "ab € 620" */
function visiblePrices(text) {
  const num = '(\\d{1,3}(?:[.,\\s\\u00a0\\u202f]\\d{3})+|\\d+)'
  const re = new RegExp(`(?:€|EUR)\\s*${num}|${num}\\s*(?:€|EUR\\b)`, 'g')
  const set = new Set()
  for (const m of text.matchAll(re)) {
    const n = Number((m[1] || m[2]).replace(/[.,\s  ]/g, ''))
    if (n > 0) set.add(n)
  }
  return set
}

module.exports = { ROOT, SITES, snapshotFile, pages, decode, jsonLdNodes, visibleText, visiblePrices }
