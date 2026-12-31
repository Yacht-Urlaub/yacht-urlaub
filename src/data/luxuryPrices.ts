// Charterpreise der Luxus-Motoryacht NIKITA (EUR pro Woche): EINE Quelle fuer Preisanzeige, FAQ/Beschreibung und
// Produkt-Schema (ToernDetailPage.tsx, cruisesEn.ts). Jahr/Saison-Ende steht nicht in den Daten -> kein priceValidUntil.
export const LUXURY_PRICES = { off: 100000, peak: 110000 } as const
/** "€ 100 000,-" (Preiskarten der Seite) */
export const luxuryCard = (n: number) => `€ ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},-`
