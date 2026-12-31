// Kabinen-Angebote: EINE Datenquelle fuer die sichtbare Preisanzeige (components/*Offer.tsx, News-Seite) UND das
// Produkt-Schema (pages/KabinenPage.tsx). Preise nie an anderer Stelle als Zahl oder Text doppelt pflegen.
export type CabinOffer = {
  id: 'phuket' | 'bvi' | 'dubrovnik' | 'kohChang'
  /** Preis in EUR pro Kabine (Phuket, Koh Chang) bzw. pro Koje (BVI, Dubrovnik) */
  price: number
  /** Abreise- und Rueckreisetag (ISO) */
  from: string
  to: string
  /** Preis je Koje (Person) oder je Doppelkabine (1 oder 2 Personen) */
  unit: 'berth' | 'cabin'
  /** Seit wann der Preis auf der Website steht (Schema: validFrom) */
  validFrom?: string
  soldOut?: boolean
  /** Frueherer Preis (durchgestrichen), nur wenn er auch bisher sichtbar war */
  oldPrice?: number
  /** Belegung: Gaesteplaetze ohne Skipper, gebuchte Plaetze, Mindestteilnehmer. Bei neuen Buchungen nur `booked` anpassen. */
  seats?: number
  booked?: number
  minGuests?: number
  /** Buchbare Doppelkabinen (nur bei unit 'cabin') */
  cabins?: number
}

export const CABIN_OFFERS: Record<CabinOffer['id'], CabinOffer> = {
  phuket: { id: 'phuket', unit: 'cabin', price: 5600, from: '2027-02-02', to: '2027-02-13', oldPrice: 6900, cabins: 4, validFrom: '2026-10-18' },
  bvi: { id: 'bvi', unit: 'berth', price: 2330, from: '2027-02-27', to: '2027-03-09', oldPrice: 2910, seats: 8, booked: 0, minGuests: 6, validFrom: '2026-11-14' },
  dubrovnik: { id: 'dubrovnik', unit: 'berth', price: 1390, from: '2027-06-05', to: '2027-06-12', oldPrice: 1980, seats: 6, booked: 3, minGuests: 5, validFrom: '2026-10-19' },
  kohChang: { id: 'kohChang', unit: 'cabin', price: 3550, from: '2026-12-09', to: '2026-12-20', soldOut: true },
}

/** Auswahl im Anfrageformular (Text geht so in die Mail ans Team) */
export const TRIP_OPTIONS = {
  de: {
    phuket: 'Phuket Thailand - 02.-13.02.2027',
    bvi: 'British Virgin Islands Karibik - 27.02.-09.03.2027',
    dubrovnik: 'Dubrovnik Kroatien - 05.-12.06.2027',
    split: 'Dalmatien ab Split - Termin Anfrage',
  },
  en: {
    phuket: 'Phuket Thailand - 02-13 Feb 2027',
    bvi: 'British Virgin Islands Caribbean - 27 Feb-9 Mar 2027',
    dubrovnik: 'Dubrovnik Croatia - 5-12 Jun 2027',
    split: 'Dalmatia from Split - date on request',
  },
} as const
export type TripOptionId = keyof typeof TRIP_OPTIONS.de

const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** Zeitraum aus den Daten: "05.–12.06.2027" bzw. "June 5–12, 2027" */
export function offerDates(o: CabinOffer, lang: 'de' | 'en'): string {
  const [y1, m1, d1] = o.from.split('-'), [y2, m2, d2] = o.to.split('-')
  if (lang === 'en') {
    const a = `${MON_EN[+m1 - 1]} ${+d1}`
    return m1 === m2 ? `${a}–${+d2}, ${y2}` : `${a} – ${MON_EN[+m2 - 1]} ${+d2}, ${y2}`
  }
  return m1 === m2 ? `${d1}.–${d2}.${m2}.${y2}` : y1 === y2 ? `${d1}.${m1}.–${d2}.${m2}.${y2}` : `${d1}.${m1}.${y1}–${d2}.${m2}.${y2}`
}
/** Freie Plaetze (0, wenn ausgebucht oder keine Belegung gepflegt ist) */
export const freeSeats = (o: CabinOffer): number => (o.soldOut ? 0 : Math.max(0, (o.seats ?? 0) - (o.booked ?? 0)))

/** Preis pro Person: bei Kabinenpreisen die Haelfte (2 Personen in der Kabine) */
export const perPerson = (o: CabinOffer): number => (o.unit === 'cabin' ? o.price / 2 : o.price)
/** Toern hat schon begonnen (Ortszeit des Besuchers) */
export const isPast = (o: CabinOffer): boolean => o.from <= new Date().toLocaleDateString('sv-SE')
/** Alle Plaetze vergeben */
export const isFull = (o: CabinOffer): boolean => !!o.soldOut || (o.unit === 'berth' && freeSeats(o) === 0)
/** Termin noch buchbar: sonst zeigen Toernseite und Karte weder Termin noch Preis */
export const isOpen = (o: CabinOffer): boolean => !isPast(o) && !isFull(o)
const byDate = (a: CabinOffer, b: CabinOffer) => a.from.localeCompare(b.from)
/** Buchbare Toerns nach Datum; vergangene fallen automatisch heraus */
export const bookableOffers = (): CabinOffer[] => Object.values(CABIN_OFFERS).filter(isOpen).sort(byDate)
/** Ausgebuchte, noch nicht begonnene Toerns */
export const soldOutOffers = (): CabinOffer[] => Object.values(CABIN_OFFERS).filter(o => isFull(o) && !isPast(o)).sort(byDate)
