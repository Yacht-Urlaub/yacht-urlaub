#!/usr/bin/env node
//
// Prueft auf den Destinationsseiten (DE und EN), dass alle Routen mit ihren Tagesetappen im ausgelieferten HTML-Snapshot
// stehen, also auch ohne JavaScript lesbar sind (Suchmaschinen, KI-Crawler). Die Seiten zeigen eine Route je Tab; die nicht
// gewaehlten duerfen nur per Attribut "hidden" ausgeblendet sein, nicht fehlen.
//
// Geprueft wird jede Seite unter /destinationen/ und /destinations/ mit role="tablist":
//  - jeder Tab zeigt mit aria-controls auf einen eigenen, vorhandenen Bereich mit role="tabpanel"
//  - genau ein Bereich ist sichtbar, alle anderen tragen "hidden"
//  - jeder Bereich ausser der Uebersicht ("-all") hat eine Etappenliste (<ol>) mit mindestens MIN_DAYS Tagen, jeweils mit Text
//
// Aufruf nach dem Snapshot-Lauf:  node scripts/check-routen.cjs      (Exit-Code 1 bei Fehlern)

const fs = require('node:fs')
const path = require('node:path')

const PUBLIC = path.resolve(__dirname, '..', 'public')
const MIN_DAYS = 5
// Seiten, die Routen-Tabs haben muessen. Neue Destinationsseite mit Routen-Tabs: hier eintragen.
const EXPECTED = ['destinationen/kroatien', 'destinationen/griechenland', 'destinationen/tuerkei', 'destinationen/kanaren', 'destinationen/balearen',
  'destinations/croatia', 'destinations/greece', 'destinations/turkey', 'destinations/canaries', 'destinations/balearic-islands']

const attr = (tag, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(tag) || [])[1]
const text = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

/** Inhalt des <div>, dessen oeffnendes Tag bei start beginnt */
function divContent(html, start) {
  const re = /<div\b[^>]*>|<\/div>/g
  re.lastIndex = start
  let depth = 0
  for (let m; (m = re.exec(html));) {
    depth += m[0][1] === '/' ? -1 : 1
    if (depth === 0) return html.slice(start, m.index)
  }
  return html.slice(start)
}

const errors = []
const seen = new Set()
for (const base of ['destinationen', 'destinations']) {
  for (const slug of fs.readdirSync(path.join(PUBLIC, base))) {
    const file = path.join(PUBLIC, base, slug, 'index.html')
    if (!fs.existsSync(file)) continue
    const page = `${base}/${slug}`
    const html = fs.readFileSync(file, 'utf-8').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '')
    const tabs = [...html.matchAll(/<button\b[^>]*\srole="tab"[^>]*>/g)].map(m => m[0])
    if (!tabs.length) continue
    seen.add(page)
    const ids = tabs.map(t => attr(t, 'aria-controls'))
    if (new Set(ids).size !== ids.length) errors.push(`${page}: mehrere Tabs zeigen auf denselben Bereich (Routen werden erst beim Klick erzeugt?)`)
    let visible = 0
    const out = []
    for (const id of new Set(ids)) {
      const m = new RegExp(`<div\\b[^>]*\\sid="${id}"[^>]*>`).exec(html)
      if (!m || attr(m[0], 'role') !== 'tabpanel') { errors.push(`${page}: Bereich ${id} fehlt im HTML`); continue }
      if (!/\shidden(=|\s|>)/.test(m[0])) visible++
      if (id.endsWith('-all')) continue
      const list = /<ol\b[^>]*>([\s\S]*?)<\/ol>/.exec(divContent(html, m.index))
      const days = list ? list[1].split(/<li\b/).slice(1).map(x => text(`<li${x}`)) : []
      if (days.length < MIN_DAYS) errors.push(`${page}: ${id} hat nur ${days.length} Tagesetappen im HTML`)
      if (days.some(d => d.length < 15)) errors.push(`${page}: ${id} hat eine Tagesetappe ohne Text`)
      out.push(`${id.replace(/^.*-route-/, '')} ${days.length}`)
    }
    if (visible !== 1) errors.push(`${page}: ${visible} sichtbare Bereiche (erwartet: 1)`)
    console.log(`${page.padEnd(28)} ${out.length} Routen, Tage: ${out.join(', ')}`)
  }
}
for (const p of EXPECTED) if (!seen.has(p)) errors.push(`${p}: keine Routen-Tabs im Snapshot gefunden`)
if (errors.length) { console.error(`\n${errors.join('\n')}\n\ncheck-routen: ${errors.length} Fehler`); process.exit(1) }
console.log('\ncheck-routen: OK, alle Routen stehen im HTML')
