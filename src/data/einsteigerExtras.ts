/**
 * Ergaenzungen fuer die Einsteiger-Seite (DE /toerns/einsteiger, EN /cruises/for-beginners), gerendert in ToernDetailPage.tsx.
 * Nur Ergaenzungen: Kurzantwort, Kriterien-Tabelle, Kvarner-vs-Kornaten, Routenkarten, zusaetzliche FAQ.
 * Alle Aussagen stammen aus bestehenden Seiten (Package-Daten, kroatienTexts.ts, SegelurlaubPage, Skipper-Seite).
 * Keine Preise: Die Seite zeigt bewusst keine, damit kein Offer-Schema noetig wird.
 */

export type EinsteigerExtras = {
  answerLabel: string
  answer: string
  critH: string
  critHead: [string, string, string]
  crit: { k: string; why: string; we: string; link?: { to: string; label: string } }[]
  vsH: string
  vsAnswer: string
  vsHead: [string, string, string]
  /** Zeile mit einer einzigen Zelle ueber beide Reviere (colspan), wenn es keine reviergenaue Aussage gibt */
  vs: { k: string; kvarner?: string; kornaten?: string; both?: string }[]
  vsLink: { to: string; label: string }
  routesH: string
  routesIntro: string
  routes: { id: string; revier: string; dauer: string }[]
  routeLabel: string
  revierLabel: string
  dauerLabel: string
  faq: { q: string; a: string }[]
}

// Stand der Inhalte (WebPage.dateModified der Einsteiger-Seite)
export const EINSTEIGER_MODIFIED = '2026-12-20'

export const einsteigerExtras: Record<'de' | 'en', EinsteigerExtras> = {
  de: {
    answerLabel: 'Kurz gesagt',
    answer:
      'Für einen ersten Segeltörn eignen sich Anbieter, die einen erfahrenen Skipper stellen, einzelne Kabinen oder Kojen statt nur ganzer Yachten anbieten, ruhige Reviere mit kurzen Tagesetappen fahren und vorab klar sagen, was inklusive ist. Ein Segelschein ist dann nicht nötig – mitsegeln dürfen Sie, müssen aber nicht.',
    critH: 'Segeltörn für Anfänger: Woran erkennen Sie einen geeigneten Anbieter?',
    critHead: ['Kriterium', 'Warum es wichtig ist', 'So machen wir es'],
    crit: [
      {
        k: 'Skipper an Bord',
        why: 'Der Skipper trägt die Verantwortung für Yacht und Sicherheit. Sie brauchen weder Schein noch Vorkenntnisse.',
        we: 'Handverlesene Trustworthy-Skipper von Yacht-Urlaub: Wir wählen den Skipper gezielt für Ihre Crew aus, schulen und briefen ihn vorab. Keine kurzfristig vor Ort angeheuerten Skipper, keine Fremdfirmen.',
        link: { to: '/charter/skipper-und-bord-service', label: 'Skipper und Bordservice »' },
      },
      {
        k: 'Kabine oder Koje einzeln buchbar',
        why: 'Ohne eigene Gruppe müssen Sie nicht gleich eine ganze Yacht chartern.',
        we: 'Ausgewählte Routen gibt es als Kojenreise: Sie buchen einzelne Plätze in einer Kabine und segeln mit anderen Gästen. Aktuelle Termine finden Sie bei den Kabinen-Angeboten.',
        link: { to: '/kabinen', label: 'Kabinen-Angebote »' },
      },
      {
        k: 'Ruhiges Revier, kurze Etappen',
        why: 'Kurze Tagesetappen lassen Zeit für Badestopps, Landgänge und Pausen.',
        we: 'Auf unseren Kroatien-Routen sind Sie meist 10 bis 25 Seemeilen am Tag unterwegs, mit vielen geschützten Buchten und Häfen, die schnell erreichbar sind. Ihr Skipper passt die Etappen an Wind, Wetter und Ihre Wünsche an.',
      },
      {
        k: 'Kleine Gruppe',
        why: 'Auf einer Yacht bleibt es persönlich, und der Skipper kann auf jeden Gast eingehen.',
        we: 'Unsere Packages sind für Gruppen von etwa 4 bis 12 Personen ausgelegt (Mindestteilnehmerzahl 4, bei Katamaranen 6).',
      },
      {
        k: 'Klare Inklusivleistungen und Bordkasse',
        why: 'Sie sollten vorab wissen, was im Preis steckt und was vor Ort zusätzlich anfällt.',
        we: 'Im Package enthalten: alle Nächtigungen auf der Yacht, deutschsprachiger Skipper, fixe Route mit Häfen und Buchten, Tipps für Restaurants und Aktivitäten, ausführliche Reiseunterlagen. Nicht im Basis-Preis: unter anderem Endreinigung, Sprit, Hafengebühren, Proviant und die Anreise.',
      },
      {
        k: 'Mitsegeln möglich, aber keine Pflicht',
        why: 'Sie bestimmen das Tempo: mithelfen, wenn Sie möchten, sonst entspannen.',
        we: 'Mithelfen ist willkommen, aber kein Muss: Alles kann, nichts muss. Auf Wunsch erklärt der Skipper die Grundlagen des Segelns – ganz ohne Druck.',
      },
      {
        k: 'Kontakt mit dem Skipper vor der Abreise',
        why: 'Fragen zu Route und Wünschen lassen sich klären, bevor Sie an Bord gehen.',
        we: 'Vor der Abreise meldet sich Ihr Skipper, um die Route mit Ihnen zu planen. Auf Wunsch gibt es zusätzlich eine Törnbesprechung zum persönlichen Kennenlernen.',
      },
    ],
    vsH: 'Kvarner oder Kornaten – was ist besser für Einsteiger?',
    vsAnswer:
      'Beide Reviere eignen sich gut für einen ersten Törn: kurze Wege, viele geschützte Buchten und Häfen, die schnell erreichbar sind. Die Kvarner Bucht ab Krk oder Pula ist aus Österreich und Deutschland am schnellsten erreichbar und führt zu kleinen, autofreien Inseln wie Ilovik und Silba. Die Kornaten ab Zadar bieten den Nationalpark Kornati, den Naturpark Telašćica und einsame Buchten.',
    vsHead: ['', 'Kvarner Bucht (ab Krk oder Pula)', 'Kornaten (ab Zadar)'],
    vs: [
      { k: 'Windverhältnisse', both: 'Für beide Reviere gilt: Im Frühsommer weht tagsüber meist der angenehme Maestral. Die Route entscheidet Ihr Skipper je nach Wind und Wetter.' },
      { k: 'Etappenlängen', kvarner: 'ca. 10 bis 32 Seemeilen pro Tag, Wochenroute ca. 140 Seemeilen', kornaten: 'ca. 8 bis 35 Seemeilen pro Tag, Wochenroute ca. 150 Seemeilen' },
      { k: 'Häfen, Bojen, Ankerbuchten', kvarner: 'Marina Punat auf Krk (Start), Stadthafen Cres, Marina mitten im Ort in Mali Lošinj, zwei geschützte Buchten bei Ilovik', kornaten: 'Marina Piškera mitten im Nationalpark, geschützter Hafen in Sali, Ankern in der großen Bucht von Telašćica, einsame Buchten' },
      { k: 'Versorgung und Landgänge', kvarner: 'Altstadt von Cres mit venezianischen Stadttoren, Konobas und Bars in Mali Lošinj, Rab mit vier Glockentürmen', kornaten: 'Altstadt von Zadar mit Meeresorgel, Restaurants in der Marina Piškera, Restaurants am Hafenkai von Sali' },
      { k: 'Besonderheiten', kvarner: 'Kleine autofreie Inseln wie Ilovik und Silba, mildes Mikroklima auf Lošinj', kornaten: 'Nationalpark Kornati mit 89 Inseln, Naturpark Telašćica mit Salzsee Mir, auf Wunsch Abstecher zu den Krka-Wasserfällen bei Skradin' },
    ],
    vsLink: { to: '/destinationen/kroatien', label: 'Alle Routen und Reviere in Kroatien »' },
    routesH: 'Anfängerfreundliche Routen',
    routesIntro: 'Diese drei Packages sind für Einsteiger markiert. Alle fahren mit deutschsprachigem Skipper und fester Route mit Häfen und Buchten.',
    routes: [
      { id: 'istrien', revier: 'Istrien und Kvarner Bucht ab Pula oder Punat auf Krk: Cres, Lošinj, Rab', dauer: '7, 10 oder 14 Tage' },
      { id: 'kornaten', revier: 'Kornaten ab Zadar, Biograd oder Šibenik: Murter, Dugi Otok, Nationalpark Kornati', dauer: '7, 10 oder 14 Tage' },
      { id: 'dalmatien', revier: 'Dalmatien ab Split oder Trogir: Brač, Hvar, Vis, Korčula, Šolta', dauer: '7, 10 oder 14 Tage' },
    ],
    routeLabel: 'Zum Package',
    revierLabel: 'Revier',
    dauerLabel: 'Dauer',
    faq: [
      { q: 'Brauche ich einen Segelschein für einen Segeltörn?', a: 'Nein. Bei einem Segeltörn mit Skipper brauchen Sie weder Segelschein noch Segelerfahrung. Der Skipper ist für die Yacht verantwortlich und navigiert.' },
      { q: 'Muss ich an Bord mithelfen?', a: 'Nein. Mithelfen und Mitsegeln ist gern gesehen, aber kein Muss. Sie können Leinen und Steuer übernehmen oder einfach entspannen.' },
      { q: 'Was ist, wenn ich seekrank werde?', a: 'Seekrankheit ist selten, kann aber vorkommen, vor allem in den ersten Tagen an Bord. Es hilft, den Horizont im Blick zu behalten, an Deck zu bleiben, selbst das Ruder zu übernehmen und schwere Mahlzeiten und Alkohol zu meiden. Rezeptfreie Mittel gibt es in jeder Apotheke. Halten die Beschwerden an, passt der Skipper die Fahrt an.' },
      { q: 'Katamaran oder Einrumpfyacht – was ist für Anfänger besser?', a: 'Beide eignen sich mit Skipper. Ein Katamaran bietet mehr Platz und mehr Ruhe im Seegang, liegt vor Anker ruhig und neigt sich kaum zur Seite. Die Einrumpfyacht bringt das klassische Segelgefühl und ist meist günstiger. Bei unseren Packages gilt für Katamarane eine Mindestteilnehmerzahl von 6 Personen, sonst 4.' },
      { q: 'Kann ich als Alleinreisender eine Kabine buchen?', a: 'Ja. Auf Kojenreisen buchen Sie einzelne Plätze in einer Kabine und segeln mit anderen Gästen. Die aktuellen Termine finden Sie bei unseren Kabinen-Angeboten.' },
    ],
  },
  en: {
    answerLabel: 'In short',
    answer:
      'For a first sailing trip, look for providers that supply an experienced skipper, offer single cabins or berths rather than only whole yachts, sail calm areas with short daily legs and say up front what is included. You then need no sailing licence – you are welcome to sail along, but you do not have to.',
    critH: 'Sailing trip for beginners: how to recognise a suitable provider',
    critHead: ['Criterion', 'Why it matters', 'How we do it'],
    crit: [
      {
        k: 'Skipper on board',
        why: 'The skipper is responsible for the yacht and for safety. You need neither a licence nor prior experience.',
        we: 'Hand-picked “Trustworthy” skippers from Yacht-Holiday: we choose the skipper specifically for your crew, train and brief them in advance. No skippers hired locally at short notice, no third-party companies.',
        link: { to: '/en/charter/crew-charter', label: 'Crew charter »' },
      },
      {
        k: 'Single cabin or berth bookable',
        why: 'Without a group of your own you do not have to charter a whole yacht.',
        we: 'Selected routes are available as berth trips: you book individual places in a cabin and sail with other guests. Current dates are listed under our cabin offers.',
        link: { to: '/en/cabin-offers', label: 'Cabin offers »' },
      },
      {
        k: 'Calm area, short legs',
        why: 'Short daily legs leave time for swimming stops, going ashore and breaks.',
        we: 'On our Croatia routes you usually sail 10 to 25 nautical miles a day, with plenty of sheltered bays and harbours that are quickly reached. Your skipper adapts the legs to wind, weather and your wishes.',
      },
      {
        k: 'Small group',
        why: 'On one yacht it stays personal, and the skipper can look after every guest.',
        we: 'Our packages are designed for groups of about 4 to 12 people (minimum 4 participants, 6 on catamarans).',
      },
      {
        k: 'Clear inclusions and what is paid on board',
        why: 'You should know in advance what the price covers and what comes on top locally.',
        we: 'Included in the package: all nights on the yacht, a German-speaking skipper, a fixed route with harbours and bays, tips for restaurants and activities, detailed travel documents. Not in the base price: among other things final cleaning, fuel, harbour fees, provisions and travel to the start.',
      },
      {
        k: 'Sailing along possible, but not required',
        why: 'You set the pace: lend a hand if you like, otherwise relax.',
        we: 'Helping out is welcome but not a must. If you wish, the skipper explains the basics of sailing – with no pressure.',
      },
      {
        k: 'Contact with the skipper before departure',
        why: 'Questions about the route and your wishes can be settled before you step on board.',
        we: 'Before departure your skipper gets in touch to plan the route with you. On request there is also a personal trip briefing.',
      },
    ],
    vsH: 'Kvarner or Kornati – which is better for beginners?',
    vsAnswer:
      'Both areas suit a first trip: short distances, many sheltered bays and harbours that are quickly reached. The Kvarner Bay from Krk or Pula is the quickest to reach from Austria and Germany and leads to small car-free islands such as Ilovik and Silba. The Kornati from Zadar offer the Kornati National Park, the Telašćica Nature Park and secluded bays.',
    vsHead: ['', 'Kvarner Bay (from Krk or Pula)', 'Kornati (from Zadar)'],
    vs: [
      { k: 'Wind conditions', both: 'For both areas: in early summer the pleasant maestral usually blows during the day. Your skipper decides the route according to wind and weather.' },
      { k: 'Leg lengths', kvarner: 'approx. 10 to 32 nautical miles a day, weekly route approx. 140 nautical miles', kornaten: 'approx. 8 to 35 nautical miles a day, weekly route approx. 150 nautical miles' },
      { k: 'Harbours, buoys, anchorages', kvarner: 'Marina Punat on Krk (start), town harbour of Cres, marina in the middle of Mali Lošinj, two sheltered bays at Ilovik', kornaten: 'Marina Piškera in the middle of the national park, sheltered harbour in Sali, anchoring in the large bay of Telašćica, secluded bays' },
      { k: 'Provisions and going ashore', kvarner: 'Old town of Cres with Venetian town gates, konobas and bars in Mali Lošinj, Rab with its four bell towers', kornaten: 'Old town of Zadar with the sea organ, restaurants in Marina Piškera, restaurants on the quay in Sali' },
      { k: 'Special features', kvarner: 'Small car-free islands such as Ilovik and Silba, mild microclimate on Lošinj', kornaten: 'Kornati National Park with 89 islands, Telašćica Nature Park with the salt lake Mir, optional trip to the Krka waterfalls near Skradin' },
    ],
    vsLink: { to: '/en/destinations/croatia', label: 'All routes and areas in Croatia »' },
    routesH: 'Beginner-friendly routes',
    routesIntro: 'These three packages are marked for beginners. All sail with a German-speaking skipper on a fixed route with harbours and bays.',
    routes: [
      { id: 'istrien', revier: 'Istria and Kvarner Bay from Pula or Punat on Krk: Cres, Lošinj, Rab', dauer: '7, 10 or 14 days' },
      { id: 'kornaten', revier: 'Kornati from Zadar, Biograd or Šibenik: Murter, Dugi Otok, Kornati National Park', dauer: '7, 10 or 14 days' },
      { id: 'dalmatien', revier: 'Dalmatia from Split or Trogir: Brač, Hvar, Vis, Korčula, Šolta', dauer: '7, 10 or 14 days' },
    ],
    routeLabel: 'View package',
    revierLabel: 'Area',
    dauerLabel: 'Duration',
    faq: [
      { q: 'Do I need a sailing licence for a sailing trip?', a: 'No. On a trip with a skipper you need neither a sailing licence nor sailing experience. The skipper is responsible for the yacht and navigates.' },
      { q: 'Do I have to help out on board?', a: 'No. Helping out and sailing along is welcome but not a must. You can take the lines and the helm or simply relax.' },
      { q: 'What if I get seasick?', a: 'Seasickness is rare but can happen, mostly in the first days on board. It helps to keep your eyes on the horizon, stay on deck, take the helm yourself and avoid heavy meals and alcohol. Over-the-counter remedies are available at any pharmacy. If the symptoms persist, the skipper adapts the passage.' },
      { q: 'Catamaran or monohull – which is better for beginners?', a: 'Both work well with a skipper. A catamaran offers more space and more calm in a seaway, lies quietly at anchor and hardly heels. The monohull gives the classic sailing feel and is usually cheaper. On our packages catamarans have a minimum of 6 participants, otherwise 4.' },
      { q: 'Can I book a cabin as a solo traveller?', a: 'Yes. On berth trips you book individual places in a cabin and sail with other guests. Current dates are listed under our cabin offers.' },
    ],
  },
}
