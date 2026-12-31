// Landingpage-Texte je Package (13.12.2026): Einstiegssatz im Hero und drei Gründe für das Revier.
// Jede Package-Seite soll auch allein als Ziel einer Anzeige funktionieren: erst das Gefühl, dann die Fakten,
// dann die Buchung. Nur Aussagen, die sich aus Route und Leistungen des Packages ergeben (Packages.tsx /
// packagesEn.ts) – keine erfundenen Zahlen oder Versprechen. Istrien hat bewusst kein EN-Pendant (siehe i18n.ts).

type Text = { de: string; en: string }
export type Grund = { titel: Text; text: Text }
export type PackageLanding = { claim: Text; gruende: [Grund, Grund, Grund] }

export const PACKAGE_LANDING: Record<string, PackageLanding> = {
  dalmatien: {
    claim: {
      de: 'Brač, Hvar, Korčula, Vis und Šolta, dazu die Blaue Grotte (wetterabhängig): fünf Inseln in einer Woche, abends eine neue Hafenpromenade. Inselhüpfen ab Split.',
      en: 'Brač, Hvar, Korčula, Vis and Šolta, plus the Blue Cave (weather permitting): five islands in one week and a new harbour promenade in the evening. Island hopping from Split.',
    },
    gruende: [
      { titel: { de: 'Fünf Inseln in einer Woche', en: 'Five islands in one week' },
        text: { de: 'Brač, Hvar, Korčula, Vis und Šolta liegen nah beieinander. Kurze Etappen, viel Zeit zum Baden und Ankommen.', en: 'Brač, Hvar, Korčula, Vis and Šolta lie close together. Short passages, plenty of time to swim and settle in.' } },
      { titel: { de: 'Inselstädte und Blaue Grotte', en: 'Island towns and the Blue Cave' },
        text: { de: 'Abends durch die Altstädte von Hvar und Korčula, mit dem Beiboot in die Blaue Grotte auf Biševo (wetterabhängig).', en: 'Evenings in the old towns of Hvar and Korčula, and by dinghy into the Blue Cave on Biševo (weather permitting).' } },
      { titel: { de: 'Skipper inklusive', en: 'Skipper included' },
        text: { de: 'Ein erfahrener, deutschsprachiger Skipper segelt die Yacht und kennt die schönsten Buchten. Vorkenntnisse brauchst du keine.', en: 'An experienced skipper sails the yacht and knows the best bays. No sailing experience needed.' } },
    ],
  },
  kornaten: {
    claim: {
      de: 'Stille Buchten zwischen kargen Inseln, glasklares Wasser im Nationalpark Kornaten und auf dem Festland die Krka-Wasserfälle bei Skradin.',
      en: 'Quiet bays between bare islands, crystal-clear water in the Kornati National Park and, on the mainland, the Krka waterfalls near Skradin.',
    },
    gruende: [
      { titel: { de: 'Ein Nationalpark aus Inseln', en: 'A national park made of islands' },
        text: { de: 'Die Kornaten sind eine der eindrucksvollsten Inselwelten der Adria. Viele Buchten erreichst du nur vom Wasser aus.', en: 'The Kornati are one of the most striking island worlds of the Adriatic. Many bays can only be reached by sea.' } },
      { titel: { de: 'Krka und Dugi Otok', en: 'Krka and Dugi Otok' },
        text: { de: 'Von Skradin zu den Krka-Wasserfällen, auf Dugi Otok in ruhige Buchten: Natur statt Trubel.', en: 'From Skradin to the Krka waterfalls, quiet bays on Dugi Otok: nature instead of crowds.' } },
      { titel: { de: 'Ideal für Familien und Einsteiger', en: 'Ideal for families and beginners' },
        text: { de: 'Kurze Strecken zwischen geschützten Inseln. Dein Skipper segelt, du entscheidest, wie viel du mithilfst.', en: 'Short hops between sheltered islands. Your skipper sails, you decide how much you want to help.' } },
    ],
  },
  istrien: {
    claim: {
      de: 'Venezianische Gassen auf Cres, das milde Klima von Lošinj und stille Inseln wie Ilovik und Silba: Segeln in der Kvarner Bucht ab Pula oder Krk.',
      en: 'Venetian alleys on Cres, the mild climate of Lošinj and quiet islands like Ilovik and Silba: sailing the Kvarner Gulf from Pula or Krk.',
    },
    gruende: [
      { titel: { de: 'Kurze Anreise', en: 'Short journey' },
        text: { de: 'Pula und Krk sind aus Österreich und Süddeutschland gut mit dem Auto erreichbar.', en: 'Pula and Krk are easy to reach by car from Austria and southern Germany.' } },
      { titel: { de: 'Ruhige Inseln abseits des Trubels', en: 'Quiet islands off the beaten track' },
        text: { de: 'Cres, Lošinj, Ilovik, Molat, Silba und Rab: kleine Häfen, autofreie Orte, viel Natur.', en: 'Cres, Lošinj, Ilovik, Molat, Silba and Rab: small harbours, car-free villages, lots of nature.' } },
      { titel: { de: 'Feste Route, entspanntes Tempo', en: 'Set route, relaxed pace' },
        text: { de: 'Die Route steht, dein Skipper kennt Häfen und Buchten. Du musst nichts planen.', en: 'The route is set and your skipper knows the harbours and bays. Nothing for you to plan.' } },
    ],
  },
  griechenland: {
    claim: {
      de: 'Weiße Dörfer auf den Kykladen, die Inseln vor Athen, der Dodekanes oder das grüne Ionische Meer: vier Routen, eine Woche Griechenland unter Segeln.',
      en: 'White villages in the Cyclades, the islands off Athens, the Dodecanese or the green Ionian Sea: four routes, one week of Greece under sail.',
    },
    gruende: [
      { titel: { de: 'Vier Routen zur Wahl', en: 'Four routes to choose from' },
        text: { de: 'Kykladen, Saronischer Golf, Dodekanes oder Ionisches Meer – du wählst das Revier, das zu dir passt.', en: 'Cyclades, Saronic Gulf, Dodecanese or Ionian Sea – you pick the area that suits you.' } },
      { titel: { de: 'Inseln mit Namen, die man kennt', en: 'Islands you have heard of' },
        text: { de: 'Mykonos, Naxos, Hydra, Rhodos, Patmos, Korfu oder die Navagio-Bucht auf Zakynthos.', en: 'Mykonos, Naxos, Hydra, Rhodes, Patmos, Corfu or Navagio Bay on Zakynthos.' } },
      { titel: { de: 'Skipper inklusive', en: 'Skipper included' },
        text: { de: 'Dein Skipper kennt Wind, Häfen und Tavernen. Du genießt Sonne, Meer und griechische Küche.', en: 'Your skipper knows the winds, harbours and tavernas. You enjoy the sun, the sea and Greek food.' } },
    ],
  },
  'karibik-bvi': {
    claim: {
      de: 'Die Felsen von The Baths, Schnorcheln vor Norman Island und Sandy Spit wie aus dem Bilderbuch: Karibik unter Segeln ab Road Town.',
      en: 'The boulders of The Baths, snorkelling off Norman Island and picture-perfect Sandy Spit: the Caribbean under sail from Road Town.',
    },
    gruende: [
      { titel: { de: 'Inseln in Sichtweite', en: 'Islands within sight' },
        text: { de: 'Die Britischen Jungferninseln liegen dicht beieinander: kurze Etappen, lange Badepausen.', en: 'The British Virgin Islands lie close together: short sails, long swim stops.' } },
      { titel: { de: 'Schnorcheln und weiße Strände', en: 'Snorkelling and white beaches' },
        text: { de: 'Peter Island, Cooper Island, Anegada und Jost Van Dyke – türkises Wasser an jedem Ankerplatz.', en: 'Peter Island, Cooper Island, Anegada and Jost Van Dyke – turquoise water at every anchorage.' } },
      { titel: { de: 'Auch als Katamaran', en: 'Also by catamaran' },
        text: { de: 'Mehr Platz und Ruhe an Bord: Das Katamaran-Upgrade ist auf Anfrage möglich.', en: 'More space and calm on board: a catamaran upgrade is available on request.' } },
    ],
  },
  'karibik-grenadinen': {
    claim: {
      de: 'Die Tobago Cays, Salt Whistle Bay und Bequia: die ursprünglichste Ecke der Karibik, von Grenada bis St. Vincent.',
      en: 'The Tobago Cays, Salt Whistle Bay and Bequia: the most unspoilt corner of the Caribbean, from Grenada to St Vincent.',
    },
    gruende: [
      { titel: { de: 'Karibik wie früher', en: 'The Caribbean as it used to be' },
        text: { de: 'Kleine Inseln, bunte Dörfer, wenig Tourismus – Carriacou, Union Island, Mayreau und Bequia.', en: 'Small islands, colourful villages, few tourists – Carriacou, Union Island, Mayreau and Bequia.' } },
      { titel: { de: 'Die Tobago Cays', en: 'The Tobago Cays' },
        text: { de: 'Ankern im geschützten Riff, schnorcheln über hellem Sand. Für viele der Höhepunkt der Woche.', en: 'Anchor inside the sheltered reef and snorkel over white sand. For many the highlight of the week.' } },
      { titel: { de: 'Ortskundige Reiseleitung', en: 'Local know-how' },
        text: { de: 'Deutschsprachiger Skipper, ortskundige Reiseleitung und Tipps für Restaurants und Aktivitäten.', en: 'Experienced skipper, local guidance and tips for restaurants and activities.' } },
    ],
  },
}

// Endreinigung je Package, wörtlich aus den „Generellen Hinweisen“ (Packages.tsx, hints); Dalmatien 50 € p. P. laut Briefing PR 108 Nr. 25. Grenadinen: ~150 € pro Yacht aus den Preis-Hinweisen.
// Grundlage für „Was kostet meine Woche wirklich?“.
export type Reinigung = { art: 'person' | 'yacht'; von: number; bis: number; ab?: boolean }
export const ENDREINIGUNG: Record<string, Reinigung> = {
  dalmatien: { art: 'person', von: 50, bis: 50 },
  kornaten: { art: 'person', von: 40, bis: 40 },
  istrien: { art: 'person', von: 40, bis: 40 },
  griechenland: { art: 'yacht', von: 200, bis: 200 },
  'karibik-bvi': { art: 'yacht', von: 200, bis: 200, ab: true },
  'karibik-grenadinen': { art: 'yacht', von: 150, bis: 150 },
}

// Pflichtabgaben vor Ort (Preis-Hinweise und Generelle Hinweise des BVI-Packages): Cruising Tax 6 $ pro Person und Tag,
// Nationalpark 25 bis 35 $ pro Woche (Bezug im Hinweis offen: Spanne reicht von „pro Yacht geteilt“ bis „pro Person“), VISAR 2 $, Umweltabgabe 10 $.
// Richtwert pro Person und Woche in Euro, Kurs 1,10 wie in den Hinweisen.
export const ABGABEN: Record<string, { von: number; bis: number; kurz: Text; text: Text }> = {
  'karibik-bvi': {
    von: 50, bis: 80,
    kurz: { de: 'Cruising Tax, Nationalpark, VISAR, Umweltabgabe', en: 'cruising tax, national parks, VISAR, environmental tax' },
    text: {
      de: 'Abgaben der BVI: Cruising Tax 6 $ pro Person und Tag, Nationalparks 25–35 $ pro Woche, VISAR 2 $ und Umweltabgabe 10 $ pro Person',
      en: 'BVI fees: cruising tax $6 per person and day, national parks $25–35 per week, VISAR $2 and environmental tax $10 per person',
    },
  },
}

// Eine passende echte Google-Rezension je Package (Index in src/data/reviews.ts), steht unter den drei Gründen.
// Kroatien: Rezensionen, die das Revier nennen; Griechenland und Karibik: Gloria (Organisation, ohne Reviernennung).
export const PACKAGE_BEWERTUNG: Record<string, number> = {
  dalmatien: 1,
  kornaten: 4,
  istrien: 3,
  griechenland: 0,
  'karibik-bvi': 0,
  'karibik-grenadinen': 0,
}
