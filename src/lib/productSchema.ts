// Zentrale Erzeugung des Produkt-Schemas (JSON-LD) fuer Google-Produkt-Snippets (Preis + Bilder).
//
// Grundregeln (verbindlich, siehe CLAUDE.md "Rich Results / Produkt-Schema"):
// - KEINE erfundenen Preise. Ein Offer entsteht nur, wenn die Preise uebergeben werden, die auch SICHTBAR auf der Seite
//   stehen, und zwar aus derselben Datenquelle, die die sichtbare Anzeige speist (nie Zahlen im Schema doppelt pflegen).
// - Kein Preis -> Product ohne offers (oder, bei reinen Anfrage-Seiten, gar kein Product).
// - 1 Preis (oder lauter gleiche) -> Offer; mehrere verschiedene Preise -> AggregateOffer (lowPrice/highPrice/offerCount).
// - priceValidUntil nur, wenn die Daten ein Ende (Saison, Abreise) hergeben. Nichts raten.
// - image: Array aus Zuschnitten 16:9, 4:3, 1:1 (je 1200 px breit, JPG). Die Zuschnitte erzeugt
//   `node scripts/optimize-images.cjs --schema-crops` aus den Snapshots; scripts/check-schema.cjs prueft sie.
//
// Einbindung: <SEO product={{ name, description, images, prices }} /> (siehe components/SEO.tsx).

export type Availability = 'InStock' | 'LimitedAvailability' | 'PreOrder' | 'SoldOut' | 'OutOfStock'

export type ProductOffer = {
  /** Bezeichnung des Einzelangebots (z. B. "Phuket, 02.-13.02.2027") */
  name?: string
  price: number
  url?: string
  availability?: Availability
  /** ISO-Datum (YYYY-MM-DD), z. B. Abreisetag */
  validUntil?: string
}

export type ProductInput = {
  name: string
  description: string
  /** Quell-Bilder der Seite (Reihenfolge = Prioritaet, mindestens 1200 px breit; Hero zuerst, dann Galerie). */
  images: string[]
  /** Sichtbare Preise der Seite (Zahlen, EUR), aus derselben Quelle wie die Preisanzeige. Leer = kein Offer. */
  prices?: number[]
  /** Alternativ: Einzelangebote mit eigenem Preis/Datum. Dann entsteht AggregateOffer mit verschachtelten Offers. */
  offers?: ProductOffer[]
  currency?: 'EUR'
  availability?: Availability
  priceValidUntil?: string
  /** Standard: Yacht-Urlaub bzw. Yacht-Holiday; bei Yachtmodellen die Werft */
  brand?: string
  /** Standard: kanonische Adresse der Seite */
  url?: string
  /** Weitere Product-Felder (z. B. additionalProperty) */
  extra?: Record<string, unknown>
}

export const CROP_SIZES = {
  '16x9': [1200, 675],
  '4x3': [1200, 900],
  '1x1': [1200, 1200],
} as const
export type CropRatio = keyof typeof CROP_SIZES

/** Dateiname-Slug (identisch zu scripts/optimize-images.cjs): ohne Umlaute/Leerzeichen, klein, Bindestriche. */
export function slugify(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Pfad des Zuschnitts zu einem Quellbild: /images/x/Split 1.webp -> /images/x/split-1-1200x675.jpg */
export function cropPath(src: string, ratio: CropRatio): string {
  const clean = src.split('?')[0]
  const slash = clean.lastIndexOf('/')
  const dir = clean.slice(0, slash + 1)
  const file = clean.slice(slash + 1).replace(/\.[a-z0-9]+$/i, '')
  const [w, h] = CROP_SIZES[ratio]
  return `${dir}${slugify(file)}-${w}x${h}.jpg`
}

const abs = (base: string, p: string) => (p.startsWith('http') ? p : `${base}${p}`)

/**
 * image-Array fuer das Schema: erstes Foto in 16:9, 4:3 und 1:1, die naechsten zwei Fotos in 16:9
 * (= bis zu 3 verschiedene Fotos, 5 Zuschnitte). Bereits fertige URLs (http...) bleiben unveraendert.
 */
export function schemaImages(sources: string[], base: string): string[] {
  const uniq = [...new Set(sources.filter(Boolean))].slice(0, 3)
  const out: string[] = []
  uniq.forEach((src, i) => {
    if (src.startsWith('http')) { out.push(src); return }
    const ratios: CropRatio[] = i === 0 ? ['16x9', '4x3', '1x1'] : ['16x9']
    ratios.forEach(r => out.push(abs(base, encodeURI(cropPath(src, r)))))
  })
  return out
}

const AVAIL = (a: Availability) => `https://schema.org/${a}`

export function buildProductSchema(
  input: ProductInput,
  ctx: { base: string; url: string; brand: string },
): Record<string, unknown> {
  const currency = input.currency ?? 'EUR'
  const url = input.url ?? ctx.url
  const entries: ProductOffer[] = input.offers?.length
    ? input.offers
    : (input.prices ?? []).map(price => ({ price }))
  const valid = entries.filter(e => Number.isFinite(e.price) && e.price > 0)
  const prices = valid.map(e => e.price)
  const distinct = [...new Set(prices)]

  const product: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    description: input.description,
    image: schemaImages(input.images, ctx.base),
    url,
    brand: { '@type': 'Brand', name: input.brand ?? ctx.brand },
    ...(input.extra ?? {}),
  }

  if (valid.length === 0) return product // kein Preis -> kein Offer, nichts erfinden

  const availability = AVAIL(input.availability ?? 'InStock')
  const singleOffer = (e: ProductOffer) => ({
    '@type': 'Offer',
    ...(e.name ? { name: e.name } : {}),
    price: e.price,
    priceCurrency: currency,
    availability: AVAIL(e.availability ?? input.availability ?? 'InStock'),
    url: e.url ?? url,
    ...((e.validUntil ?? input.priceValidUntil) ? { priceValidUntil: e.validUntil ?? input.priceValidUntil } : {}),
  })

  if (distinct.length === 1 && valid.length === 1) {
    product.offers = singleOffer(valid[0])
  } else if (distinct.length === 1) {
    // mehrere Eintraege, aber ein einziger Preis -> ein Offer
    product.offers = singleOffer({ ...valid[0] })
  } else {
    product.offers = {
      '@type': 'AggregateOffer',
      priceCurrency: currency,
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: valid.length,
      availability,
      url,
      ...(input.priceValidUntil ? { priceValidUntil: input.priceValidUntil } : {}),
      ...(input.offers?.length ? { offers: valid.map(singleOffer) } : {}),
    }
  }
  return product
}

/** Euro-Betrag so, wie ihn die Seiten sichtbar anzeigen (nur fuer Daten, die als Zahl gepflegt werden). */
export function eurDe(n: number): string {
  return `€ ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')},–`
}
export function eurEn(n: number): string {
  return `€ ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.–`
}
