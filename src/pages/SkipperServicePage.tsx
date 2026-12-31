/**
 * Skipper und Bordservice – Yachturlaub mit Crew (DE + EN, eine Komponente)
 * DE https://www.yacht-urlaub.net/charter/skipper-und-bord-service/  (vorher /skipper/, siehe netlify.toml)
 * EN https://www.yacht-holiday.net/charter/crew-charter/
 *
 * Inhalt und Aufbau laut Entwurf "Skipper-Seite neu" (Landingpage fuer "Yachturlaub mit Crew"): Hero mit Kurzantwort,
 * Sprungleiste, Optionen, Skipper, Bordservice, Inklusive-Tabelle, Kinder, Ablauf, FAQ, Anfrage.
 * Alle Texte stehen in T (de/en); Aenderungen immer in beiden Sprachen.
 * - Keine Preise und keine Ab-Preise auf der Seite, deshalb kein Offer-/Product-Schema (Service, FAQPage, BreadcrumbList, WebPage).
 * - Kurzantwort, Tabelle und FAQ stehen im prerenderten HTML (kein Nachladen, <details> ist ok).
 * - Formular: unveraendert das bisherige 'skipper-anfrage' (gleiche Felder, gleicher Versand ueber sendForm, gleiche Events).
 * - FAQ-Antworten und FAQPage-Schema kommen aus derselben Liste (nur sichtbare Fragen).
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { Link } from '../router'
import { BASE_DE, BASE_EN, MAIL, useLang, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'

const IMG = '/images/charter'
type Option = { top?: boolean; who: string; name: string; text: string; list: string[]; toerns?: boolean }

const T = {
  de: {
    path: '/charter/skipper-und-bord-service',
    modified: '2026-12-23',
    site: 'Yacht-Urlaub',
    home: '/',
    charter: '/charter',
    toerns: '/toerns',
    crew: '/crew',
    family: '/toerns/familien',
    contact: '/kontakt',
    contactLabel: 'yacht-urlaub.net/kontakt',
    crumbHome: 'Start',
    crumbHere: 'Skipper und Bordservice',
    pageName: 'Skipper und Bordservice: Yachturlaub mit Crew',
    serviceName: 'Yachturlaub mit Crew: Skipper, Hostess und Bordservice',
    serviceDesc: 'Skipper, Hostess oder Koch zu einer Charteryacht oder zu einem Crew-Törn dazubuchen. Der Skipper navigiert, der Bordservice kocht und hält die Gemeinschaftsräume sauber.',
    title: 'Skipper und Bordservice: Yachturlaub mit Crew | YACHT-URLAUB',
    desc: 'Skipper, Hostess oder Koch zubuchen – auch zur eigenen Charteryacht. Was die Crew an Bord macht, was inklusive ist und wie die Buchung abläuft.',
    crumbLabel: 'Brotkrumen',
    h1: 'Skipper und Bordservice – Yachturlaub mit Crew',
    answerTitle: 'Kurz gesagt',
    answer: 'Bei einem Yachturlaub mit Crew übernimmt ein professioneller Skipper Navigation, An- und Ablegen. Auf Wunsch kauft eine Hostess bzw. ein Koch ein, kocht und hält Küche und Salon sauber. Du brauchst keinen Segelschein und musst nicht mitsegeln. Die Crew kannst du zu einem unserer Törns oder zu einer bereits gecharterten Yacht dazubuchen.',
    ctaAsk: 'Crew anfragen',
    ctaCompare: 'Optionen vergleichen',
    fact1t: 'Skipper, denen wir vertrauen',
    fact1: 'Handverlesen, gezielt für dich ausgewählt & gebrieft',
    fact2t: 'Kontakt vor Abreise',
    fact2: 'Routenplanung mit dem Skipper',
    fact3t: 'Auch zur eigenen Yacht',
    fact3: 'Personal einzeln zubuchbar',
    heroAlt: 'Crew auf dem Vorschiff einer Segelyacht auf Kurs zur Küste',
    jumpLabel: 'Inhalt',
    optTitle: 'Welche Crew-Option passt zu dir?',
    optLead: 'Drei Varianten, je nachdem, wie viel ihr an Bord selbst machen wollt. Personal kannst du auch zu einer Yacht buchen, die du bereits gechartert hast.',
    toursLink: 'Zu unseren Törn-Angeboten »',
    extrasTitle: 'Zusätzlich buchbar:',
    skipperTitle: 'Was macht der Skipper an Bord?',
    skipperP1: 'Der Skipper navigiert die Yacht sicher von Hafen zu Hafen, legt selbstständig an und ab und kennt das Revier aus erster Hand. Mithelfen und Mitsegeln ist willkommen, aber kein Muss: Du kannst Leinen und Steuer übernehmen oder dich einfach zurücklehnen.',
    skipperP2: 'Schon vor der Abreise meldet sich dein Skipper, um die Route mit dir zu planen. Auf Wunsch gibt es zusätzlich eine Törnbesprechung zum persönlichen Kennenlernen.',
    trustTitle: 'Handverlesen: Skipper, denen wir vertrauen',
    trust: 'Kein Zufallsskipper, der wenige Tage vorher vor Ort angeheuert wird. Wir wählen deinen Skipper gezielt für deine Crew aus, schulen ihn und briefen ihn vorab zu Route, Wünschen und Erfahrung an Bord. Keine Fremdfirmen, keine Vermittlung über Dritte.',
    skipperP3: 'Der Skipper belegt eine eigene Kabine und wird nach seemännischem Brauch aus der Bordkasse mitverpflegt.',
    crewLink: 'Unser Stamm-Personal kennenlernen »',
    skipperAlt: 'Yacht-Urlaub-Skipper am Steuer einer Segelyacht vor der istrischen Küste',
    skipperYesTitle: 'Der Skipper …',
    skipperNoTitle: 'Der Skipper … nicht',
    hostessAlt: 'Hostess serviert das Essen an Bord',
    bordTitle: 'Hostess & Koch: der Bordservice',
    bordP: 'Mit Bordservice musst du dich um nichts kümmern, was mit Essen zu tun hat. Die Hostess bzw. der Koch erledigt den Einkauf vor dem Start, bereitet Frühstück und Mittagssnack zu und kocht nach Absprache das Abendessen. Danach wird gespült und die Küche aufgeräumt. Der Skipper bleibt am Steuer, du hast Urlaub.',
    bordYesTitle: 'Der Bordservice …',
    bordNoTitle: 'Der Bordservice … nicht',
    bordNote: 'Der Bordservice braucht einen eigenen Schlafplatz an Bord. Plan bei der Yachtwahl also eine Kabine mehr ein.',
    inklTitle: 'All-inclusive mit Crew: Was ist drin, was nicht?',
    inklLead: 'Die Grundfrage hinter „Katamaran mit Skipper und Hostess all inclusive“: Was zahlst du im Angebot, was über die Bordkasse vor Ort?',
    thItem: 'Posten',
    thOffer: 'Im Crew-Angebot',
    thKitty: 'Bordkasse vor Ort',
    thNote: 'Hinweis',
    kidsTitle: 'Yachturlaub mit Crew und Kindern',
    kidsP1: 'Gerade Familien profitieren von einer Crew: Der Skipper wählt geschützte Buchten und kurze Etappen, und die Eltern müssen nicht gleichzeitig segeln und auf die Kinder achten. Wichtig ist, dass weder Skipper noch Bordservice die Kinderbetreuung übernehmen. Dafür kannst du eine Nanny dazubuchen.',
    kidsP2: 'Für Familien eignet sich meist ein Segelkatamaran: Er liegt ruhig im Wasser, krängt kaum und bietet viel Platz an Deck.',
    kidsLink: 'Familientörns ansehen »',
    goodTitle: 'Gut zu wissen',
    good1: 'Rettungswesten in Kindergrößen vorab anfragen',
    good2: 'Nanny bzw. Kinderbetreuung an Bord zubuchbar',
    good3: 'Route und Etappenlänge planst du gemeinsam mit dem Skipper vor der Abreise',
    good4: 'Katamaran: getrennte Kabinen, große Netze am Bug, stabil vor Anker',
    stepsTitle: 'So buchst du deine Crew – in 4 Schritten',
    faqTitle: 'Häufige Fragen zum Yachturlaub mit Crew',
    formTitle: 'Crew für deinen Yachturlaub anfragen',
    formP: 'Sag uns, wann und wo es hingehen soll. Wir melden uns mit einem passenden Vorschlag für Yacht und Crew. Du hast schon eine Yacht gechartert? Dann buchen wir nur das Personal dazu.',
    direct: 'Lieber direkt sprechen? Kontakt über',
    thanks: 'Vielen Dank! Deine Anfrage wurde übermittelt — wir melden uns schnellstmöglich.',
    fName: 'Name *',
    fMail: 'E-Mail *',
    fTel: 'Telefonnummer',
    fMsg: 'Nachricht *',
    placeholder: 'Revier, Zeitraum, Personenzahl, gewünschte Crew, Kinder dabei?',
    failed: 'Deine Anfrage konnte nicht gesendet werden. Bitte versuch es noch einmal oder schreib an',
    sending: 'wird gesendet …',
    send: 'Anfrage senden',
    gallery: [{ src: `${IMG}/tacos-800.webp`, w: 477, h: 600, alt: 'Typisches Essen an Bord – Tacos' }, { src: `${IMG}/fruehstueck-an-bord-800.webp`, w: 800, h: 533, alt: 'Frühstück an Bord' }, { src: `${IMG}/essen-an-bord-800.webp`, w: 800, h: 536, alt: 'Essen an Bord' }, { src: `${IMG}/typisches-fruehstueck-800.webp`, w: 800, h: 450, alt: 'Typisches Frühstück an Bord' }, { src: `${IMG}/bordservice-800.webp`, w: 800, h: 579, alt: 'Unser Bordservice' }],
    options: [
      {
        top: true, who: 'Für Einsteiger & Entspannte', name: 'Nur Skipper',
        text: 'Der Skipper segelt, du genießt. Kochen und Einkaufen organisiert ihr als Gruppe selbst, oder ihr geht abends essen.',
        list: ['Sicheres Navigieren, An- & Ablegen', 'Revier- und Restauranttipps', 'Mitsegeln möglich, nie Pflicht'],
      },
      {
        who: 'Für Familien & Genießer', name: 'Skipper + Hostess / Koch',
        text: 'Die Komfortvariante: Neben dem Skipper kümmert sich der Bordservice um Einkauf, Frühstück, Mittagssnack und auf Wunsch das Abendessen.',
        list: ['Alles aus „Nur Skipper“', 'Einkauf, Kochen, Abwasch', 'Gemeinschaftsräume sauber'],
      },
      {
        who: 'Für Paare & Alleinreisende', name: 'Kabine auf einem Crew-Törn',
        text: 'Du buchst nicht die ganze Yacht, sondern eine Kabine bzw. Koje auf einem unserer Törns. Skipper und Route sind schon dabei.',
        list: ['Ideal ohne eigene Gruppe', 'Feste Termine und Routen'], toerns: true,
      },
    ] as Option[],
    extras: ['Yoga-Instruktor', 'Kite-Instruktor', 'Nanny / Kinderbetreuung', 'Moderator für Team- & Business-Events'],
    skipperYes: [
      'navigiert die Yacht sicher entlang der Route',
      'gibt Tipps zu Buchten, Orten und Revier',
      'hilft beim Reservieren von Restaurants und Aktivitäten',
      'reinigt die Außenseite der Yacht',
      'schläft in einer eigenen Kabine an Bord',
    ],
    skipperNo: [
      'reinigt keine Innenräume',
      'kocht nicht',
      'kauft keine Lebensmittel ein',
      'passt nicht auf Kinder auf',
      'geht keine unnötigen Risiken ein',
    ],
    bordYes: [
      'übernimmt den Lebensmittel-Einkauf',
      'macht Frühstück und Mittagssnack, Abendessen nach Absprache',
      'spült und räumt die Küche auf',
      'reinigt die Gemeinschaftsräume',
      'empfiehlt und reserviert Restaurants',
    ],
    bordNo: [
      'reinigt keine Kabinen',
      'navigiert die Yacht nicht',
      'reinigt nicht die Außenseite',
      'passt nicht auf Kinder auf',
    ],
    inklusive: [
      ['Yacht (Charter)', 'ja, bei Buchung über uns', '–', 'Alternativ eigene Yacht, dann nur Crew'],
      ['Skipper-Honorar', 'ja', '–', 'Tagessatz je nach Revier und Saison'],
      ['Hostess / Koch', 'ja, wenn gebucht', '–', 'braucht eigenen Schlafplatz'],
      ['Verpflegung der Crew', '–', 'ja', 'nach seemännischem Brauch aus der Bordkasse'],
      ['Lebensmittel & Getränke', '–', 'ja', 'Einkauf übernimmt der Bordservice'],
      ['Hafen-/Marinagebühren, Bojen', '–', 'ja', 'je nach Route'],
      ['Diesel', 'optional als Diesel-Pauschale', 'ja, ohne Pauschale', 'Mit unserer Diesel-Pauschale ist der Treibstoff fix kalkuliert, sonst Abrechnung nach Verbrauch'],
      ['Endreinigung, Kurtaxe, Kaution', 'je nach Angebot', '–', 'im Angebot ausgewiesen'],
    ] as [string, string, string, string][],
    steps: [
      ['Anfrage senden', 'Revier, Termin, Personenzahl und gewünschte Crew angeben, mit oder ohne eigene Yacht.'],
      ['Angebot erhalten', 'Wir schlagen Yacht und Crew vor und schicken das Angebot mit allen Leistungen.'],
      ['Skipper kennenlernen', 'Vor der Abreise meldet sich dein Skipper und plant die Route mit dir. Eine Törnbesprechung ist optional.'],
      ['Ablegen', 'Einchecken, Bordkasse einrichten, los geht’s. Die Crew kümmert sich um den Rest.'],
    ] as [string, string][],
    faq: [
      ['Brauche ich einen Segelschein, wenn ich einen Skipper buche?', 'Nein. Der Skipper ist für die Yacht verantwortlich und navigiert. Du brauchst weder Schein noch Segelerfahrung.'],
      ['Muss ich beim Segeln mithelfen?', 'Nein. Mithelfen und Mitsegeln ist gern gesehen, aber kein Muss. Du kannst Leinen und Steuer übernehmen oder einfach entspannen.'],
      ['Wo schläft der Skipper?', 'Der Skipper belegt eine eigene Kabine an Bord. So bleibt der Salon für eure Gruppe frei. Auch der Bordservice braucht einen eigenen Schlafplatz.'],
      ['Kocht der Skipper?', 'Nein. Kochen, Einkaufen und Abwasch übernimmt der Bordservice (Hostess oder Koch), den du dazubuchen kannst.'],
      ['Kann ich Skipper oder Hostess zu meiner eigenen Charteryacht buchen?', 'Ja. Du kannst Personal auch zu einer Yacht buchen, die du bereits gechartert hast.'],
      ['Woher kommen eure Skipper?', 'Unsere Skipper sind handverlesen, wir vertrauen ihnen: Wir wählen sie gezielt für jede Crew aus, schulen und briefen sie vorab und entsenden sie direkt. Kein kurzfristig vor Ort angeheuerter Skipper, keine Fremdfirmen oder Dritte.'],
      ['Wer passt auf die Kinder auf?', 'Weder Skipper noch Bordservice übernehmen die Kinderbetreuung. Dafür kannst du eine Nanny dazubuchen.'],
      ['Was kostet ein Skipper pro Tag?', 'Das hängt von Revier, Saison und Dauer ab. Die Verpflegung des Skippers läuft über die Bordkasse. Ein genaues Angebot bekommst du über die Anfrage.'],
    ] as [string, string][],
    jump: [
      ['optionen', 'Optionen'], ['skipper', 'Skipper'], ['bordservice', 'Bordservice'], ['inklusive', 'Was ist inklusive?'],
      ['kinder', 'Mit Kindern'], ['ablauf', 'Ablauf'], ['faq', 'FAQ'], ['anfrage', 'Anfrage'],
    ] as [string, string][],
  },
  en: {
    path: '/charter/crew-charter',
    modified: '2026-12-23',
    site: 'Yacht-Holiday',
    home: '/en',
    charter: '/en/charter/yacht-charter',
    toerns: '/en/cruises',
    crew: '/en/contact/crew',
    family: '/en/cruises/for-families',
    contact: '/en/contact',
    contactLabel: 'yacht-holiday.net/contact',
    crumbHome: 'Home',
    crumbHere: 'Skipper and board service',
    pageName: 'Crew charter: skipper and board service',
    serviceName: 'Crewed sailing holiday: skipper, hostess and board service',
    serviceDesc: 'Add a skipper, hostess or cook to a charter yacht or join a crewed cruise. The skipper navigates, the board service cooks and keeps the common areas clean.',
    title: 'Crew Charter: Skipper & Hostess on Board | Yacht-Holiday',
    desc: 'Book a skipper, hostess or cook – also for your own charter yacht. What the crew does on board, what is included and how booking works.',
    crumbLabel: 'Breadcrumb',
    h1: 'Skipper and board service – your crewed sailing holiday',
    answerTitle: 'In short',
    answer: 'On a crewed sailing holiday, a professional, English-speaking skipper takes care of navigation, casting off and mooring. If you like, a hostess or cook does the shopping, cooks and keeps the galley and saloon clean. You don’t need a sailing licence and you don’t have to help with sailing. You can add the crew to one of our cruises or to a yacht you have already chartered.',
    ctaAsk: 'Request a crew',
    ctaCompare: 'Compare options',
    fact1t: 'Trustworthy skippers',
    fact1: 'Hand-picked, chosen and briefed for your crew',
    fact2t: 'Contact before departure',
    fact2: 'Plan the route with your skipper',
    fact3t: 'For your own yacht, too',
    fact3: 'Book staff individually',
    heroAlt: 'Crew on the foredeck of a sailing yacht heading for the coast',
    jumpLabel: 'On this page',
    optTitle: 'Which crew option suits you?',
    optLead: 'Three options, depending on how much you want to do yourselves on board. You can also book staff for a yacht you have already chartered.',
    toursLink: 'See our cruises »',
    extrasTitle: 'Also bookable:',
    skipperTitle: 'What does the skipper do on board?',
    skipperP1: 'The skipper navigates the yacht safely from harbour to harbour, handles mooring and casting off single-handed and knows the sailing area first-hand. Helping and sailing along is welcome, but not a must: take the lines and the helm, or simply sit back.',
    skipperP2: 'Your skipper gets in touch before departure to plan the route with you. If you like, you can also arrange a briefing meeting to get to know each other in person.',
    trustTitle: 'Trustworthy skippers, hand-picked by Yacht-Holiday',
    trust: 'No random skipper hired locally a few days before your trip. We choose your skipper specifically for your crew, train them and brief them in advance on your route, wishes and experience on board. No third-party companies, no middlemen.',
    skipperP3: 'The skipper has their own cabin and, by maritime custom, eats from the ship’s kitty.',
    crewLink: 'Meet our regular crew »',
    skipperAlt: 'Yacht-Holiday skipper at the helm of a sailing yacht off the Istrian coast',
    skipperYesTitle: 'The skipper …',
    skipperNoTitle: 'The skipper does not …',
    hostessAlt: 'Hostess serving a meal on board',
    bordTitle: 'Hostess & cook: the board service',
    bordP: 'With the board service you don’t have to think about anything to do with food. The hostess or cook does the shopping before you set off, prepares breakfast and a light lunch and cooks dinner by arrangement. Afterwards they wash up and tidy the galley. The skipper stays at the helm, you are on holiday.',
    bordYesTitle: 'The board service …',
    bordNoTitle: 'The board service does not …',
    bordNote: 'The board service needs their own place to sleep on board, so plan one extra cabin when you choose your yacht.',
    inklTitle: 'All-inclusive with crew: what is included and what isn’t?',
    inklLead: 'The real question behind an “all-inclusive catamaran with skipper and hostess”: what is part of your quote, and what do you pay on site from the ship’s kitty?',
    thItem: 'Item',
    thOffer: 'In the crew quote',
    thKitty: 'Kitty on site',
    thNote: 'Note',
    kidsTitle: 'Crewed sailing holidays with children',
    kidsP1: 'Families in particular benefit from a crew: the skipper picks sheltered bays and short legs, and parents don’t have to sail and watch the children at the same time. Please note that neither the skipper nor the board service provides childcare. You can book a nanny for that.',
    kidsP2: 'A sailing catamaran usually suits families best: it sits calmly in the water, hardly heels and offers plenty of space on deck.',
    kidsLink: 'See family cruises »',
    goodTitle: 'Good to know',
    good1: 'Ask for children’s life jackets in advance',
    good2: 'A nanny or childcare on board can be booked',
    good3: 'Plan the route and leg lengths with your skipper before departure',
    good4: 'Catamaran: separate cabins, large nets at the bow, stable at anchor',
    stepsTitle: 'How to book your crew – in 4 steps',
    faqTitle: 'Frequently asked questions about crewed sailing holidays',
    formTitle: 'Request a crew for your sailing holiday',
    formP: 'Tell us when and where you want to go. We’ll get back to you with a suitable yacht and crew. Already chartered a yacht? Then we just add the staff.',
    direct: 'Prefer to talk to us directly? Contact us at',
    thanks: 'Thank you! Your enquiry has been sent — we will get back to you shortly.',
    fName: 'Name *',
    fMail: 'Email *',
    fTel: 'Phone number',
    fMsg: 'Message *',
    placeholder: 'Sailing area, dates, group size, crew you want, children on board?',
    failed: 'Your enquiry could not be sent. Please try again or email us at',
    sending: 'sending …',
    send: 'Send enquiry',
    gallery: [{ src: `${IMG}/tacos-800.webp`, w: 477, h: 600, alt: 'Typical food on board – tacos' }, { src: `${IMG}/fruehstueck-an-bord-800.webp`, w: 800, h: 533, alt: 'Breakfast on board' }, { src: `${IMG}/essen-an-bord-800.webp`, w: 800, h: 536, alt: 'Meal on board' }, { src: `${IMG}/typisches-fruehstueck-800.webp`, w: 800, h: 450, alt: 'Typical breakfast on board' }, { src: `${IMG}/bordservice-800.webp`, w: 800, h: 579, alt: 'Our board service' }],
    options: [
      {
        top: true, who: 'For first-timers & easy-going crews', name: 'Skipper only',
        text: 'The skipper sails, you enjoy. You organise cooking and shopping as a group, or you eat out in the evening.',
        list: ['Safe navigation, casting off & mooring', 'Tips on the sailing area and restaurants', 'Joining in is welcome, never a must'],
      },
      {
        who: 'For families & food lovers', name: 'Skipper + hostess / cook',
        text: 'The comfort option: alongside the skipper, the board service takes care of shopping, breakfast, a light lunch and, if you like, dinner.',
        list: ['Everything in “Skipper only”', 'Shopping, cooking, washing up', 'Common areas kept clean'],
      },
      {
        who: 'For couples & solo travellers', name: 'Cabin on a crewed cruise',
        text: 'You don’t book the whole yacht but a cabin or berth on one of our cruises. Skipper and route are already included.',
        list: ['Ideal without a group of your own', 'Fixed dates and routes'], toerns: true,
      },
    ] as Option[],
    extras: ['Yoga instructor', 'Kite instructor', 'Nanny / childcare', 'Host for team & business events'],
    skipperYes: [
      'navigates the yacht safely along the route',
      'gives tips on bays, places and the sailing area',
      'helps you book restaurants and activities',
      'cleans the outside of the yacht',
      'sleeps in their own cabin on board',
    ],
    skipperNo: [
      'clean the inside of the yacht',
      'cook',
      'buy groceries',
      'look after children',
      'take unnecessary risks',
    ],
    bordYes: [
      'does the grocery shopping',
      'makes breakfast and a light lunch, dinner by arrangement',
      'washes up and tidies the galley',
      'cleans the common areas',
      'recommends and books restaurants',
    ],
    bordNo: [
      'clean the cabins',
      'navigate the yacht',
      'clean the outside',
      'look after children',
    ],
    inklusive: [
      ['Yacht (charter)', 'yes, if booked through us', '–', 'Or bring your own charter yacht and book crew only'],
      ['Skipper’s fee', 'yes', '–', 'daily rate depends on sailing area and season'],
      ['Hostess / cook', 'yes, if booked', '–', 'needs their own place to sleep'],
      ['Crew meals', '–', 'yes', 'by maritime custom paid from the ship’s kitty'],
      ['Food & drinks', '–', 'yes', 'the board service does the shopping'],
      ['Harbour and marina fees, mooring buoys', '–', 'yes', 'depending on the route'],
      ['Diesel', 'optional flat rate', 'yes, without flat rate', 'With our diesel flat rate, fuel is a fixed cost; otherwise you pay for what you use'],
      ['Final cleaning, tourist tax, deposit', 'depending on the offer', '–', 'shown in your quote'],
    ] as [string, string, string, string][],
    steps: [
      ['Send your request', 'Tell us the sailing area, dates, group size and the crew you want, with or without your own yacht.'],
      ['Get your offer', 'We suggest a yacht and crew and send you the quote with all services.'],
      ['Meet your skipper', 'Before departure your skipper gets in touch and plans the route with you. A briefing meeting is optional.'],
      ['Cast off', 'Check in, set up the ship’s kitty, off you go. The crew takes care of the rest.'],
    ] as [string, string][],
    faq: [
      ['Do I need a sailing licence if I book a skipper?', 'No. The skipper is responsible for the yacht and navigates. You need neither a licence nor sailing experience.'],
      ['Do your skippers speak English?', 'Yes. You sail with an English-speaking skipper, so the safety briefing, the route planning and your questions on board are all handled in English.'],
      ['Do I have to help with sailing?', 'No. You’re welcome to help and sail along, but you don’t have to. Take the lines and the helm, or simply relax.'],
      ['Where does the skipper sleep?', 'The skipper has their own cabin on board, so the saloon stays free for your group. The board service also needs a place to sleep.'],
      ['Does the skipper cook?', 'No. Cooking, shopping and washing up are done by the board service (hostess or cook), which you can add to your booking.'],
      ['Can I book a skipper or hostess for my own charter yacht?', 'Yes. You can also book staff for a yacht you have already chartered.'],
      ['Where do your skippers come from?', 'Our skippers are hand-picked and trustworthy: we choose them specifically for each crew, train and brief them in advance and send them ourselves. No skipper hired locally at short notice, no third-party companies.'],
      ['Who looks after the children?', 'Neither the skipper nor the board service provides childcare. You can book a nanny for that.'],
      ['What does a skipper cost per day?', 'That depends on the sailing area, season and length of your trip. The skipper’s meals are paid from the ship’s kitty. Send us a request for an exact quote.'],
    ] as [string, string][],
    jump: [
      ['optionen', 'Options'], ['skipper', 'Skipper'], ['bordservice', 'Board service'], ['inklusive', 'What’s included?'],
      ['kinder', 'With children'], ['ablauf', 'How it works'], ['faq', 'FAQ'], ['anfrage', 'Enquiry'],
    ] as [string, string][],
  },
}

const CSS = `
.sk .sk-w{max-width:1180px;margin:0 auto;padding:0 20px}
.sk h2,.sk h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;color:var(--navy);line-height:1.15;margin:0 0 .6em;font-weight:800}
.sk h2{font-size:clamp(1.6rem,3.4vw,2.25rem)}
.sk h3{font-size:1.25rem}
.sk section{padding:64px 0;scroll-margin-top:130px}
.sk .sk-lead{font-size:1.1rem;color:var(--gray);max-width:720px;margin:0 0 1.75rem;line-height:1.7}
.sk p{line-height:1.75;margin:0 0 1em}
.sk .sk-sea{background:#E8F3F9}
.sk .sk-hero{background:var(--navy);color:#fff}
.sk .sk-hero .sk-w{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:40px;align-items:center;padding-top:48px;padding-bottom:48px}
.sk .sk-crumb{font-size:.88rem;color:#9fb6cc;margin-bottom:18px}
.sk .sk-crumb a{color:#9fb6cc;text-decoration:none}
.sk .sk-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(2rem,4.6vw,3.1rem);line-height:1.07;font-weight:800;color:#fff;margin:0 0 18px}
.sk .sk-answer{background:rgba(255,255,255,.07);border-left:4px solid #4fb3e8;padding:18px 20px;margin:0 0 24px;font-size:1.05rem;line-height:1.7}
.sk .sk-answer b{display:block;font-size:.88rem;color:#9fd6f5;margin-bottom:4px}
.sk .sk-cta{display:flex;gap:12px;flex-wrap:wrap}
.sk .sk-facts{display:flex;gap:22px;flex-wrap:wrap;margin-top:26px;font-size:.88rem;color:#c9d6e2}
.sk .sk-facts span{max-width:230px}
.sk .sk-facts b{color:#fff;display:block;font-size:1rem}
.sk .sk-pic{aspect-ratio:4/3.4;border-radius:3px;overflow:hidden;background:#0b4f78}
.sk .sk-pic img,.sk .sk-ph img{width:100%;height:100%;object-fit:cover;display:block}
.sk .sk-jump{border-bottom:1px solid var(--gray-mid);background:#fff}
.sk .sk-jump .sk-w{display:flex;gap:6px;overflow-x:auto;padding-top:6px;padding-bottom:6px}
.sk .sk-jump a{flex:none;padding:10px 14px;text-decoration:none;color:var(--navy);font-size:.95rem;font-weight:500}
.sk .sk-jump a:hover{color:var(--blue)}
.sk .sk-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.sk .sk-opt{background:#fff;padding:24px;border-top:4px solid var(--gray-mid)}
.sk .sk-opt.top{border-top-color:var(--blue)}
.sk .sk-opt p{margin:.3em 0;color:var(--gray);font-size:.95rem}
.sk .sk-opt ul{padding-left:18px;margin:12px 0 0}
.sk .sk-opt li{margin:4px 0}
.sk .sk-opt .for{font-size:.88rem;font-weight:700;color:var(--blue);margin-bottom:6px}
.sk .sk-extras{margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.sk .sk-extras span{background:#fff;padding:8px 14px;font-size:.95rem;border:1px solid var(--gray-mid)}
.sk .sk-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px;align-items:start}
.sk .sk-two p{max-width:62ch}
.sk .sk-dos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:8px}
.sk .sk-dos>div{border:1px solid var(--gray-mid);background:#fff;padding:18px 20px}
.sk .sk-dos h3{font-size:1rem}
.sk .sk-dos ul{list-style:none;padding:0;margin:0}
.sk .sk-dos li{padding:6px 0 6px 26px;position:relative;border-top:1px solid var(--gray-mid)}
.sk .sk-dos li:first-child{border-top:0}
.sk .sk-yes li::before{content:"✓";position:absolute;left:0;color:#1a8a4a;font-weight:800}
.sk .sk-no li::before{content:"✕";position:absolute;left:2px;color:#b3261e;font-weight:800}
.sk .sk-ph{aspect-ratio:4/3;border-radius:3px;overflow:hidden;margin:0}
.sk .sk-gal{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin-top:12px;padding-bottom:6px}
.sk .sk-gal figure{flex:0 0 46%;margin:0;scroll-snap-align:start}
.sk .sk-gal img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;display:block;border-radius:3px}
.sk .sk-gal figcaption{font-size:.8rem;color:var(--gray);margin-top:4px}
.sk .sk-trust{background:var(--navy);color:#fff;padding:22px 24px;margin:22px 0;border-left:5px solid #4fb3e8}
.sk .sk-trust b{display:block;font-size:1.15rem;margin-bottom:6px}
.sk .sk-trust p{margin:0;color:#d5e1ec}
.sk .sk-scroll{overflow-x:auto}
.sk table{border-collapse:collapse;width:100%}
.sk th,.sk td{text-align:left;padding:14px 12px;border-bottom:1px solid var(--gray-mid);vertical-align:top}
.sk th{font-size:.88rem;color:var(--gray)}
.sk .sk-steps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;counter-reset:s}
.sk .sk-steps li{counter-increment:s;border-top:4px solid var(--blue);padding:18px 4px 0}
.sk .sk-steps li::before{content:counter(s);display:block;font-size:2.5rem;font-weight:800;color:var(--blue);line-height:1;margin-bottom:8px}
.sk .sk-steps b{display:block;margin-bottom:4px}
.sk .sk-steps span{color:var(--gray);font-size:.95rem}
.sk .sk-faq{max-width:820px}
.sk .sk-faq details{background:#fff;border:1px solid var(--gray-mid);margin-bottom:10px}
.sk .sk-faq summary{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;cursor:pointer;padding:16px 20px;font-weight:700;font-size:1.05rem;list-style:none;min-height:44px}
.sk .sk-faq summary::-webkit-details-marker{display:none}
.sk .sk-faq summary::after{content:"+";flex:none;color:var(--blue);font-size:1.4rem;line-height:1}
.sk .sk-faq details[open] summary::after{content:"–"}
.sk .sk-faq details p{margin:0;padding:0 20px 18px;color:var(--gray)}
.sk #anfrage{background:var(--navy);color:#fff}
.sk #anfrage h2{color:#fff}
.sk #anfrage p{color:#c9d6e2}
.sk #anfrage a{color:#9fd6f5}
.sk .sk-form{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.sk .sk-form label{display:grid;gap:6px;font-size:.88rem;color:#c9d6e2}
.sk .sk-form input,.sk .sk-form textarea{font:inherit;font-size:1rem;padding:12px;border:1px solid #2a4560;background:#0c2438;color:#fff;border-radius:4px;min-height:48px;width:100%}
.sk .sk-form textarea{min-height:130px;resize:vertical}
.sk .sk-form .full{grid-column:1/-1}
.sk .sk-form :focus-visible,.sk a:focus-visible,.sk summary:focus-visible{outline:3px solid #4fb3e8;outline-offset:2px}
.sk .sk-ok{background:#0e3a22;border-left:4px solid #3ccf7f;padding:16px 18px;color:#fff}
.sk .sk-err{color:#ffb4ab;font-size:.9rem;margin:0}
@media(min-width:900px){.sk .sk-jump{position:sticky;top:72px;z-index:5}}
@media(max-width:860px){
  .sk .sk-hero .sk-w{grid-template-columns:minmax(0,1fr)}
  .sk .sk-pic{order:-1;aspect-ratio:16/9}
  .sk .sk-opts{grid-template-columns:minmax(0,1fr)}
  .sk .sk-two{grid-template-columns:minmax(0,1fr);gap:24px}
  .sk .sk-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sk section{scroll-margin-top:90px}
}
@media(max-width:600px){
  .sk section{padding:44px 0}
  .sk .sk-form{grid-template-columns:minmax(0,1fr)}
  .sk .sk-gal figure{flex-basis:78%}
  .sk table{font-size:.9rem}
  .sk .sk-stack thead{display:none}
  .sk .sk-stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--gray-mid)}
  .sk .sk-stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}
  .sk .sk-stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;color:var(--gray);font-size:.82rem}
}
@media(max-width:520px){.sk .sk-dos{grid-template-columns:minmax(0,1fr)}}
@media(max-width:480px){.sk .sk-steps{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.sk *{scroll-behavior:auto!important}}
`

function DoDont({ yesTitle, yes, noTitle, no }: { yesTitle: string; yes: string[]; noTitle: string; no: string[] }) {
  return (
    <div className="sk-dos">
      <div className="sk-yes"><h3>{yesTitle}</h3><ul>{yes.map(t => <li key={t}>{t}</li>)}</ul></div>
      <div className="sk-no"><h3>{noTitle}</h3><ul>{no.map(t => <li key={t}>{t}</li>)}</ul></div>
    </div>
  )
}

export default function SkipperServicePage() {
  const lang = useLang()
  const t = T[lang]
  const base = lang === 'en' ? BASE_EN : BASE_DE
  const [form, setForm] = useState({ name: '', email: '', telefon: '', nachricht: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSending(true)
    setFailed(false)
    // Gleiche Function und gleicher Formularname wie bisher ('skipper-anfrage'), damit Mail und Conversion-Event unveraendert bleiben
    const ok = await sendForm('skipper-anfrage', form)
    setSending(false)
    if (ok) setSent(true)
    else setFailed(true)
  }

  const url = `${base}${withSlash(t.path)}`
  const org = { '@type': 'Organization', name: t.site, url: `${base}/` }
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.crumbHome, item: `${base}/` },
        { '@type': 'ListItem', position: 2, name: 'Charter', item: `${base}${withSlash(t.charter.replace(/^\/en/, ''))}` },
        { '@type': 'ListItem', position: 3, name: t.crumbHere, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: t.pageName,
      url,
      inLanguage: lang,
      dateModified: t.modified,
      isPartOf: { '@type': 'WebSite', name: t.site, url: `${base}/` },
      primaryImageOfPage: `${base}${IMG}/skipper-hd.jpg`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: t.serviceName,
      serviceType: 'Crewed Yacht Charter',
      description: t.serviceDesc,
      url,
      provider: org,
      areaServed: (lang === 'en' ? ['Croatia', 'Greece', 'Caribbean', 'Seychelles'] : ['Kroatien', 'Griechenland', 'Karibik', 'Seychellen']).map(name => ({ '@type': 'Place', name })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ]

  return (
    <main className="sk" style={{ paddingTop: '72px' }}>
      <SEO
        title={t.title}
        brandSuffix={false}
        description={t.desc}
        image={`${IMG}/skipper-hd.jpg`}
        schema={schema}
      />
      <style>{CSS}</style>

      {/* Hero mit Kurzantwort */}
      <header className="sk-hero">
        <div className="sk-w">
          <div>
            <nav className="sk-crumb" aria-label={t.crumbLabel}>
              <Link to={t.home}>{t.crumbHome}</Link> › <Link to={t.charter}>Charter</Link> › {t.crumbHere}
            </nav>
            <h1>{t.h1}</h1>
            <div className="sk-answer"><b>{t.answerTitle}</b>{t.answer}</div>
            <div className="sk-cta">
              <a className="btn btn-primary" href="#anfrage">{t.ctaAsk}</a>
              <a className="btn btn-outline" href="#optionen">{t.ctaCompare}</a>
            </div>
            <div className="sk-facts">
              <span><b>{t.fact1t}</b>{t.fact1}</span>
              <span><b>{t.fact2t}</b>{t.fact2}</span>
              <span><b>{t.fact3t}</b>{t.fact3}</span>
            </div>
          </div>
          <div className="sk-pic">
            <img
              src={`${IMG}/skipper-header-1600.webp`}
              srcSet={`${IMG}/skipper-header-800.webp 800w, ${IMG}/skipper-header-1600.webp 1600w`}
              sizes="(max-width: 860px) 100vw, 560px"
              width={1600} height={1004} fetchPriority="high" decoding="async"
              alt={t.heroAlt}
            />
          </div>
        </div>
      </header>

      <nav className="sk-jump" aria-label={t.jumpLabel}>
        <div className="sk-w">
          {t.jump.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
      </nav>

      {/* Optionen */}
      <section id="optionen" className="sk-sea">
        <div className="sk-w">
          <h2>{t.optTitle}</h2>
          <p className="sk-lead">{t.optLead}</p>
          <div className="sk-opts">
            {t.options.map(o => (
              <div key={o.name} className={`sk-opt${o.top ? ' top' : ''}`}>
                <div className="for">{o.who}</div>
                <h3>{o.name}</h3>
                <p>{o.text}</p>
                <ul>
                  {o.list.map(x => <li key={x}>{x}</li>)}
                  {o.toerns && <li><Link to={t.toerns} style={{ color: 'var(--blue)' }}>{t.toursLink}</Link></li>}
                </ul>
              </div>
            ))}
          </div>
          <div className="sk-extras"><b>{t.extrasTitle}</b>{t.extras.map(x => <span key={x}>{x}</span>)}</div>
        </div>
      </section>

      {/* Skipper */}
      <section id="skipper">
        <div className="sk-w sk-two">
          <div>
            <h2>{t.skipperTitle}</h2>
            <p>{t.skipperP1}</p>
            <p>{t.skipperP2}</p>
            <div className="sk-trust"><b>{t.trustTitle}</b><p>{t.trust}</p></div>
            <p>{t.skipperP3} <Link to={t.crew} style={{ color: 'var(--blue)' }}>{t.crewLink}</Link></p>
          </div>
          <div>
            <figure className="sk-ph" style={{ marginBottom: 16 }}>
              <img src={`${IMG}/skipper-hd-1200.webp`} width={1200} height={675} loading="lazy" decoding="async" alt={t.skipperAlt} />
            </figure>
            <DoDont yesTitle={t.skipperYesTitle} yes={t.skipperYes} noTitle={t.skipperNoTitle} no={t.skipperNo} />
          </div>
        </div>
      </section>

      {/* Bordservice */}
      <section id="bordservice" className="sk-sea">
        <div className="sk-w sk-two">
          <div>
            <figure className="sk-ph">
              <img src={`${IMG}/hostess-an-bord.webp`} width={1000} height={667} loading="lazy" decoding="async" alt={t.hostessAlt} />
            </figure>
            <div className="sk-gal">
              {t.gallery.map(g => (
                <figure key={g.src}>
                  <img src={g.src} width={g.w} height={g.h} loading="lazy" decoding="async" alt={g.alt} />
                  <figcaption>{g.alt}</figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div>
            <h2>{t.bordTitle}</h2>
            <p>{t.bordP}</p>
            <DoDont yesTitle={t.bordYesTitle} yes={t.bordYes} noTitle={t.bordNoTitle} no={t.bordNo} />
            <p style={{ fontSize: '.9rem', color: 'var(--gray)' }}>{t.bordNote}</p>
          </div>
        </div>
      </section>

      {/* Inklusive */}
      <section id="inklusive">
        <div className="sk-w">
          <h2>{t.inklTitle}</h2>
          <p className="sk-lead">{t.inklLead}</p>
          <div className="sk-scroll">
            <table className="sk-stack">
              <thead><tr><th>{t.thItem}</th><th>{t.thOffer}</th><th>{t.thKitty}</th><th>{t.thNote}</th></tr></thead>
              <tbody>
                {t.inklusive.map(r => (
                  <tr key={r[0]}>
                    <td data-l={t.thItem}><b>{r[0]}</b></td>
                    <td data-l={t.thOffer}>{r[1]}</td>
                    <td data-l={t.thKitty}>{r[2]}</td>
                    <td data-l={t.thNote}>{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Kinder */}
      <section id="kinder" className="sk-sea">
        <div className="sk-w sk-two">
          <div>
            <h2>{t.kidsTitle}</h2>
            <p>{t.kidsP1}</p>
            <p>{t.kidsP2} <Link to={t.family} style={{ color: 'var(--blue)' }}>{t.kidsLink}</Link></p>
          </div>
          <div className="sk-dos" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
            <div className="sk-yes">
              <h3>{t.goodTitle}</h3>
              <ul>
                <li>{t.good1}</li>
                <li>{t.good2}</li>
                <li>{t.good3}</li>
                <li>{t.good4}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Ablauf */}
      <section id="ablauf">
        <div className="sk-w">
          <h2>{t.stepsTitle}</h2>
          <ol className="sk-steps">
            {t.steps.map(([h, d]) => <li key={h}><b>{h}</b><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sk-sea">
        <div className="sk-w">
          <h2>{t.faqTitle}</h2>
          <div className="sk-faq">
            {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      {/* Anfrage */}
      <section id="anfrage">
        <div className="sk-w sk-two">
          <div>
            <h2>{t.formTitle}</h2>
            <p>{t.formP}</p>
            <p>{t.direct} <Link to={t.contact}>{t.contactLabel}</Link></p>
          </div>
          {sent ? (
            <div className="sk-ok" role="status">{t.thanks}</div>
          ) : (
            <form className="sk-form" onSubmit={handleSubmit} data-form-name="skipper-anfrage">
              <label>{t.fName}<input id="skp-name" required name="name" autoComplete="name" value={form.name} onChange={e => set('name', e.target.value)} /></label>
              <label>{t.fMail}<input id="skp-email" required type="email" name="email" autoComplete="email" value={form.email} onChange={e => set('email', e.target.value)} /></label>
              <label className="full">{t.fTel}<input id="skp-telefon" type="tel" name="telefon" autoComplete="tel" value={form.telefon} onChange={e => set('telefon', e.target.value)} /></label>
              <label className="full">{t.fMsg}<textarea id="skp-nachricht" required name="nachricht" rows={5} placeholder={t.placeholder} value={form.nachricht} onChange={e => set('nachricht', e.target.value)} /></label>
              {failed && <p className="sk-err full" role="alert">{t.failed} {MAIL[lang]}.</p>}
              <div className="full">
                <button type="submit" disabled={sending} className="btn btn-primary" style={{ opacity: sending ? 0.6 : 1 }}>{sending ? t.sending : t.send}</button>
                <RecaptchaHinweis />
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}
