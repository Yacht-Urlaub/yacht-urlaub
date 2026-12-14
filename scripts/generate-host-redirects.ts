// Erzeugt public/_redirects: Trennung der beiden Domains (eine Netlify-Bereitstellung, zwei Hosts).
//
// Problem: dist/ enthaelt die Snapshots beider Sprachen. Eine Datei wie dist/yachtmodelle/lagoon-47/index.html
// wird von Netlify auch auf yacht-holiday.net ausgeliefert (Status 200, Startseiten-Inhalt nach Hydration,
// selbstreferenzierender Canonical) -> Duplikate in der Search Console. Umgekehrt gilt dasselbe fuer
// englische Pfade auf yacht-urlaub.net.
//
// Loesung: je Pfad, der nur in einer Sprache existiert, eine erzwungene 301-Weiterleitung auf der falschen Domain
//   - deutscher Pfad auf yacht-holiday.net -> passende EN-Seite (Zuordnung aus src/i18n.ts, langPair()),
//     ohne EN-Gegenstueck -> die deutsche Seite auf yacht-urlaub.net
//   - englischer Pfad auf yacht-urlaub.net -> dieselbe Adresse auf yacht-holiday.net
// Pfade, die es auf beiden Domains gibt (/, /faq, /yoga), bleiben unberuehrt. Alles andere faellt auf die
// letzte Regel in netlify.toml (/* -> /404.html, Status 404).
//
// Die Zuordnung wird NICHT von Hand gepflegt: sie kommt aus der i18n-Tabelle und den Sitemaps.
// Neue Route / neuer Slug => dieses Skript neu laufen lassen und public/_redirects committen:
//   npx --yes tsx scripts/generate-host-redirects.ts
// Pruefung: node scripts/check-redirects.cjs (benoetigt /tmp/nlr, siehe Kopfkommentar dort).
import fs from 'node:fs'
import path from 'node:path'
import { langPair, stripEn, withSlash } from '../src/i18n'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const DE = 'https://www.yacht-urlaub.net'
const EN = 'https://www.yacht-holiday.net'
const SHARED = new Set(['/', '/faq', '/yoga'])

const sitemapPaths = (file: string, base: string) =>
  [...fs.readFileSync(path.join(ROOT, file), 'utf-8').matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(m => m[1].replace(base, '').replace(/\/$/, '') || '/')

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

const enPaths = new Set(sitemapPaths('public/sitemap-en.xml', EN))
const dePaths = new Set(sitemapPaths('public/sitemap.xml', DE))

// Auch Snapshots, die in keiner Sitemap stehen (noindex-Seiten), werden auf ihrer Domain ausgeliefert.
const walk = (dir: string, out: string[] = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== '__en') walk(f, out) } else if (e.name === 'index.html') out.push(f)
  }
  return out
}
for (const f of walk(path.join(ROOT, 'public'))) {
  const p = norm('/' + path.relative(path.join(ROOT, 'public'), path.dirname(f)).split(path.sep).join('/'))
  if (p === '/' || p === '/.' || p === '/') continue
  if (!enPaths.has(p)) dePaths.add(p)
}

const lines: string[] = []
const problems: string[] = []

for (const p of [...dePaths].sort()) {
  if (SHARED.has(p) || enPaths.has(p)) continue
  const pair = langPair(p)
  let to = `${DE}${withSlash(p)}`
  if (pair) {
    to = `${EN}${withSlash(stripEn(pair.en))}`
    const enSelf = stripEn(pair.en)
    if (!enPaths.has(enSelf) && !enPaths.has(norm(enSelf))) problems.push(`EN-Ziel nicht in sitemap-en.xml: ${p} -> ${enSelf}`)
  }
  lines.push(`${EN}${p} ${to} 301!`)
}
for (const p of [...enPaths].sort()) {
  if (SHARED.has(p) || dePaths.has(p) && !enPaths.has(p)) continue
  lines.push(`${DE}${p} ${EN}${withSlash(p)} 301!`)
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1) }

const header = [
  '# GENERIERT von scripts/generate-host-redirects.ts - nicht von Hand aendern.',
  '# Eine Bereitstellung, zwei Domains: Pfade der jeweils anderen Sprache werden per 301 auf die richtige Domain geleitet.',
  '# Unbekannte Pfade liefern weiterhin 404 (letzte Regel in netlify.toml). Neue Route => Skript neu laufen lassen.',
  '',
]
fs.writeFileSync(path.join(ROOT, 'public/_redirects'), header.concat(lines).join('\n') + '\n')
console.log(`public/_redirects: ${lines.length} Regeln`)
