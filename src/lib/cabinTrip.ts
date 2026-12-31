import { eurDe } from './productSchema'
import { USD_RATE } from '../data/exchangeRate'
import { freeSeats, isFull, isPast, type CabinOffer } from '../data/cabinOffers'

type Lang = 'de' | 'en'
/** Preis fuer die Anzeige: "€ 1.390,–" bzw. "€1,390" (verbindlich ist immer der Euro-Preis) */
export const cabinPrice = (n: number, lang: Lang): string => (lang === 'en' ? `€${n.toLocaleString('en-US')}` : eurDe(n).replace(' ', '\u00a0'))
/** Ungefaehrer Dollar-Betrag, auf 10 gerundet (Kurs nur aus exchangeRate.ts) */
export const usdApprox = (n: number): string => `$${(Math.round(Math.round(n * USD_RATE.usd * 100) / 1000) * 10).toLocaleString('en-US')}`
/** "3 von 6 gebucht, noch 3 frei"; ohne Buchungen "8 Plätze frei, findet ab 6 Personen statt"; Kabinenpreis: "4 Doppelkabinen" */
/** withMin: Mindestteilnehmer nennen (nur Uebersicht; auf den Toernseiten steht die Regel in der FAQ) */
export function seatsText(o: CabinOffer, lang: Lang, withMin = true): string {
  const en = lang === 'en'
  if (isFull(o)) return en ? 'Fully booked' : 'Ausgebucht'
  if (o.unit === 'cabin') return en ? `${o.cabins} double cabins` : `${o.cabins} Doppelkabinen`
  const free = freeSeats(o)
  if (!o.booked) {
    const min = withMin && o.minGuests ? (en ? `, runs with ${o.minGuests} or more guests` : `, findet ab ${o.minGuests} Personen statt`) : ''
    return (en ? `${free} places available` : `${free} Plätze frei`) + min
  }
  return en ? `${o.booked} of ${o.seats} booked, ${free} left` : `${o.booked} von ${o.seats} gebucht, noch ${free} frei`
}
/** Hinweis statt Termin und Preis, wenn der Toern nicht mehr buchbar ist */
export function closedText(o: CabinOffer, lang: Lang): string {
  const en = lang === 'en'
  return isPast(o) ? (en ? 'Next date being planned' : 'Nächster Termin in Planung') : (en ? 'This date is fully booked' : 'Dieser Termin ist ausgebucht')
}
