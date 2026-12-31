#!/usr/bin/env node
//
// Erzeugt die optimierten WebP-Fassungen der Bilder, die auf Seiten mit Lighthouse-Hinweisen
// "Bilder passend dimensionieren / effiziente Formate" auffielen (Briefing Performance v2, Punkte P2/P3).
//
// - Originale bleiben liegen, nur die Verweise im Code zeigen auf die neuen Dateien.
// - Dateinamen ohne Leerzeichen und Klammern (Kleinbuchstaben, Bindestriche), Breite oder Zusatz im Namen.
// - Idempotent: bereits aktuelle Ausgaben (neuer als die Quelle) werden uebersprungen, `--force` erzwingt neu.
// - Mit `maxKB` wird die Qualitaet schrittweise gesenkt, bis die Datei klein genug ist (nicht unter `minQ`).
//
// sharp ist bewusst kein devDependency (waere bei jedem Netlify-Build ein unnoetiger Download). Lokal ausfuehren:
//
//   npm i --prefix /tmp/sharp-tools sharp
//   NODE_PATH=/tmp/sharp-tools/node_modules node scripts/optimize-images.cjs [--force]
//
// Neue Bilder: Eintrag in JOBS ergaenzen, Skript laufen lassen, Dateien mit committen.
//
// Zweiter Modus `--schema-crops` (Produkt-Schema / Rich Results, siehe CLAUDE.md "Rich Results / Produkt-Schema"):
//   NODE_PATH=/tmp/sharp-tools/node_modules node scripts/optimize-images.cjs --schema-crops [--force]
// Liest die JSON-LD-Bilder der vorgerenderten Snapshots (public/**/index.html), findet jede URL der Form
// `<slug>-1200x675.jpg` (16:9), `-1200x900.jpg` (4:3) und `-1200x1200.jpg` (1:1), sucht die Quelldatei im selben Ordner
// (Dateiname-Slug wie lib/productSchema.ts: Kleinbuchstaben, Bindestriche; .webp/.jpg/.jpeg/.png, groesste Aufloesung)
// und erzeugt den fehlenden Zuschnitt (cover, JPEG q82). Warnt, wenn die Quelle mehr als 1,25-fach hochskaliert werden
// muesste (dann ein groesseres Foto waehlen). Nach dem Prerender ausfuehren, Dateien mit committen.

const path = require('node:path')
const fs = require('node:fs')

let sharp
try { sharp = require('sharp') } catch {
  console.error('sharp nicht gefunden. Siehe Kopfkommentar (NODE_PATH auf eine sharp-Installation setzen).')
  process.exit(1)
}

const IMAGES = path.resolve(__dirname, '..', 'public', 'images')
const FORCE = process.argv.includes('--force')

// w: maximale Breite (nie hochskalieren), q: Start-Qualitaet, maxKB: Zielgroesse, minQ: Untergrenze fuer die Qualitaet
const JOBS = [
  // Hero-/Header-Bilder: 1600 px fuer Desktop, 800 px fuer Mobil
  { src: 'kabinen/kornaten-bucht-hd.jpg', out: [
    { name: 'kabinen/kornaten-bucht-1600.webp', w: 1600, q: 72, maxKB: 150, minQ: 60 },
    { name: 'kabinen/kornaten-bucht-800.webp', w: 800, q: 70, maxKB: 60, minQ: 54 } ] },
  // Toernseite Dubrovnik (/kabinen/dubrovnik): Hero in 1400/800, Galerie- und Yachtfotos als 640er-Vorschau
  { src: 'kabinen/dubrovnik/gallery/g-dubrovnik-lovrijenac.webp', out: [
    { name: 'kabinen/dubrovnik/gallery/dubrovnik-festung-lovrijenac-1400.webp', w: 1400, q: 72, maxKB: 150, minQ: 60 },
    { name: 'kabinen/dubrovnik/gallery/dubrovnik-festung-lovrijenac-800.webp', w: 800, q: 68, maxKB: 60, minQ: 50 } ] },
  { src: 'kabinen/dubrovnik/gallery/g-mljet-klosterinsel.webp', out: [ { name: 'kabinen/dubrovnik/gallery/g-mljet-klosterinsel-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/dubrovnik/gallery/g-ston-festung.webp', out: [ { name: 'kabinen/dubrovnik/gallery/g-ston-festung-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'destinationen/kroatien/hr-korcula.jpg', out: [ { name: 'kabinen/dubrovnik/gallery/korcula-altstadt-576.webp', w: 576, q: 70, maxKB: 80, minQ: 50 } ] },
  { src: 'kabinen/dubrovnik/hero.webp', out: [ { name: 'kabinen/dubrovnik/hero-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/dubrovnik/flybridge.webp', out: [ { name: 'kabinen/dubrovnik/flybridge-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/dubrovnik/cockpit.webp', out: [ { name: 'kabinen/dubrovnik/cockpit-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/dubrovnik/salon.webp', out: [ { name: 'kabinen/dubrovnik/salon-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/dubrovnik/doppelkabine.webp', out: [ { name: 'kabinen/dubrovnik/doppelkabine-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  // Toernseiten BVI und Phuket: Hero in zwei Groessen, Fotos als 640er-Vorschau
  { src: 'kabinen/karibik-bvi/gallery/g-baths-strand-yacht.webp', out: [
    { name: 'kabinen/karibik-bvi/gallery/bvi-strand-the-baths-1600.webp', w: 1600, q: 72, maxKB: 150, minQ: 60 },
    { name: 'kabinen/karibik-bvi/gallery/bvi-strand-the-baths-800.webp', w: 800, q: 68, maxKB: 60, minQ: 50 } ] },
  { src: 'kabinen/phuket/gallery/g-phra-nang-beach.webp', out: [
    { name: 'kabinen/phuket/gallery/phuket-phra-nang-beach-1400.webp', w: 1400, q: 72, maxKB: 150, minQ: 60 },
    { name: 'kabinen/phuket/gallery/phuket-phra-nang-beach-800.webp', w: 800, q: 68, maxKB: 60, minQ: 50 } ] },
  { src: 'kabinen/karibik-bvi/gallery/g-soggy-dollar.webp', out: [ { name: 'kabinen/karibik-bvi/gallery/g-soggy-dollar-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/karibik-bvi/gallery/g-palmenstrand.webp', out: [ { name: 'kabinen/karibik-bvi/gallery/g-palmenstrand-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/karibik-bvi/hero.webp', out: [ { name: 'kabinen/karibik-bvi/hero-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/karibik-bvi/flybridge.webp', out: [ { name: 'kabinen/karibik-bvi/flybridge-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/karibik-bvi/cockpit.webp', out: [ { name: 'kabinen/karibik-bvi/cockpit-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/karibik-bvi/salon.webp', out: [ { name: 'kabinen/karibik-bvi/salon-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/karibik-bvi/doppelkabine.webp', out: [ { name: 'kabinen/karibik-bvi/doppelkabine-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/phuket/gallery/g-pileh-lagune-luft.webp', out: [ { name: 'kabinen/phuket/gallery/g-pileh-lagune-luft-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/phuket/gallery/g-longtail-pileh.webp', out: [ { name: 'kabinen/phuket/gallery/g-longtail-pileh-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/phuket/gallery/g-sandbank-krabi.webp', out: [ { name: 'kabinen/phuket/gallery/g-sandbank-krabi-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/phuket/gallery/g-tonsai-loh-dalum.webp', out: [ { name: 'kabinen/phuket/gallery/g-tonsai-loh-dalum-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'kabinen/phuket/flybridge.webp', out: [ { name: 'kabinen/phuket/flybridge-640.webp', w: 640, q: 72, maxKB: 60, minQ: 54 } ] },
  { src: 'Zielgruppen/beach-blue-sky-cheerful.jpg', out: [
    { name: 'Zielgruppen/beach-blue-sky-1140.webp', w: 1140, q: 72, maxKB: 90, minQ: 60 },
    { name: 'Zielgruppen/beach-blue-sky-800.webp', w: 800, q: 70, maxKB: 60, minQ: 54 } ] },
  // Sehr breite Panoramen (5:1): die Hoehe bestimmt die Darstellung (object-fit: cover), daher keine Verkleinerung, nur WebP
  { src: 'destinationen/kroatien/header_panorma_makarska.jpg', out: [
    { name: 'destinationen/kroatien/header-makarska.webp', w: 2400, q: 68, maxKB: 150, minQ: 56 } ] },
  { src: 'destinationen/griechenland/header_header_greece.jpg', out: [
    { name: 'destinationen/griechenland/header-griechenland.webp', w: 2046, q: 68, maxKB: 150, minQ: 56 } ] },
  // Skipper-/Bordservice-Seite (/charter/skipper-und-bord-service): Hero in 1600/800, Skipper-Foto, Essensbilder als Galerie
  { src: 'charter/skipper-header.jpg', out: [
    { name: 'charter/skipper-header-1600.webp', w: 1600, q: 72, maxKB: 150, minQ: 60 },
    { name: 'charter/skipper-header-800.webp', w: 800, q: 70, maxKB: 60, minQ: 54 } ] },
  { src: 'charter/skipper-hd.jpg', out: [
    { name: 'charter/skipper-hd-1200.webp', w: 1200, q: 72, maxKB: 110, minQ: 58 } ] },
  { src: 'charter/Tacos.jpg', out: [
    { name: 'charter/tacos-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'charter/fruehstueck-an-bord.jpg', out: [
    { name: 'charter/fruehstueck-an-bord-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'charter/essen-an-bord.png', out: [
    { name: 'charter/essen-an-bord-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'charter/typisches-fruehstueck.jpg', out: [
    { name: 'charter/typisches-fruehstueck-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'charter/bordservice.jpg', out: [
    { name: 'charter/bordservice-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  // Inhaltsbilder: auf die Anzeigebreite (mit Reserve fuer 2x) verkleinern
  { src: 'packages/dalmatien/gallery/Kat-Bug.webp', out: [
    { name: 'packages/dalmatien/gallery/kat-bug-1200.webp', w: 1200, q: 72, maxKB: 110, minQ: 58 } ] },
  { src: 'packages/Kornaten/Kornaten mit Legende.png', out: [
    // Karte mit Beschriftung: hoehere Qualitaet, damit der Text scharf bleibt
    { name: 'packages/Kornaten/kornaten-karte-1300.webp', w: 1300, q: 82, maxKB: 160, minQ: 70 } ] },
  { src: 'packages/dalmatien/gallery/WP_20150818_001.jpg', out: [
    { name: 'packages/dalmatien/gallery/dalmatien-galerie-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'toerns/card-freunde.webp', out: [
    { name: 'toerns/card-freunde-800.webp', w: 800, q: 68, maxKB: 50, minQ: 56 } ] },
  // Paket-Karten (Startseite, Uebersichten) und Paket-Heros
  { src: 'packages/dalmatien/gallery/Segeln in Dalmatien.png', out: [
    { name: 'packages/dalmatien/gallery/segeln-in-dalmatien-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'packages/Griechenland/gallery/Navajo Bucht - Griechenland.jpg', out: [
    { name: 'packages/Griechenland/gallery/navajo-bucht-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'packages/Karibik-BVI/gallery/Sandy Cay.jpg', out: [
    { name: 'packages/Karibik-BVI/gallery/sandy-cay-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'packages/Istrien/gallery/Istrien.webp', out: [
    { name: 'packages/Istrien/gallery/istrien-karte-800.webp', w: 800, q: 72, maxKB: 70, minQ: 58 } ] },
  { src: 'packages/Karibik-Grenadinen/gallery/Tobago.webp', out: [
    { name: 'packages/Karibik-Grenadinen/gallery/tobago-1600.webp', w: 1600, q: 72, maxKB: 150, minQ: 60 },
    { name: 'packages/Karibik-Grenadinen/gallery/tobago-800.webp', w: 800, q: 70, maxKB: 70, minQ: 56 } ] },
  // Sehr breite Streifen-Heros (3628x516, 2160x400): bei object-fit: cover bestimmt die Hoehe die Darstellung -> Originalgroesse
  // behalten, nur WebP (ohne -1600/-800-Paar, daher kein srcset in HeroImage)
  { src: 'packages/Istrien/20190502_091737.jpg', out: [
    { name: 'packages/Istrien/istrien-hero.webp', w: 3628, q: 66, maxKB: 160, minQ: 52 } ] },
  { src: 'packages/dalmatien/split.jpg', out: [
    { name: 'packages/dalmatien/split.webp', w: 2160, q: 66, maxKB: 160, minQ: 52 } ] },
  // Porto-Heli-Routenkarte: Anzeige hoechstens ca. 680 px breit -> 700er-Variante fuer srcset (1050 px bleibt fuer 2x/Retina)
  ...['de', 'en'].map(l => ({ src: `porto-heli/route-map-${l}.webp`, out: [
    { name: `porto-heli/route-map-${l}-700.webp`, w: 700, q: 82, maxKB: 70, minQ: 70 } ] })),
  // Porto Heli (Tagesbilder und Yachten, Anzeige hoechstens ca. 600 px breit)
  ...['ela2', 'leo2', 'naf3', 'ph1', 'spe1'].map(k => ({ src: `porto-heli/d-${k}.jpg`, out: [
    { name: `porto-heli/d-${k}.webp`, w: 900, q: 72, maxKB: 70, minQ: 58 } ] })),
  ...['l38', 'l42', 'l43', 'l46'].map(k => ({ src: `porto-heli/y-${k}.jpg`, out: [
    { name: `porto-heli/y-${k}.webp`, w: 900, q: 72, maxKB: 60, minQ: 58 } ] })),
]

async function encode(srcFile, o) {
  const meta = await sharp(srcFile).metadata()
  const width = Math.min(o.w, meta.width)
  let q = o.q
  for (;;) {
    const buf = await sharp(srcFile).resize({ width, withoutEnlargement: true }).webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer()
    if (!o.maxKB || buf.length <= o.maxKB * 1024 || q - 4 < (o.minQ ?? 50)) return { buf, q, width, height: Math.round(meta.height * width / meta.width) }
    q -= 4
  }
}

async function main() {
  let done = 0, skipped = 0
  for (const job of JOBS) {
    const srcFile = path.join(IMAGES, job.src)
    if (!fs.existsSync(srcFile)) { console.error('fehlt:', job.src); process.exitCode = 1; continue }
    for (const o of job.out) {
      const outFile = path.join(IMAGES, o.name)
      if (!FORCE && fs.existsSync(outFile) && fs.statSync(outFile).mtimeMs >= fs.statSync(srcFile).mtimeMs) { skipped++; continue }
      const r = await encode(srcFile, o)
      fs.writeFileSync(outFile, r.buf)
      const over = o.maxKB && r.buf.length > o.maxKB * 1024 ? '  (ueber Ziel, Qualitaetsgrenze erreicht)' : ''
      console.log(`${o.name}  ${r.width}x${r.height}  q${r.q}  ${Math.round(r.buf.length / 1024)} KB  (Quelle ${Math.round(fs.statSync(srcFile).size / 1024)} KB)${over}`)
      done++
    }
  }
  console.log(`${done} erzeugt, ${skipped} uebersprungen`)
}
// ── Modus --schema-crops ──────────────────────────────────────────────────────────────────────────────────────────────
const slugify = t => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const CROP_RE = /\/images\/[^"'\\<>\s]+?-1200x(675|900|1200)\.jpg/g
const MAX_UPSCALE = 1.25
// Ausnahmen mit Begruendung: es gibt (noch) kein groesseres Foto vom Toern. Bei neuem Foto hier streichen.
const UPSCALE_OK = {
  'kabinen/phuket/gallery/g-longtail-pileh': 1.45, // 1400x840, alle Phuket-Fotos sind unter 850 px hoch (nur 1:1 betroffen)
}

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git' && e.name !== 'images') walk(f, acc) } else if (e.name === 'index.html') acc.push(f)
  }
  return acc
}

async function schemaCrops() {
  const PUBLIC = path.resolve(__dirname, '..', 'public')
  const urls = new Set()
  const files = [...walk(PUBLIC), ...['home-de.html', 'home-en.html'].map(f => path.resolve(__dirname, '..', 'prerendered', f)).filter(fs.existsSync)]
  for (const f of files) for (const m of fs.readFileSync(f, 'utf-8').matchAll(CROP_RE)) urls.add(decodeURI(m[0]))
  let made = 0, skipped = 0, bad = 0
  for (const url of [...urls].sort()) {
    const rel = url.replace(/^\/images\//, '')
    const dir = path.dirname(rel)
    const m = /^(.*)-1200x(675|900|1200)\.jpg$/.exec(path.basename(rel))
    const slug = m[1], h = Number(m[2])
    const absDir = path.join(IMAGES, dir)
    const cands = fs.existsSync(absDir) ? fs.readdirSync(absDir).filter(n => /\.(webp|jpe?g|png)$/i.test(n) && !/-1200x(675|900|1200)\.jpg$/.test(n) && slugify(n.replace(/\.[a-z0-9]+$/i, '')) === slug) : []
    if (!cands.length) { console.error('Quelle fehlt fuer', url); bad++; continue }
    let best = null
    for (const n of cands) { const meta = await sharp(path.join(absDir, n)).metadata(); const px = meta.width * meta.height; if (!best || px > best.px) best = { n, px, w: meta.width, h: meta.height } }
    const out = path.join(IMAGES, rel)
    const srcFile = path.join(absDir, best.n)
    if (!FORCE && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(srcFile).mtimeMs) { skipped++; continue }
    const scale = Math.max(1200 / best.w, h / best.h)
    if (scale > (UPSCALE_OK[`${dir}/${slug}`] || MAX_UPSCALE)) { console.error(`ZU KLEIN: ${dir}/${best.n} (${best.w}x${best.h}) muesste ${scale.toFixed(2)}-fach auf 1200x${h} hochskaliert werden`); bad++ }
    await sharp(srcFile).resize({ width: 1200, height: h, fit: 'cover', position: 'centre' }).jpeg({ quality: 82, mozjpeg: true }).toFile(out)
    console.log(`${rel}  <-  ${best.n} (${best.w}x${best.h})`)
    made++
  }
  console.log(`${made} Zuschnitte erzeugt, ${skipped} uebersprungen, ${bad} Probleme (${urls.size} Schema-Bild-URLs)`)
  if (bad) process.exitCode = 1
}

if (process.argv.includes('--schema-crops')) schemaCrops()
else main()
