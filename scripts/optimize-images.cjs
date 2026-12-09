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
  { src: 'Zielgruppen/beach-blue-sky-cheerful.jpg', out: [
    { name: 'Zielgruppen/beach-blue-sky-1140.webp', w: 1140, q: 72, maxKB: 90, minQ: 60 },
    { name: 'Zielgruppen/beach-blue-sky-800.webp', w: 800, q: 70, maxKB: 60, minQ: 54 } ] },
  // Sehr breite Panoramen (5:1): die Hoehe bestimmt die Darstellung (object-fit: cover), daher keine Verkleinerung, nur WebP
  { src: 'destinationen/kroatien/header_panorma_makarska.jpg', out: [
    { name: 'destinationen/kroatien/header-makarska.webp', w: 2400, q: 68, maxKB: 150, minQ: 56 } ] },
  { src: 'destinationen/griechenland/header_header_greece.jpg', out: [
    { name: 'destinationen/griechenland/header-griechenland.webp', w: 2046, q: 68, maxKB: 150, minQ: 56 } ] },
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
main()
