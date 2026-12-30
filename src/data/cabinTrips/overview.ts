/**
 * Texte der Uebersichtsseite /kabinen (EN /cabin-offers). Preise, Termine und Belegung: ../cabinOffers.ts.
 * FAQ: Angaben des Betreibers (30.12.2026), hier allgemein und ohne toernspezifische Zahlen; Links als [Text](/pfad).
 */
import type { CabinOffer } from '../cabinOffers'

type Id = CabinOffer['id']
type Row = { name: string; region: string; yacht: string; link?: string }

export const OVERVIEW: Record<'de' | 'en', {
  tag: string; h1: string; seoTitle: string; seoDesc: (regions: string) => string; productName: string; productDesc: string
  short: string; tripsH: string; cols: [string, string, string, string, string]; more: string; soldOut: string; none: string; cabinNote: (price: string) => string
  trips: Record<Id, Row>
  kindH: string; kindIntro: string; kindCols: [string, string, string]; kinds: { name: string; cells: [string, string, string]; link: [string, string] }[]
  stepsH: string; steps: [string, string][]
  formH: string; formSub: string
  faqH: string; faq: [string, string][]
  wishH: string; wishSub: string
}> = {
  de: {
    tag: 'Für Alleinreisende, Paare und kleine Gruppen',
    h1: 'Mitsegeln: einzelne Koje oder Kabine buchen',
    seoTitle: 'Mitsegeln & Kabinencharter: Koje mit Skipper buchen',
    seoDesc: r => `Mitsegeln ohne eigene Crew: Koje oder Kabine auf Yacht und Katamaran mit Skipper buchen.${r ? ` Aktuelle Törns in ${r}.` : ''}`,
    productName: 'Mitsegeln: einzelne Koje oder Kabine auf dem Katamaran mit Skipper',
    productDesc: 'Koje oder Doppelkabine auf einem Katamaran mit Skipper buchen und mit anderen Gästen mitsegeln. Preise je Törn pro Koje bzw. pro Kabine.',
    short: '**Kurz gesagt:** Beim Mitsegeln buchst du nur deinen Schlafplatz statt der ganzen Yacht: eine Koje oder eine Doppelkabine. Der Skipper führt die Yacht, einen Segelschein brauchst du nicht. Die Crew lernst du an Bord kennen. Ideal, wenn du allein, zu zweit oder in einer kleinen Gruppe segeln möchtest. Auch bekannt als Kojencharter oder Kabinencharter.',
    tripsH: 'Aktuelle Törns zum Mitsegeln',
    cols: ['Törn', 'Datum', 'Yacht', 'Preis pro Person', 'Freie Plätze'], more: 'Zum Törn', soldOut: 'Ausgebucht', none: 'Die nächsten Termine sind in Planung. Sag uns unten, wann und wo du segeln möchtest.',
    cabinNote: p => `bei 2 Personen, Kabine ${p}`,
    trips: {
      phuket: { name: 'Phuket und Phang-Nga-Bucht', region: 'Thailand', yacht: 'Katamaran Saona 47', link: '/kabinen#phuket' },
      bvi: { name: 'British Virgin Islands ab Tortola', region: 'Karibik', yacht: 'Katamaran Bali 4.2', link: '/kabinen#bvi' },
      dubrovnik: { name: 'Dubrovnik, Korčula und Mljet', region: 'Kroatien', yacht: 'Katamaran Bali 4.1', link: '/kabinen/dubrovnik' },
      kohChang: { name: 'Koh Chang', region: 'Thailand', yacht: 'Katamaran Island Spirit 410' },
    },
    kindH: 'Kabine, Koje oder ganze Yacht?',
    kindIntro: 'Es kommt darauf an, mit wem du reist und wie viel Platz du für dich haben möchtest.',
    kindCols: ['Passt für', 'Was du buchst', 'Mit wem du segelst'],
    kinds: [
      { name: 'Koje', cells: ['Alleinreisende, die ihre Kabine teilen', 'Einen Schlafplatz in einer Doppelkabine', 'Mit anderen Gästen und Skipper'], link: ['Aktuelle Törns ansehen', '/kabinen#toerns'] },
      { name: 'Kabine', cells: ['Paare, Freunde zu zweit und alle, die eine Kabine für sich möchten', 'Eine ganze Doppelkabine', 'Mit anderen Gästen und Skipper, die Kabine gehört dir'], link: ['Kabine anfragen', '/kabinen#buchungsformular'] },
      { name: 'Ganze Yacht', cells: ['Familien und Freundesgruppen', 'Die ganze Yacht mit Skipper', 'Nur mit deiner eigenen Crew und Skipper'], link: ['Zu den Packages', '/toerns'] },
    ],
    stepsH: 'So läuft Mitsegeln ab',
    steps: [
      ['Törn aussuchen', 'Such dir einen Termin aus und frag unverbindlich an. Name und E-Mail genügen, wir antworten persönlich.'],
      ['Platz buchen', 'Passt alles, buchst du deine Koje oder Kabine und zahlst 25 % an.'],
      ['Anreise planen', 'Sobald wir die Reisedurchführung bestätigen, buchst du deinen Flug oder planst die Fahrt.'],
      ['An Bord gehen', 'Am Hafen lernst du Skipper und Crew kennen, dann heißt es Leinen los.'],
    ],
    formH: 'Koje oder Kabine anfragen', formSub: 'Unverbindlich: Reise auswählen, Name und E-Mail dazu, fertig.',
    faqH: 'Häufige Fragen zum Mitsegeln',
    faq: [
      ['Findet mein Törn sicher statt?', 'Für Törns mit Kojenbuchung gibt es eine Mindestteilnehmerzahl, du findest sie beim jeweiligen Törn. Kommt sie nicht zustande, sagen wir spätestens 4 Wochen vor Reisebeginn ab und du bekommst alle an uns geleisteten Zahlungen zurück. Buch deinen Flug daher am besten erst nach unserer Bestätigung.'],
      ['Muss ich meine Kabine teilen?', 'Buchst du eine einzelne Koje, teilst du die Doppelkabine mit einem anderen Gast. Möchtest du sie für dich allein, zahlst du beide Plätze, also 100 % Aufpreis. Bei Törns mit Kabinenpreis gehört die Kabine immer dir, egal ob ihr zu zweit kommt oder du allein reist.'],
      ['Welche Kosten kommen noch dazu?', 'Deine Anreise und die Bordkasse, aus der ihr gemeinsam zum Beispiel Lebensmittel und Hafengebühren bezahlt. Wir schätzen € 250,– bis € 600,– pro Person und Woche. Mehr dazu in den [FAQ zur Bordkassa](/faq#bordkassa).'],
      ['Wann muss ich bezahlen?', 'In drei Schritten: 25 % bei der Buchung, 25 % später und den Rest sechs Wochen vor Reiseantritt.'],
      ['Kann ich meine Buchung stornieren?', 'Ja, bereits geleistete Zahlungen bleiben dann aber bei Yacht-Urlaub. Innerhalb von 8 Wochen vor Reisebeginn gelten die Regeln unserer [AGB](/agb). Wir empfehlen eine Reiserücktrittsversicherung, frag uns bei der Buchung nach Angeboten.'],
      ['Muss ich segeln können?', 'Nein. Vorkenntnisse oder ein Segelschein sind nicht nötig, der Skipper führt die Yacht.'],
    ],
    wishH: 'Kein passender Termin?', wishSub: 'Sag uns, wo und wann du mitsegeln möchtest. Wir melden uns, wenn es etwas Passendes gibt.',
  },
  en: {
    tag: 'For solo travelers, couples and small groups',
    h1: 'Cabin charter: book a single cabin or berth',
    seoTitle: 'Cabin Charter: Book a Berth with Skipper | Yacht-Holiday',
    seoDesc: r => `Sail without your own crew: book a berth or cabin on a catamaran with an English-speaking skipper.${r ? ` Current trips: ${r}.` : ''}`,
    productName: 'Cabin charter: a single berth or cabin on a skippered catamaran',
    productDesc: 'Book a berth or a double cabin on a skippered catamaran and sail with other guests. Prices per berth or per cabin, depending on the trip.',
    short: '**In short:** With cabin charter you book your own place to sleep, a berth or a double cabin, instead of the whole yacht. The skipper (captain) sails, so you need no license or experience. You meet the rest of the crew on board. It suits solo travelers, couples and small groups who want a sailing vacation without chartering a yacht.',
    tripsH: 'Upcoming cabin charter trips',
    cols: ['Trip', 'Dates', 'Yacht', 'Price per person', 'Availability'], more: 'See the trip', soldOut: 'Fully booked', none: 'We are planning the next dates. Tell us below when and where you would like to sail.',
    cabinNote: p => `for 2 people, cabin ${p}`,
    trips: {
      phuket: { name: 'Phuket and Phang Nga Bay', region: 'Thailand', yacht: 'Saona 47 catamaran', link: '/en/cabin-offers#phuket' },
      bvi: { name: 'British Virgin Islands from Tortola', region: 'the Caribbean', yacht: 'Bali 4.2 catamaran', link: '/en/cabin-offers#bvi' },
      dubrovnik: { name: 'Dubrovnik, Korčula and Mljet', region: 'Croatia', yacht: 'Bali 4.1 catamaran', link: '/en/cabin-offers/dubrovnik' },
      kohChang: { name: 'Koh Chang', region: 'Thailand', yacht: 'Island Spirit 410 catamaran' },
    },
    kindH: 'Berth, cabin or the whole yacht?',
    kindIntro: 'It depends on who you travel with and how much space you want to yourself.',
    kindCols: ['Best for', 'What you book', 'Who you sail with'],
    kinds: [
      { name: 'Berth', cells: ['Solo travelers happy to share a cabin', 'One place to sleep in a double cabin', 'Other guests and the skipper'], link: ['See upcoming trips', '/en/cabin-offers#toerns'] },
      { name: 'Cabin', cells: ['Couples, two friends, or anyone who wants a private cabin', 'A whole double cabin', 'Other guests and the skipper, but the cabin is yours'], link: ['Request a cabin', '/en/cabin-offers#buchungsformular'] },
      { name: 'Whole yacht', cells: ['Families and groups of friends', 'The entire yacht with a skipper', 'Only your own crew and the skipper'], link: ['Browse our packages', '/en/cruises'] },
    ],
    stepsH: 'How cabin charter works',
    steps: [
      ['Pick a trip', 'Choose your dates and send a request without obligation. Your name and email are enough, and we reply personally.'],
      ['Book your place', 'Happy with everything? Book your berth or cabin with a 25% deposit.'],
      ['Plan your flights', 'Once we have confirmed that the trip will go ahead, book your flights.'],
      ['Step on board', 'Meet your skipper and fellow guests at the marina, and off you go.'],
    ],
    formH: 'Request a berth or cabin', formSub: 'No obligation: pick a trip, add your name and email, done.',
    faqH: 'Cabin charter FAQ',
    faq: [
      ['Is my trip guaranteed to go ahead?', 'Trips booked by the berth need a minimum number of guests, which you will find with each trip. If we do not reach it, we cancel no later than 4 weeks before departure and refund everything you have paid us. So it is best to book your flights only after we have confirmed.'],
      ['Do I have to share my cabin?', 'If you book a single berth, you share the double cabin with another guest. If you want it to yourself, you pay for both berths, a 100% surcharge. On trips priced per cabin, the cabin is always yours, whether you come as a couple or on your own.'],
      ['What other costs should I expect?', 'Your flights and the onboard kitty, which the group uses for things like groceries and mooring fees. We estimate €250 to €600 per person and week. Read more in our [FAQ on the onboard kitty](/en/faq#bordkassa).'],
      ['When do I pay?', 'In three steps: 25% when you book, 25% later and the rest six weeks before departure.'],
      ['Can I cancel my booking?', 'Yes, but payments already made stay with Yacht-Holiday. Within 8 weeks of departure, the rules in our [terms and conditions](/en/terms) apply. We recommend travel cancellation insurance; ask us about options when you book.'],
      ['Do I need to know how to sail?', 'No. You need neither experience nor a license. The skipper sails the yacht.'],
    ],
    wishH: 'No suitable date?', wishSub: 'Tell us where and when you would like to sail. We will get in touch when we have something that fits.',
  },
}
