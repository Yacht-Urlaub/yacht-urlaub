#!/usr/bin/env node
//
// Erzeugt die Bild-Sitemaps (Google-Erweiterung xmlns:image): public/sitemap-images.xml (DE) und
// public/sitemap-images-en.xml (EN). Pro Seite der normalen Sitemaps werden alle echten <img src>-Bilder des
// vorgerenderten Snapshots eingetragen (Hero + Galerie) plus die Bilder des Produkt-Schemas (Zuschnitte 16:9/4:3/1:1).
// Referenziert in public/robots.txt. Ablauf nach dem Prerender und nach `optimize-images.cjs --schema-crops`:
//
//   node scripts/generate-image-sitemaps.cjs
//
const fs = require('node:fs')
const path = require('node:path')
const { ROOT, pages, decode, jsonLdNodes } = require('./snapshot-paths.cjs')

const SKIP = /\/images\/(logos|partner|Zahlungsanbieter Logos|flip-boxes)\//i
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const imgsOf = (p) => {
  const found = new Set()
  const add = u => {
    if (!u) return
    let url = decode(u.trim())
    if (url.startsWith('/')) url = p.base + url
    if (!url.startsWith(p.base + '/images/') || SKIP.test(url) || /\.svg(\?|$)/i.test(url)) return
    found.add(encodeURI(decodeURI(url)))
  }
  const body = (/<body[\s\S]*<\/body>/i.exec(p.html) || [''])[0]
  for (const m of body.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)) add(m[1])
  for (const n of jsonLdNodes(p.html)) {
    const im = n.image
    for (const u of Array.isArray(im) ? im : im ? [im] : []) add(typeof u === 'string' ? u : u && u.url)
  }
  return [...found].slice(0, 1000)
}

const out = { de: [], en: [] }
let total = 0
for (const p of pages()) {
  if (!p.html) continue
  const imgs = imgsOf(p)
  if (!imgs.length) continue
  total += imgs.length
  out[p.host].push(`  <url>\n    <loc>${esc(p.loc)}</loc>\n${imgs.map(u => `    <image:image><image:loc>${esc(u)}</image:loc></image:image>`).join('\n')}\n  </url>`)
}
const files = { de: 'sitemap-images.xml', en: 'sitemap-images-en.xml' }
for (const host of ['de', 'en']) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${out[host].join('\n')}\n</urlset>\n`
  fs.writeFileSync(path.join(ROOT, 'public', files[host]), xml)
  console.log(`${files[host]}: ${out[host].length} Seiten`)
}
console.log(`${total} Bild-Eintraege`)
