import type { CabinOffer, TripOptionId } from '../cabinOffers'

export type Lang = 'de' | 'en'
export type TripImage = { src: string; w: number; h: number; alt: string; small?: string; caption?: string; poster?: string }
/** Texte einer Toernseite je Sprache. Links in `faq`, `bookFlight` und `short` als [Text](/pfad). */
export type TripTexts = {
  seoTitle: string; seoDesc: string; h1: string; tag: string
  cardTitle: string; heroAlt: string; breadcrumb: string
  short: string; introH: string; intro: string
  skipperName: string; skipperText: string
  yachtName: string; nights: string; cabins: string
  facts: [string, string][]
  gallery: TripImage[]
  routeH: string; routeText: string; mapAlt: string; routeNote: string; days: { date: string; place: string; text: string }[]
  yachtH: string; yachtFacts: [string, string][]; yachtText: string; yachtPhotos: TripImage[]; equipment: string[]; layoutAlt: string
  includedH: string; included: string[]; notIncluded: string[]; optional: string[]; optionalH: string
  arrivalH: string; bookFlight: string; arrival: [string, string][]
  goodToKnow: [string, string][]
  reviewNames: string[]
  faqH: string; faq: [string, string][]
  closing: string[]; waMsg: string
  productName: string; productDesc: string
}
/** Ein Toern mit eigener Seite (/kabinen/<slug>, EN /cabin-offers/<slug>) */
export type CabinTrip = {
  offer: CabinOffer
  option: TripOptionId
  path: { de: string; en: string }
  anchor: string
  hero: { src: string; small: string; w: number; h: number; og: string }
  cardImg: string
  layout: string
  map: string
  skipperImg: string
  schemaImages: string[]
  related: { de: [string, string][]; en: [string, string][] }
  texts: Record<Lang, TripTexts>
}
