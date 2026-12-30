import { eurDe } from './productSchema'
import { USD_RATE } from '../data/exchangeRate'
import { freeSeats, type CabinOffer } from '../data/cabinOffers'

type Lang = 'de' | 'en'
/** Preis fuer die Anzeige: "€ 1.390,–" bzw. "€1,390" (verbindlich ist immer der Euro-Preis) */
export const cabinPrice = (n: number, lang: Lang): string => (lang === 'en' ? `€${n.toLocaleString('en-US')}` : eurDe(n).replace(' ', '\u00a0'))
/** Ungefaehrer Dollar-Betrag, auf 10 gerundet (Kurs nur aus exchangeRate.ts) */
export const usdApprox = (n: number): string => `$${(Math.round(Math.round(n * USD_RATE.usd * 100) / 1000) * 10).toLocaleString('en-US')}`
/** "3 von 6 gebucht, noch 3 frei" */
export function seatsText(o: CabinOffer, lang: Lang): string {
  const free = freeSeats(o)
  if (!free) return lang === 'en' ? 'Fully booked' : 'Ausgebucht'
  if (!o.booked) return lang === 'en' ? `${free} places available` : `${free} Plätze frei`
  return lang === 'en' ? `${o.booked} of ${o.seats} booked, ${free} left` : `${o.booked} von ${o.seats} gebucht, noch ${free} frei`
}
