// Kabinen-Angebote: EINE Datenquelle fuer die sichtbare Preisanzeige (components/*Offer.tsx, News-Seite) UND das
// Produkt-Schema (pages/KabinenPage.tsx). Preise nie an anderer Stelle als Zahl oder Text doppelt pflegen.
export type CabinOffer = {
  id: 'phuket' | 'bvi' | 'dubrovnik' | 'kohChang'
  /** Preis in EUR pro Kabine (Phuket, Koh Chang) bzw. pro Koje (BVI, Dubrovnik) */
  price: number
  /** Abreise- und Rueckreisetag (ISO) */
  from: string
  to: string
  soldOut?: boolean
}

export const CABIN_OFFERS: Record<CabinOffer['id'], CabinOffer> = {
  phuket: { id: 'phuket', price: 5600, from: '2027-02-02', to: '2027-02-13' },
  bvi: { id: 'bvi', price: 2330, from: '2027-02-27', to: '2027-03-09' },
  dubrovnik: { id: 'dubrovnik', price: 1390, from: '2027-06-05', to: '2027-06-12' },
  kohChang: { id: 'kohChang', price: 3550, from: '2026-12-09', to: '2026-12-20', soldOut: true },
}
