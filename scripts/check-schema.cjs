#!/usr/bin/env node
//
// Build-Pruefung fuer Produkt-Snippets (Rich Results), siehe CLAUDE.md "Rich Results / Produkt-Schema".
// Laeuft NACH dem Prerender (und nach `optimize-images.cjs --schema-crops`) ueber alle Snapshots beider Domains:
//
//   node scripts/check-schema.cjs
//
// Schlaegt fehl (Exit 1), wenn
//  1. eine Seite sichtbare Euro-Preise zeigt, aber kein Product mit Offer/AggregateOffer im Schema hat
//     (ausser sie steht mit Begruendung in EXCLUDE),
//  2. ein Preis im Schema (price, lowPrice, highPrice, verschachtelte Offers) NICHT im sichtbaren Text der Seite vorkommt,
//  3. das Product weniger als 3 image-Eintraege hat, obwohl die Seite genug Fotos zeigt, oder ein Zuschnitt
//     (-1200x675/-1200x900/-1200x1200.jpg) fehlt bzw. nicht exakt diese Abmessungen hat,
//  4. Offer-Details nicht stimmen (Waehrung EUR, url = Canonical der Seite, offerCount >= Anzahl verschiedener Preise,
//     lowPrice <= highPrice),
//  5. eine Seite mit Offer keine sichtbaren Preise hat (= erfundener Preis) oder mehrere Products enthaelt,
//  6. validFrom/priceValidUntil kein ISO-Datum (YYYY-MM-DD) ist oder validFrom nach priceValidUntil liegt,
//  7. ein Offer weder validFrom hat noch die Seite mit Begruendung in NO_VALID_FROM steht (Google meldet sonst
//     "Feld validFrom fehlt" bei den Haendlereintraegen; Datum nur aus den Daten, nie erfinden).
// Gilt fuer DE und EN. Seiten ohne Preis (z. B. Yachtmodelle mit "Angebot anfragen") bekommen bewusst kein Offer.
const fs = require('node:fs')
const path = require('node:path')
const { ROOT, pages, jsonLdNodes, visibleText, visiblePrices } = require('./snapshot-paths.cjs')

// Seiten mit sichtbaren Euro-Betraegen, die KEIN buchbares Produkt mit festem Preis sind. Begruendung ist Pflicht.
const EXCLUDE = [
  [/^\/$/, 'Startseite: Uebersicht mit Paket-Kacheln; jedes Paket hat eine eigene Produktseite mit Offer'],
  [/^\/(faq)$/, 'FAQ: Preise nur als Beispiele im Fliesstext, kein eigenes Angebot'],
  [/^\/news\//, 'Nachrichten/Event-Rueckblick: Preise sind Verweise auf die Angebote (Kabinen), nicht das Produkt der Seite'],
  [/^\/(segelurlaub|sailing-holiday)$/, 'Uebersicht mit mehreren Produkten; jedes Angebot hat eine eigene Produktseite mit Offer'],
  [/^\/(destinationen|destinations)\//, 'Reiseziel-Seite (TouristDestination): Preise nur als Richtwerte im Text, Angebot steht auf der Produktseite'],
  [/^\/(toernberichte|trip-reports)\//, 'Toernbericht (Erfahrungsbericht): einzelne Preise nur beilaeufig im Text'],
  [/^\/(toerns|cruises)$/, 'Uebersicht mit mehreren Produkten; jedes Angebot hat eine eigene Produktseite mit Offer'],
  [/^\/(packages|pakete)$/, 'Uebersicht mit mehreren Produkten; jedes Paket hat eine eigene Produktseite mit Offer'],
  [/^\/(yachten|yachts)(\/|$)/, 'Yachtuebersicht/-details ohne feste Preisangabe fuer ein Angebot'],
  [/^\/jci-sailing$/, 'JCI Sail Retreat (eigenstaendige EN-Event-Landingpage): Preise gelten fuer genau diesen Termin, kein Preisstand-Datum in den Daten; stattdessen Event-Schema ohne Offer'],
]
const excluded = p => EXCLUDE.find(([re]) => re.test(p))?.[1]

// Seiten mit Offer, fuer die die Daten KEIN Datum "Preis gilt ab" hergeben (validFrom wird dann bewusst weggelassen,
// nie geraten). Begruendung ist Pflicht. Neue Seite mit Preis: validFrom aus den Daten setzen (z. B. Preisstand) oder
// hier mit Begruendung eintragen. Sobald die Daten ein Datum bekommen, die Seite hier streichen und validFrom setzen.
const NO_VALID_FROM = [
  [/^\/(kabinen|cabin-offers)(\/|$)/, 'Kabinen-Angebote (cabinOffers.ts): Daten nennen nur Abreise- und Rueckreisetag je Angebot, keinen Beginn der Preisgueltigkeit'],
  [/^\/sailaway$/, 'sail away: Preis pro Person, Termine auf Anfrage, kein Datum in den Daten'],
  [/^\/yoga$/, 'Yoga-Retreat (YOGA_PRICES): feste Preise ohne Datum/Saison in den Daten'],
  [/^\/(toerns|cruises)\/luxury$/, 'Luxus-Yacht (luxuryPrices.ts): Wochenpreise ohne Jahr/Saison in den Daten'],
  [/^\/(packages\/|cruises\/(?!porto-heli$))/, 'Pakete (Packages.tsx priceBlocks): Preise ohne Saison- oder Stand-Datum in den Daten'],
]
const noValidFromWhy = p => NO_VALID_FROM.find(([re]) => re.test(p))?.[1]
const ISO = /^\d{4}-\d{2}-\d{2}$/
const isDate = v => ISO.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().startsWith(v)
const IMG_RE = /-1200x(675|900|1200)\.jpg$/
const SIZES = { 675: [1200, 675], 900: [1200, 900], 1200: [1200, 1200] }

let sharp
try { sharp = require('sharp') } catch { /* Abmessungen nur pruefen, wenn sharp da ist */ }

const errors = []
const rows = []
const noOffer = []
const noFrom = []

async function main() {
  for (const p of pages()) {
    const tag = `${p.host.toUpperCase()} ${p.urlPath}`
    if (!p.html) { errors.push(`${tag}: Snapshot fehlt (${path.relative(ROOT, p.file)})`); continue }
    const text = visibleText(p.html)
    const vis = visiblePrices(text)
    const nodes = jsonLdNodes(p.html)
    const products = nodes.filter(n => [].concat(n['@type']).includes('Product'))
    const withOffer = products.filter(n => n.offers)
    const err = m => errors.push(`${tag}: ${m}`)

    if (products.length > 1) err(`${products.length} Product-Knoten (erwartet: hoechstens 1)`)

    if (!withOffer.length) {
      const why = excluded(p.urlPath)
      if (vis.size && !why) err(`sichtbare Preise (${[...vis].slice(0, 6).join(', ')}) aber kein Product mit Offer im Schema`)
      if (vis.size || products.length) noOffer.push(`${tag}${why ? `  [bewusst ohne Offer: ${why}]` : products.length ? '  [Product ohne Preis]' : ''}`)
      continue
    }

    const pr = withOffer[0]
    const offers = [].concat(pr.offers)
    const prices = []
    const walk = o => {
      if (o.price != null) prices.push(Number(o.price))
      if (o.lowPrice != null) prices.push(Number(o.lowPrice))
      if (o.highPrice != null) prices.push(Number(o.highPrice))
      // Pflichtfelder nach Googles Product-Snippet-Leitfaden (lokale Naeherung der Rich-Results-Pruefung)
      if (o['@type'] === 'Offer' && !(Number(o.price) > 0)) err('Offer ohne gueltigen price')
      if (o['@type'] === 'AggregateOffer' && !(Number(o.lowPrice) > 0)) err('AggregateOffer ohne gueltigen lowPrice')
      if (o.availability && !/^https:\/\/schema\.org\/(InStock|LimitedAvailability|PreOrder|SoldOut|OutOfStock|OnlineOnly|InStoreOnly|BackOrder|Discontinued|PreSale)$/.test(o.availability)) err(`availability ${o.availability} ungueltig`)
      if (o.priceValidUntil && !isDate(o.priceValidUntil)) err(`priceValidUntil ${o.priceValidUntil} kein ISO-Datum`)
      if (o.validFrom && !isDate(o.validFrom)) err(`validFrom ${o.validFrom} kein ISO-Datum`)
      if (isDate(o.validFrom || '') && isDate(o.priceValidUntil || '') && o.validFrom > o.priceValidUntil) err(`validFrom ${o.validFrom} liegt nach priceValidUntil ${o.priceValidUntil}`)
      if (o.priceCurrency !== 'EUR') err(`priceCurrency ${o.priceCurrency} (erwartet EUR)`)
      const u = o.url
      const canon = (/<link rel="canonical" href="([^"]+)"/.exec(p.html) || [])[1]
      if (u && canon && u !== canon) err(`Offer-url ${u} weicht vom Canonical ${canon} ab`)
      if (o['@type'] === 'AggregateOffer') {
        if (Number(o.lowPrice) > Number(o.highPrice)) err('lowPrice > highPrice')
        const distinct = new Set((o.offers || []).map(x => Number(x.price)))
        if (Number(o.offerCount) < Math.max(2, distinct.size)) err(`offerCount ${o.offerCount} zu klein`)
      }
      for (const x of o.offers || []) walk(x)
    }
    offers.forEach(walk)
    // validFrom: am Offer bzw. AggregateOffer (oder an allen verschachtelten Einzelangeboten) vorhanden?
    const hasFrom = o => !!o.validFrom || (Array.isArray(o.offers) && o.offers.length > 0 && o.offers.every(hasFrom))
    const fromOk = offers.every(hasFrom)
    const noFromWhy = noValidFromWhy(p.urlPath)
    if (!fromOk) {
      if (noFromWhy) noFrom.push(`${tag}  [${noFromWhy}]`)
      else err('Offer ohne validFrom und Seite nicht in NO_VALID_FROM: validFrom aus den Daten setzen (z. B. Preisstand) oder mit Begruendung eintragen (nichts erfinden)')
    } else if (noFromWhy) err('hat validFrom, steht aber noch in NO_VALID_FROM (Eintrag streichen)')
    const missing = [...new Set(prices)].filter(n => !vis.has(n))
    if (missing.length) err(`Schema-Preis nicht sichtbar auf der Seite: ${missing.join(', ')} (sichtbar: ${[...vis].slice(0, 12).join(', ')})`)
    if (!vis.size) err('Offer im Schema, aber keine sichtbaren Preise (erfundener Preis?)')

    // Bilder
    if (!pr.name || !pr.description || !pr.brand || !pr.url) err('Product ohne name/description/brand/url')
    const imgs = [].concat(pr.image || []).map(i => (typeof i === 'string' ? i : i && i.url)).filter(Boolean)
    const pagePhotos = new Set([...(/<body[\s\S]*<\/body>/i.exec(p.html) || [''])[0].matchAll(/<img\b[^>]*?\ssrc="(\/images\/[^"]+)"/g)].map(m => m[1])).size
    if (imgs.length < 3 && pagePhotos >= 3) err(`image hat nur ${imgs.length} Eintraege, Seite zeigt ${pagePhotos} Fotos`)
    if (imgs.length < 3) err(`image hat nur ${imgs.length} Eintraege (mindestens 3: Zuschnitte 16:9, 4:3, 1:1 plus weitere Fotos)`)
    const ratios = new Set()
    for (const u of imgs) {
      if (!u.startsWith(p.base + '/')) { err(`Bild-URL ${u} nicht auf der Domain der Seite`); continue }
      const m = IMG_RE.exec(u)
      if (!m) { err(`Bild ${u} ist kein Zuschnitt (-1200x675/900/1200.jpg)`); continue }
      ratios.add(m[1])
      const file = path.join(ROOT, 'public', decodeURI(u.slice(p.base.length)))
      if (!fs.existsSync(file)) { err(`Zuschnitt fehlt: ${path.relative(ROOT, file)} (node scripts/optimize-images.cjs --schema-crops)`); continue }
      if (sharp) {
        const meta = await sharp(file).metadata()
        const [w, h] = SIZES[m[1]]
        if (meta.width !== w || meta.height !== h) err(`Zuschnitt ${path.basename(file)} ist ${meta.width}x${meta.height}, erwartet ${w}x${h}`)
      }
    }
    for (const r of ['675', '900', '1200']) if (!ratios.has(r)) err(`kein Zuschnitt im Format ${{ 675: '16:9', 900: '4:3', 1200: '1:1' }[r]}`)

    const o0 = offers[0]
    rows.push({ tag, type: o0['@type'], low: o0.lowPrice ?? o0.price, high: o0.highPrice ?? o0.price, count: o0.offerCount ?? 1, images: imgs.length, valid: o0.priceValidUntil || '-', from: o0.validFrom || '-' })
  }

  const pad = (s, n) => String(s).padEnd(n)
  console.log('\nSeiten mit Produkt-Snippet:')
  for (const r of rows) console.log(`  ${pad(r.tag, 58)} ${pad(r.type, 15)} ${pad(`${r.low}${r.high !== r.low ? `-${r.high}` : ''}`, 14)} Angebote:${pad(r.count, 5)} Bilder:${pad(r.images, 3)} ab:${pad(r.from, 11)} bis:${r.valid}`)
  console.log(`\nSeiten mit Offer OHNE validFrom (kein Datum in den Daten, bewusst weggelassen) (${noFrom.length}):`)
  for (const n of noFrom) console.log('  ' + n)
  console.log(`\nSeiten mit sichtbaren Preisen bzw. Product OHNE Offer (${noOffer.length}):`)
  for (const n of noOffer) console.log('  ' + n)
  if (errors.length) {
    console.error(`\n${errors.length} Fehler:`)
    for (const e of errors) console.error('  ✗ ' + e)
    process.exit(1)
  }
  console.log(`\ncheck-schema: OK (${rows.length} Seiten mit Offer)`)
}
main()
