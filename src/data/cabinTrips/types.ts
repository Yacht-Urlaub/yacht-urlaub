import type { CabinOffer, TripOptionId } from '../cabinOffers'

export type Lang = 'de' | 'en'
/** Frage, Antwort, true = nur solange der Termin buchbar ist (nennt Preis oder Termin) */
export type Faq = [string, string] | [string, string, boolean]
export type TripImage = { src: string; w: number; h: number; alt: string; small?: string; caption?: string; poster?: string; pos?: string; credit?: { text: string; name: string; href: string } }
export type Pic = { src: string; w: number; h: number }
/** Texte einer Toernseite je Sprache. Links in `faq` und `short` als [Text](/pfad). */
export type TripTexts = {
  seoTitle: string; seoDesc: string; h1: string; tag: string
  /** Meta und WhatsApp-Text, sobald der Termin vorbei oder ausgebucht ist (ohne Jahr, Termin und Preis) */
  closed: { seoTitle: string; seoDesc: string; waMsg: string }
  cardTitle: string; heroAlt: string; breadcrumb: string
  short: string; introH: string; intro: string
  skipperName: string; skipperText: string
  yachtName: string; nights: string; cabins: string
  /** Check-in/Check-out mit Datum: nur solange der Termin buchbar ist */
  dateFacts: [string, string][]; facts: [string, string][]
  gallery: TripImage[]
  routeH: string; routeText: string; mapAlt: string; routeNote: string; days: { date: string; place: string; text: string }[]
  yachtH: string; yachtFacts: [string, string][]; yachtText: string; yachtLink?: [string, string]; yachtPhotos: TripImage[]; equipment: string[]; layoutAlt: string
  includedH: string; included: string[]; notIncluded: string[]; optional?: string[]; optionalH?: string
  arrivalH: string; bookFlight: string; arrival: [string, string][]
  goodToKnow: [string, string][]
  /** Namen aus data/reviews.ts, nur wenn die Rezension zu Revier oder Skipper passt; sonst weglassen */
  reviewNames?: string[]; reviewsSub?: string
  faqH: string; faq: Faq[]
  closing: string[]; waMsg: string
  productName: string; productDesc: string
}
/** Ein Toern mit eigener Seite (/kabinen/<slug>, EN /cabin-offers/<slug>) */
export type CabinTrip = {
  offer: CabinOffer
  option: TripOptionId
  path: { de: string; en: string }
  hero: { src: string; small: string; w: number; h: number; og: string; pos?: string }
  cardImg: string
  layout: Pic
  map: Pic
  skipperImg: Pic
  schemaImages: string[]
  /** Vorauswahl im Formular "Kein passender Termin?" */
  area: { de: string; en: string }
  related: { de: [string, string][]; en: [string, string][] }
  texts: Record<Lang, TripTexts>
}
