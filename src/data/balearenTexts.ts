/**
 * Texte der Seite /destinationen/balearen (DE) und /en/destinations/balearic-islands (EN), jeweils als Paar [Deutsch, Englisch].
 * Quelle: Artefakt "Segelurlaub Balearen" (Stand 01.01.2027); Anreise, Einheiten und Begriffe auf EN fuer Gaeste aus den USA und UK.
 * **fett** und [Text](/pfad) setzt die Seite um. Platzhalter: {CLEAN} = Endreinigung pro Person (BAL_CLEANING), {R}/{A}/{N} je Aufruf.
 */
import type { BalRouteKey } from './balearen-karte'

export type P2 = [string, string]
export type BalBase = { route: BalRouteKey; img: string; alt: P2; name: P2; tag: P2; air: P2; best: P2; hi: P2; text: P2 }
/** [Tag(e), Seemeilen (0 = Anreise), Ort, Text, Highlight, Stopp-ID in der Karte] */
export type BalDay = [string, number, P2, P2, 0 | 1, string]
/** back: hin und zurueck auf demselben Weg (sonst Rundtoern) */
export type BalRoute = {
  nights: number; sm: number; air: string[]; extra: string[]; back: boolean
  img: string; alt: P2; tab: P2; title: P2; intro: P2; days: BalDay[]; tip: [P2, P2, P2]
}

/** Endreinigung pro Person in Euro (Kosten-FAQ); EN zeigt zusaetzlich den Dollar-Richtwert */
export const BAL_CLEANING = 50

export const BAL_BASES: BalBase[] = [
  {
    route: "menorca", img: "cala-macarella-bucht", alt: ["Türkises Wasser und Sandstrand in der Cala Macarella auf Menorca","Turquoise water and sandy beach at Cala Macarella, Menorca"],
    name: ["Mallorca & Menorca","Mallorca & Menorca"], tag: ["14 Tage · die große Acht","14 days · the big figure of eight"], air: ["Palma (PMI)","Palma (PMI)"],
    best: ["Entdecker, Crews mit Zeit","Explorers, crews with time"],
    hi: ["Port de Sóller, Ciutadella, Maó, Cala Macarella","Port de Sóller, Ciutadella, Maó, Cala Macarella"],
    text: ["Einmal um beide Inseln: Steilküste, Naturhäfen und die ruhigen Buchten im Süden Menorcas.","Around both islands: cliffs, natural harbours and the calm coves of southern Menorca."],
  },
  {
    route: "west", img: "sa-foradada-yachten", alt: ["Yachten vor dem Felsentor Sa Foradada an Mallorcas Westküste","Yachts below the Sa Foradada rock arch on Mallorca’s west coast"],
    name: ["Mallorcas Westküste","Mallorca’s west coast"], tag: ["7 Tage · Klippen und Tramuntana","7 days · cliffs and mountains"], air: ["Palma (PMI)","Palma (PMI)"],
    best: ["Naturfans, Fotografen, Paare","Nature lovers, photographers, couples"],
    hi: ["Camp de Mar, Sa Foradada, Port de Sóller, Fornalutx","Camp de Mar, Sa Foradada, Port de Sóller, Fornalutx"],
    text: ["Unter der Serra de Tramuntana entlang nach Port de Sóller. Wenige Häfen, dafür große Kulisse.","Below the Serra de Tramuntana to Port de Sóller. Few harbours, but grand scenery."],
  },
  {
    route: "cabrera", img: "cabrera-ankerfeld", alt: ["Segelyachten in der Bucht von Cabrera","Sailing yachts in the bay of Cabrera"],
    name: ["Mallorcas Südosten & Cabrera","South-east Mallorca & Cabrera"], tag: ["7 Tage · ideal für Einsteiger","7 days · great for beginners"], air: ["Palma (PMI)","Palma (PMI)"],
    best: ["Familien, Einsteiger, Genießer","Families, first-timers, slow sailors"],
    hi: ["Es Trenc, Nationalpark Cabrera, Cala Mondragó","Es Trenc, Cabrera National Park, Cala Mondragó"],
    text: ["Kurze Etappen, helle Strände und eine Nacht im Nationalpark Cabrera, wenn eine Boje frei ist.","Short legs, bright beaches and a night in Cabrera National Park when a buoy is free."],
  },
  {
    route: "ibiza", img: "cala-dhort-es-vedra", alt: ["Katamaran in der Cala d’Hort mit Blick auf den Felsen Es Vedrà","Catamaran in Cala d’Hort with the rock of Es Vedrà"],
    name: ["Ibiza & Formentera","Ibiza & Formentera"], tag: ["7 Tage · das hellste Wasser","7 days · the clearest water"], air: ["Ibiza (IBZ)","Ibiza (IBZ)"],
    best: ["Freunde, Paare, Badefans","Friends, couples, swimmers"],
    hi: ["Espalmador, Es Vedrà, Cala Comte","Espalmador, Es Vedrà, Cala Comte"],
    text: ["Kurze Etappen zwischen Sandbänken und Felsbuchten, abends Sundowner im Westen Ibizas.","Short hops between sandbanks and rocky coves, with sundowners in the west of Ibiza."],
  },
]

export const BAL_ROUTES: Record<BalRouteKey, BalRoute> = {
  menorca: {
    nights: 14, sm: 285, air: ["pmi"], extra: [], back: false,
    img: "mao-bei-nacht", alt: ["Maó auf Menorca bei Nacht, vom Wasser aus","Maó on Menorca at night, seen from the water"],
    tab: ["Mallorca & Menorca","Mallorca & Menorca"],
    title: ["Palma – Port de Sóller – Ciutadella – Maó – Cala Macarella – Cabrera – Palma","Palma – Port de Sóller – Ciutadella – Maó – Cala Macarella – Cabrera – Palma"],
    intro: ["Die große Acht um beide Inseln. Unsere Crew ist sie selbst gesegelt, die Erlebnisse liest du im [Törnbericht Mallorca, Menorca und Cabrera](/toernberichte/mallorca-menorca-cabrera).","The big figure of eight around both islands. Our crew has sailed it: read the [Mallorca, Menorca and Cabrera trip report](/en/trip-reports/mallorca-menorca-cabrera)."],
    days: [
      ["1",0,["Palma de Mallorca","Palma de Mallorca"],["Check-in, Einkauf und ein erster Abend in der Altstadt rund um die Kathedrale.","Check-in, shopping and a first evening in the old town around the cathedral."],0,"palma"],
      ["2",21,["Sant Elm & Sa Dragonera","Sant Elm & Sa Dragonera"],["Vorbei an der Dracheninsel, Badestopp und Abendessen im kleinen Fischerort.","Past the dragon-shaped island, a swim stop and dinner in the small fishing village."],0,"santelm"],
      ["3",26,["Port de Sóller","Port de Sóller"],["Unter der Serra de Tramuntana entlang, UNESCO-Welterbe, in die runde Hafenbucht.","Along the Serra de Tramuntana, a UNESCO site, into the round harbour bay."],1,"soller"],
      ["4",36,["Kap Formentor & Port de Pollença","Cape Formentor & Port de Pollença"],["Lange Etappe um das Nordkap, je nach Wind sportlich. Danach liegst du geschützt in der Bucht von Pollença.","A long leg around the northern cape, sporty in some winds. You then lie sheltered in the bay of Pollença."],0,"pollenca"],
      ["5–6",35,["Ciutadella","Ciutadella"],["Überfahrt nach Menorca. Der Naturhafen führt bis unter die Altstadt.","Crossing to Menorca. The natural harbour leads right below the old town."],1,"ciutadella"],
      ["7",22,["Fornells","Fornells"],["Dünn besiedelte Nordküste und ein Fischerdorf, das für seinen Langusteneintopf bekannt ist.","The sparsely populated north coast and a fishing village known for its lobster stew."],0,"fornells"],
      ["8",20,["Maó (Mahón)","Maó (Mahón)"],["Einfahrt in einen der größten Naturhäfen der Welt, die Stadt liegt hoch darüber.","Entry into one of the largest natural harbours in the world, with the town high above."],1,"mahon"],
      ["9–10",28,["Cala Macarella","Cala Macarella"],["Kalkfelsen, Pinien und helles Wasser. Zeit für einen ruhigen Badetag.","Limestone cliffs, pines and pale turquoise water. Time for a quiet day of swimming."],1,"macarella"],
      ["11",27,["Cala Ratjada","Cala Ratjada"],["Zurück nach Mallorca in einen lebhaften Hafen mit guten Fischlokalen.","Back to Mallorca and a lively harbour with good fish restaurants."],0,"ratjada"],
      ["12",21,["Portocolom","Portocolom"],["Die Ostküste entlang, mit Badestopps in den vielen Calas.","Down the east coast with swim stops in its many calas."],0,"colom"],
      ["13",24,["Nationalpark Cabrera","Cabrera National Park"],["Festung, Wanderwege und klares Wasser. Hier ist Ankern verboten, Genehmigung und Boje organisiert dein Skipper.","A fortress, footpaths and clear water. Anchoring is banned here, so your skipper arranges the permit and a buoy."],1,"cabrera"],
      ["14",29,["Palma de Mallorca","Palma de Mallorca"],["Letzter Badestopp, dann zurück in den Hafen.","A last swim, then back to the harbour."],0,"palma"],
    ],
    tip: [["Weniger Zeit?","Less time?"],["Nur Menorca im Blick","Focus on Menorca"],["Auch Yachten direkt ab Menorca sind auf Anfrage möglich, dann sparst du dir die Überfahrt.","Yachts starting in Menorca may be available on request, which saves you the crossing."]],
  },
  west: {
    nights: 7, sm: 95, air: ["pmi"], extra: ["ueber"], back: true,
    img: "port-de-soller-leuchtturm", alt: ["Hafenbucht von Port de Sóller mit Leuchtturm","Harbour bay of Port de Sóller with its lighthouse"],
    tab: ["Mallorcas Westküste","Mallorca’s west coast"],
    title: ["Palma – Camp de Mar – Port d’Andratx – Sa Foradada – Port de Sóller – Sant Elm – Palma","Palma – Camp de Mar – Port d’Andratx – Sa Foradada – Port de Sóller – Sant Elm – Palma"],
    intro: ["Die spektakulärste Küste der Insel, am schönsten vom Wasser aus. Sie bietet wenig Schutz, deshalb entscheidet das Wetter, wie weit es nach Norden geht.","The island’s most spectacular coast, best seen from the water. It offers little shelter, so the weather decides how far north you go."],
    days: [
      ["1",0,["Palma de Mallorca","Palma de Mallorca"],["Check-in am Nachmittag, Tapas in der Altstadt.","Afternoon check-in, tapas in the old town."],0,"palma"],
      ["2",8,["Portals Vells","Portals Vells"],["Kurze erste Etappe zu drei kleinen Sandbuchten am Rand der Bucht von Palma.","A short first leg to three small sandy coves at the edge of Palma Bay."],0,"portals"],
      ["3",13,["Camp de Mar & Port d’Andratx","Camp de Mar & Port d’Andratx"],["Um das Cap de Cala Figuera zum Mittagessen nach Camp de Mar: Das Restaurant Illeta steht auf einer kleinen Felseninsel vor dem Strand, ein Holzsteg führt hinüber (am besten reservieren). Abends liegst du in Port d’Andratx, einem der schönsten Häfen im Südwesten.","Around Cap de Cala Figuera to Camp de Mar for lunch: Restaurant Illeta sits on a small rocky islet off the beach, reached by a wooden footbridge (best to book). Spend the evening in Port d’Andratx, one of the prettiest harbours in the south-west."],1,"andratx"],
      ["4",23,["Sa Foradada","Sa Foradada"],["Ankern vor dem Felsen mit dem Loch, darüber liegt das Landgut Son Marroig.","Anchor off the rock with the hole, below the Son Marroig estate."],1,"foradada"],
      ["5",5,["Port de Sóller","Port de Sóller"],["Mit der alten Straßenbahn durch die Orangenhaine nach Sóller, dann mit dem Taxi hinauf ins Bergdorf Fornalutx. Das Lokal Ca N’Antuna ist beliebt für Lammbraten und den Blick über das Tal, am besten früh reservieren.","Take the vintage tram through the orange groves to Sóller, then a taxi up to the mountain village of Fornalutx. Ca N’Antuna is a favourite for roast lamb and its view over the valley, so book early."],1,"soller"],
      ["6",26,["Sant Elm & Sa Dragonera","Sant Elm & Sa Dragonera"],["Zurück nach Süden, Schnorcheln vor dem Naturpark Sa Dragonera.","South again, snorkelling off the Sa Dragonera nature park."],1,"santelm"],
      ["7",21,["Palma de Mallorca","Palma de Mallorca"],["Badestopp in Portals Vells und zurück nach Palma.","Swim stop at Portals Vells and back to Palma."],0,"palma"],
    ],
    tip: [["Mit 10 bis 14 Tagen","With 10 to 14 days"],["Weiter nach Ibiza","On to Ibiza"],["Von Sant Elm sind es rund 50 Seemeilen hinüber nach Ibiza (gestrichelt). So verbindest du beide Reviere in einem Törn.","From Sant Elm it is about 50 nautical miles across to Ibiza (dashed), linking both areas in one trip."]],
  },
  cabrera: {
    nights: 7, sm: 105, air: ["pmi"], extra: [], back: true,
    img: "cabrera-festung-ankerbucht", alt: ["Alte Festung von Cabrera über der Ankerbucht","Old fortress of Cabrera above the bay"],
    tab: ["Südosten & Cabrera","South-east & Cabrera"],
    title: ["Palma – Es Trenc – Cabrera – Cala Mondragó – Portocolom – Palma","Palma – Es Trenc – Cabrera – Cala Mondragó – Portocolom – Palma"],
    intro: ["Der sanfte Einstieg: kurze Etappen, viele geschützte Buchten und der Nationalpark Cabrera als Höhepunkt.","The gentle start: short legs, many sheltered coves and Cabrera National Park as the highlight."],
    days: [
      ["1",0,["Palma de Mallorca","Palma de Mallorca"],["Check-in, abends ein Bummel zur Kathedrale La Seu.","Check-in and an evening stroll to La Seu cathedral."],0,"palma"],
      ["2",23,["Es Trenc","Es Trenc"],["Kilometerlanger Sandstrand vor Dünen, flaches türkises Wasser.","Miles of sand backed by dunes and shallow turquoise water."],1,"trenc"],
      ["3",12,["Nationalpark Cabrera","Cabrera National Park"],["Boje statt Anker, Aufstieg zur Festung und ein Himmel voller Sterne.","A buoy instead of the anchor, a walk up to the fortress and a sky full of stars."],1,"cabrera"],
      ["4",18,["Cala Mondragó","Cala Mondragó"],["Naturpark mit Pinien bis ans Wasser.","A nature park with pines down to the water."],1,"mondrago"],
      ["5",6,["Portocolom","Portocolom"],["Bunte Bootshäuser rund um einen großen Naturhafen.","Colourful boathouses around a large natural harbour."],0,"colom"],
      ["6",5,["Portopetro","Portopetro"],["Kleiner Hafen, gleich daneben die Buchten von Cala d’Or.","A small harbour next to the coves of Cala d’Or."],0,"petro"],
      ["7",39,["Palma de Mallorca","Palma de Mallorca"],["Früh los, Badestopp vor Es Trenc und zurück nach Palma.","An early start, a swim off Es Trenc and back to Palma."],0,"palma"],
    ],
    tip: [["Gut zu wissen","Good to know"],["Boje in Cabrera früh planen","Plan Cabrera early"],["Die Bojen sind begrenzt und in der Hochsaison schnell weg. Sag uns bei der Anfrage, dass dir Cabrera wichtig ist.","Buoys are limited and go fast in high season. Tell us in your request if Cabrera matters to you."]],
  },
  ibiza: {
    nights: 7, sm: 75, air: ["ibz"], extra: [], back: false,
    img: "ibiza-dalt-vila-kathedrale", alt: ["Hafen von Ibiza-Stadt, darüber die Altstadt Dalt Vila mit der Kathedrale","Ibiza Town harbour below the cathedral and the old town of Dalt Vila"],
    tab: ["Ibiza & Formentera","Ibiza & Formentera"],
    title: ["Ibiza – Espalmador – Formentera – Cala d’Hort – Sant Antoni – Portinatx – Ibiza","Ibiza – Espalmador – Formentera – Cala d’Hort – Sant Antoni – Portinatx – Ibiza"],
    intro: ["Einmal rund um Ibiza mit Abstecher nach Formentera. Viel Zeit zum Baden, abends entscheidest du zwischen Bucht und Altstadt.","Once around Ibiza with a hop to Formentera. Plenty of time to swim, and every evening you choose between bay and old town."],
    days: [
      ["1",0,["Ibiza-Stadt","Ibiza Town"],["Check-in, dann hinauf in die Altstadt Dalt Vila, UNESCO-Welterbe.","Check-in, then up to the old town of Dalt Vila, a UNESCO site."],0,"ibiza"],
      ["2",8,["Espalmador & Ses Illetes","Espalmador & Ses Illetes"],["Sandbänke und flaches Wasser zwischen Ibiza und Formentera.","Sandbanks and shallow water between Ibiza and Formentera."],1,"espalmador"],
      ["3",5,["Cala Saona (Formentera)","Cala Saona (Formentera)"],["Rote Felsen, weißer Sand und ein Abend mit Blick auf Es Vedrà.","Red rocks, white sand and an evening looking towards Es Vedrà."],0,"saona"],
      ["4",14,["Cala d’Hort & Es Vedrà","Cala d’Hort & Es Vedrà"],["Ankern gegenüber dem gut 400 Meter hohen Felsen.","Anchor opposite the rock, which rises more than 1,300 ft (400 m) from the sea."],1,"hort"],
      ["5",9,["Cala Comte & Sant Antoni","Cala Comte & Sant Antoni"],["Baden zwischen kleinen Inseln, Sonnenuntergang an der Westküste.","Swim among small islets and watch the west-coast sunset."],1,"comte"],
      ["6",16,["Portinatx","Portinatx"],["Der ruhige Norden mit Pinienbuchten und klarem Wasser.","The quiet north with pine-lined coves and clear water."],0,"portinatx"],
      ["7",22,["Santa Eulària & Ibiza-Stadt","Santa Eulària & Ibiza Town"],["An der Ostküste zurück, Mittagsstopp in Santa Eulària.","Back along the east coast with a lunch stop in Santa Eulària."],0,"ibiza"],
    ],
    tip: [["Hochsommer","High summer"],["Juni oder September statt August","June or September, not August"],["Im Juli und August ist es vor Formentera voll. Davor und danach findest du leichter einen ruhigen Platz.","Formentera is crowded in July and August. Before and after, a quiet spot is easier to find."]],
  },
}

/** Galerie: [Bild, Beschriftung, breit: 1 = ab 1000 px, 2 = immer]. Zellenzahl muss bei 2, 3 und 4 Spalten aufgehen. */
export const BAL_GALLERY: [string, P2, 0 | 1 | 2][] = [
  ["cabrera-festung-ankerbucht",["Festung und Bucht von Cabrera","Fortress and bay of Cabrera"],1],
  ["segelyacht-vor-palma",["Segelyacht vor Palma de Mallorca","Sailing yacht off Palma de Mallorca"],0],
  ["cala-dhort-es-vedra",["Cala d’Hort mit Es Vedrà, Ibiza","Cala d’Hort with Es Vedrà, Ibiza"],0],
  ["ibiza-hafen-dalt-vila",["Hafen und Altstadt von Ibiza","Harbour and old town of Ibiza"],2],
  ["sa-foradada-yachten",["Sa Foradada, Mallorca","Sa Foradada, Mallorca"],0],
  ["cala-macarella-bucht",["Cala Macarella, Menorca","Cala Macarella, Menorca"],0],
  ["port-de-soller-hafen",["Port de Sóller, Mallorca","Port de Sóller, Mallorca"],2],
  ["ankern-kleine-insel",["Vor Anker neben einer kleinen Insel","At anchor beside a small island"],0],
  ["ciutadella-hafen",["Hafen von Ciutadella, Menorca","Ciutadella harbour, Menorca"],0],
  ["formentera-ses-illetes",["Ses Illetes, Formentera, mit Blick nach Ibiza","Ses Illetes, Formentera, looking towards Ibiza"],2],
  ["leuchtturm-klippen-morgenlicht",["Leuchtturm über den Klippen im Morgenlicht","Lighthouse above the cliffs in the morning light"],0],
  ["mao-bei-nacht",["Maó bei Nacht, Menorca","Maó at night, Menorca"],1],
  ["palma-kathedrale-la-seu",["Palma mit der Kathedrale La Seu, vom Meer aus","Palma and La Seu cathedral, seen from the sea"],2],
  ["kap-formentor",["Kap Formentor im Gegenlicht","Cape Formentor against the sun"],0],
]

/** Klima: [Monat, Luft, Wasser, Text, Top] */
export const BAL_CLIMATE: [P2, number, number, P2, 0 | 1][] = [
  [["April","April"],19,15,["Mandel- und Orangenbäume, wenig los, frisches Wasser.","Almond and orange trees, few people, the sea still cool."],0],
  [["Mai","May"],23,18,["Warme Tage, ruhige Buchten.","Warm days, quiet coves."],1],
  [["Juni","June"],27,22,["Badezeit, lange Abende. Am 23. und 24. Juni feiert Menorca Sant Joan.","Swimming weather, long evenings. Menorca celebrates Sant Joan on 23 and 24 June."],1],
  [["Juli","July"],30,25,["Hochsommer, volle Häfen.","High summer, busy harbours."],0],
  [["August","August"],31,26,["Heiß und Hochsaison, wärmstes Wasser.","Hot, peak season, warmest sea."],0],
  [["September","September"],27,25,["Warmes Meer, weiches Licht, mehr Platz.","Warm sea, soft light, more room."],1],
  [["Oktober","October"],23,22,["Mild, einzelne Regentage und mehr Wind.","Mild, with some rain and more wind."],0],
]

/** Anreise-Kacheln: [Flughaefen, Ueberschrift, Text] */
export const BAL_TRAVEL: [string[], P2, P2][] = [
  [["pmi"],["Palma de Mallorca (PMI)","Palma de Mallorca (PMI)"],["Für drei der vier Routen. Vom Flughafen bist du mit dem Taxi schnell im Hafen.","For three of the four routes. From the US there is a seasonal nonstop flight from Newark, otherwise connect in Madrid, Barcelona or London. A short taxi ride takes you to the harbour."]],
  [["ibz"],["Ibiza (IBZ)","Ibiza (IBZ)"],["Für Ibiza und Formentera. Die Häfen von Ibiza-Stadt liegen nur wenige Kilometer entfernt.","For Ibiza and Formentera. Easy connections via Madrid or Barcelona, direct flights from the UK in summer. The harbours of Ibiza Town are only a few miles away."]],
  [["mah"],["Menorca (MAH)","Menorca (MAH)"],["Praktisch, wenn deine Yacht direkt ab Menorca startet oder Gäste unterwegs dazukommen.","Handy if your yacht starts in Menorca or if guests join you on the way."]],
  [[],["Papiere & Geld","Papers & money"],["Für EU-Bürger genügt ein gültiger Personalausweis. Bezahlt wird in Euro.","Check the entry rules for Spain and the Schengen area before you travel. The currency is the euro."]],
]

export const BAL_FAQ: [P2, P2][] = [
  [["Was kostet ein Segelurlaub auf den Balearen?","How much does a sailing vacation in the Balearics cost?"],["Das hängt von Yacht, Reisezeit und Crewgröße ab. Du bekommst von uns innerhalb von 24 Stunden ein Angebot mit konkreten Yachten. Dazu kommen Verpflegung, Treibstoff, Liegeplätze und die Endreinigung ({CLEAN} pro Person). Im Mai, Juni und September ist es meist günstiger als im August.","It depends on the yacht, the dates and the size of your group. We send a quote with specific yachts within 24 hours. Food, fuel, mooring fees and final cleaning ({CLEAN} per person) come on top, and flights are not included. May, June and September are usually cheaper than August."]],
  [["Brauche ich für die Balearen einen Segelschein?","Do I need a licence to sail in the Balearics?"],["Nein, mit Skipper nicht. Ohne Skipper brauchst du einen in Spanien anerkannten Bootsführerschein. Schick uns deinen Schein, wir prüfen ihn.","No, not with a skipper. For a bareboat charter (sailing without a skipper) you need a licence recognised in Spain. Send us yours and we will check it."]],
  [["Welche Route auf den Balearen ist die beste für Einsteiger?","Which Balearic route is best for beginners?"],["Mallorcas Südosten mit Cabrera oder Ibiza mit Formentera. Beide haben kurze Etappen und viele geschützte Buchten. Die Westküste Mallorcas ist offener und braucht stabiles Wetter.","South-east Mallorca with Cabrera or Ibiza with Formentera. Both have short legs and many sheltered bays. Mallorca’s west coast is more exposed and needs settled weather."]],
  [["Mallorca oder Ibiza: Wo segelt es sich schöner?","Mallorca or Ibiza: which is better for sailing?"],["Mallorca bietet mehr Abwechslung und reicht auch für zwei Wochen. Ibiza und Formentera punkten mit kurzen Strecken und sehr hellem Wasser, ideal für sieben Tage.","Mallorca offers more variety and easily fills two weeks. Ibiza and Formentera score with short distances and very clear water, ideal for seven days."]],
  [["Darf man vor Cabrera ankern?","Can you anchor off Cabrera?"],["Nein. Im Nationalpark ist freies Ankern verboten. Du brauchst eine Genehmigung und für die Nacht eine reservierte Boje. Dein Yacht-Urlaub-Skipper organisiert es für dich und deine Crew unkompliziert.","No. Free anchoring is banned in the national park. You need a permit and, for the night, a reserved buoy. Your Yacht-Holiday skipper takes care of both for you and your crew, so you have nothing to arrange."]],
  [["Wo darf man auf den Balearen nicht ankern?","Where is anchoring not allowed in the Balearics?"],["Auf Posidonia. Diese Seegraswiesen sind geschützt, deshalb ankerst du nur auf Sand oder nutzt eine Boje. Du erkennst sie als dunkle Flächen im hellen Wasser. Mit Skipper musst du dich darum nicht kümmern: Er sucht für euch den passenden Ankerplatz.","On Posidonia. These seagrass meadows are protected, so you anchor on sand only or use a buoy. They show up as dark patches in pale water. With a skipper on board you need not worry about it: finding the right spot to anchor is part of the job."]],
  [["Wie lange dauert die Überfahrt von Mallorca nach Menorca?","How long is the crossing from Mallorca to Menorca?"],["Von Port de Pollença nach Ciutadella sind es rund 35 Seemeilen, also etwa sechs bis sieben Stunden unter Segeln.","From Port de Pollença to Ciutadella it is about 35 nautical miles, roughly six to seven hours under sail."]],
]

/** Feste Texte der Seite */
export const BAL_T = {
  seoTitle: ['Segelurlaub Balearen: ab Mallorca & Ibiza | Yacht-Urlaub', 'Sailing Vacation Balearic Islands: 4 Routes | Yacht-Holiday'],
  seoDesc: ['Segelurlaub Balearen mit Skipper: vier Routen rund um Mallorca, Menorca, Cabrera, Ibiza und Formentera. Tagesetappen, Reisezeit und Angebot in 24 Stunden.', 'Balearic Islands sailing vacation with an English-speaking skipper: four routes around Mallorca, Menorca, Cabrera, Ibiza and Formentera. Quote in 24 hours.'],
  destPath: ['/destinationen', '/en/destinations'],
  privacyPath: ['/datenschutz', '/en/data-privacy'],
  crumbDest: ['Destinationen', 'Destinations'],
  crumbHere: ['Balearen', 'Balearic Islands'],
  badge: ['Saison April bis Oktober', 'Season April to October'],
  eyebrow: ['Mallorca · Menorca · Cabrera · Ibiza · Formentera', 'Mallorca · Menorca · Cabrera · Ibiza · Formentera'],
  heroAlt: ['Festung von Cabrera hoch über der Ankerbucht mit Segelyachten', 'Cabrera fortress high above the bay with sailing yachts'],
  h1: ['Segelurlaub Balearen: vier Routen ab Mallorca und Ibiza', 'Sailing vacation in the Balearic Islands: four routes from Mallorca and Ibiza'],
  lead: ['Türkise Calas, Klippen im Abendlicht und nach kurzem Flug schon am Nachmittag an Bord. Dein Segeltörn auf Katamaran oder Segelyacht, auf Wunsch mit Skipper.', 'Turquoise calas, cliffs in the evening light and harbours right below the old town. Your sailing holiday in Spain by catamaran or sailing yacht, with an English-speaking skipper (captain) if you like.'],
  ctaOffer: ['Angebot in 24 Std. →', 'Quote within 24 hours →'],
  ctaRoutes: ['Routen ansehen', 'See itineraries'],
  whyKick: ['Warum Balearen', 'Why the Balearics'],
  whyH2: ['Segeln auf den Balearen: vier Inseln, vier Charaktere', 'Sailing the Balearic Islands: four islands, four characters'],
  whyIntro: ['Mallorca hat die großen Kulissen, Menorca die stillen Buchten, Ibiza die Sonnenuntergänge und Formentera das hellste Wasser. Dazwischen liegt Cabrera, ein Nationalpark, in dem abends nur wenige Yachten bleiben dürfen. Mit der Yacht erreichst du auch Buchten, zu denen keine Straße führt.', 'Mallorca brings the big scenery, Menorca the quiet coves, Ibiza the sunsets and Formentera the clearest water. In between lies Cabrera, a national park where only a few yachts may stay overnight. By yacht you reach coves that no road leads to.'],
  answer: ['**Kurz gesagt:** Für einen Segelurlaub auf den Balearen startest du in **Palma de Mallorca** oder **Ibiza**. In einer Woche schaffst du bequem Mallorcas Südosten mit **Cabrera**, die **Westküste bis Port de Sóller** oder **Ibiza und Formentera**. Für die große Runde um **Mallorca und Menorca** nimmst du dir 14 Tage. Mit Skipper brauchst du keinen Segelschein.', '**In short:** A sailing vacation in the Balearic Islands starts in **Palma de Mallorca** or **Ibiza**. One week is right for south-east Mallorca with **Cabrera**, the **west coast up to Port de Sóller** or **Ibiza and Formentera**. Take 14 days for the big loop around **Mallorca and Menorca**. With a skipper you need no licence.'],
  sideH: ['Reisedaten Balearen', 'Balearic Islands at a glance'],
  sideBtn: ['Angebot anfragen →', 'Get a quote →'],
  basesKick: ['Die Routen im Vergleich', 'Routes compared'],
  basesH2: ['Welcher Segeltörn auf den Balearen passt zu dir?', 'Which Balearic sailing route suits you?'],
  basesIntro: ['Vier Vorschläge von Nord nach Süd. Die Tagesetappen findest du weiter unten auf der Karte.', 'Four suggestions from north to south. Find the daily legs on the map below.'],
  lAir: ['Flughafen', 'Airport'],
  lBest: ['Ideal für', 'Ideal for'],
  lHi: ['Highlights', 'Highlights'],
  lPrice: ['Preis', 'Price'],
  priceReq: ['Angebot auf Anfrage', 'Quote on request'],
  viewRoute: ['Route ansehen', 'View route'],
  lkReq: ['Anfragen →', 'Ask for a quote →'],
  routesKick: ['Routenvorschläge', 'Suggested routes'],
  routesH2: ['Segeltörn Balearen: vier Routen Tag für Tag', 'Balearic sailing itinerary: four routes day by day'],
  routesIntro: ['Wähle eine Route oder klicke auf einen Anker, die Karte zoomt in das Revier. Die Routen sind ein Rahmen, kein Fahrplan: Etappen und Buchten richten sich nach Wind und Wetter.', 'Pick a route or click an anchor and the map zooms in. Each itinerary is a framework, not a timetable: legs and bays depend on wind and weather.'],
  tabsLabel: ['Route wählen', 'Choose a route'],
  tabAll: ['Übersicht', 'Overview'],
  tabAllSub: ['Alle Routen', 'All routes'],
  nights: ['Nächte', 'nights'],
  zoomOut: ['Alle Inseln', 'All islands'],
  mapTitle: ['Revierkarte Balearen: Mallorca, Menorca, Cabrera, Ibiza und Formentera', 'Sailing map of the Balearic Islands: Mallorca, Menorca, Cabrera, Ibiza and Formentera'],
  mapOpen: ['Route anzeigen', 'show route'],
  lgBase: ['Ausgangshafen (anklicken zum Zoomen)', 'Start harbour (click to zoom)'],
  lgStop: ['Zwischenstopp', 'Stop'],
  lgRoute: ['Gewählte Route', 'Selected route'],
  lgExtra: ['Variante / Verlängerung', 'Option / extension'],
  lgAir: ['Flughafen', 'Airport'],
  mapCap: ['Schematische Revierkarte, nicht zur Navigation. Küstenlinie © OpenStreetMap-Mitwirkende.', 'Schematic chart, not for navigation. Coastline © OpenStreetMap contributors.'],
  ca: ['ca.', 'approx.'],
  sm: ['sm', 'NM'],
  day: ['Tag', 'Day'],
  days: ['Tage', 'Days'],
  ovReq: ['Individueller Törn auf Anfrage', 'Private trip on request'],
  loop: ['Rundtörn', 'Round trip'],
  outBack: ['Hin und zurück ab Palma', 'Out and back from Palma'],
  arr: ['Anreise', 'Arrival'],
  dep: ['Abreise', 'Departure'],
  checkout: ['Check-out am Vormittag.', 'Check-out in the morning.'],
  hiLabel: ['Highlight', 'Highlight'],
  routeNote: ['Beispielroute mit Richtwerten für die Strecken. Änderungen je nach Wind und Wetter entscheidet der Skipper vor Ort.', 'Sample route with approximate distances in nautical miles. The skipper adjusts it to wind and weather on the spot.'],
  askRoute: ['Diese Route anfragen', 'Request this route'],
  expKick: ['Erlebnisse an Bord und an Land', 'On board and ashore'],
  expH2: ['Was eine Segelwoche auf den Balearen besonders macht', 'What makes a week sailing the Balearics special'],
  expIntro: ['Morgens der erste Sprung ins Wasser, mittags eine stille Cala, abends Tapas am Hafen.', 'A first swim in the morning, a quiet cala at lunch, tapas by the harbour at night.'],
  galKick: ['Eindrücke', 'Gallery'],
  galH2: ['Bilder von den Balearen', 'Photos of the Balearic Islands'],
  galIntro: ['Fotos aus unseren Törns und vom Revier. Klicke auf ein Bild, um es groß zu sehen.', 'Photos from our trips and the area. Click a photo to enlarge it.'],
  galOpen: ['Bild vergrößern', 'Enlarge photo'],
  lbLabel: ['Bildergalerie', 'Photo gallery'],
  lbClose: ['Schließen', 'Close'],
  lbPrev: ['Vorheriges Bild', 'Previous photo'],
  lbNext: ['Nächstes Bild', 'Next photo'],
  climKick: ['Beste Reisezeit', 'When to go'],
  climH2: ['Wann ist die beste Zeit für einen Segelurlaub auf den Balearen?', 'When is the best time to sail the Balearic Islands?'],
  climIntro: ['Die Saison läuft von **April bis Oktober**. Am schönsten sind **Mai, Juni und September**: warm genug zum Baden, aber mit Platz in den Buchten. Im **Juli und August** ist es heiß und voll. Ab Herbst kann der Tramuntana kräftig aus Norden wehen.', 'The season runs from **April to October**. **May, June and September** are best: warm enough to swim, with room in the bays. **July and August** are hot and busy. From autumn the Tramuntana can blow hard from the north.'],
  climNote: ['Gerundete Richtwerte für Palma de Mallorca.', 'Rounded guide values for Palma de Mallorca.'],
  reqKick: ['Unverbindliche Anfrage', 'Free, no-obligation request'],
  reqH2: ['Dein Segelurlaub: Angebot in 24 Stunden', 'Your sailing vacation: a quote within 24 hours'],
  reqIntro: ['Sag uns, wann und mit wem du segeln möchtest. Wir schicken dir passende Yachten ab Mallorca oder Ibiza.', 'Tell us when and with whom you want to sail. We send you suitable yachts from Mallorca or Ibiza.'],
  step1: ['1 · Route', '1 · Route'],
  advise: ['Bitte beraten', 'Please advise'],
  hintAdvise: ['Wir empfehlen dir die Route, die zu deiner Crew und deinem Termin passt.', 'We recommend the route that suits your crew and dates.'],
  hintCustom: ['Diesen Törn stellen wir individuell für dich zusammen.', 'We put this trip together individually for you.'],
  sRoute: ['Route', 'Route'],
  fMsgPh: ['z. B. Kinder an Bord, Geburtstag, Lieblingsinsel …', 'e.g. kids on board, birthday, favourite island …'],
  waText: ['Hallo, ich interessiere mich für einen Segelurlaub auf den Balearen.', 'Hello, I am interested in a sailing vacation in the Balearic Islands.'],
  travKick: ['Anreise', 'Getting there'],
  travH2: ['Anreise zu deinem Segeltörn', 'Flights to your sailing vacation'],
  travIntro: ['Von Wien, München oder Zürich fliegst du in gut zwei Stunden auf die Balearen. Den Transfer zur Yacht organisieren wir gerne.', 'From the US you fly nonstop from Newark to Palma in season or connect in Madrid, Barcelona or London. From the UK there are direct summer flights to all three airports. We are happy to arrange the transfer to your yacht.'],
  faqH: ['Häufige Fragen zum Segelurlaub auf den Balearen', 'FAQ: sailing vacation in the Balearic Islands'],
  ctaKick: ['Persönliche Beratung', 'Talk to us'],
  ctaH2: ['Noch unsicher, ob Mallorca oder Ibiza?', 'Not sure between Mallorca and Ibiza?'],
  credits: ['Fotos: Yacht-Urlaub, Unsplash und Pixabay, außer dem unten genannten. Revierkarte schematisch, nicht zur Navigation. Kartendaten © OpenStreetMap-Mitwirkende (ODbL).', 'Photos: Yacht-Holiday, Unsplash and Pixabay, except the one listed below. Schematic chart, not for navigation. Map data © OpenStreetMap contributors (ODbL).'],
  creditsWm: ['Bildnachweis (Wikimedia Commons, Bild zugeschnitten und farblich angepasst):', 'Photo credit (Wikimedia Commons, image cropped and colour-adjusted):'],
  tdName: ['Segelurlaub Balearen', 'Sailing vacation in the Balearic Islands'],
  tdDesc: ['Segeltörns auf den Balearen mit Skipper: Mallorca, Menorca, Cabrera, Ibiza und Formentera.', 'Skippered sailing trips in the Balearic Islands: Mallorca, Menorca, Cabrera, Ibiza and Formentera.'],
  tripName: ['Segeltörn', 'Sailing trip'],

  // Formular, Flugsuche, Beratung: wie auf der Griechenland-Seite
  step2: ['2 · Yacht & Crew', '2 · Yacht & crew'],
  step3: ['3 · Termin & Gäste', '3 · Dates & guests'],
  step4: ['4 · Deine Daten', '4 · Your details'],
  fArr: ['Anreise ab', 'Start date'],
  fDur: ['Dauer', 'Duration'],
  fAd: ['Erwachsene', 'Adults'],
  fCh: ['Kinder', 'Children'],
  fName: ['Vor- und Nachname', 'Full name'],
  fMail: ['E-Mail', 'Email'],
  fTel: ['Telefon', 'Phone'],
  fMsg: ['Wünsche (optional)', 'Wishes (optional)'],
  sumH: ['Deine Anfrage', 'Your request'],
  sYacht: ['Yacht', 'Yacht'],
  sCrew: ['Crew', 'Crew'],
  sArr: ['Anreise', 'Start'],
  sGuests: ['Gäste', 'Guests'],
  sOpen: ['noch offen', 'open'],
  sAd: ['Erw.', 'adults'],
  sCh: ['Kinder', 'children'],
  li1: ['Kostenlos und unverbindlich', 'Free and without obligation'],
  li2: ['Persönliche Beratung durch unser Team', 'Personal advice from our team'],
  li3: ['Antwort innerhalb von 24 Stunden', 'Reply within 24 hours'],
  agbA: ['Ich akzeptiere die', 'I accept the'],
  agbLink: ['Datenschutzbestimmungen', 'privacy policy'],
  submit: ['Angebot anfordern', 'Request quote'],
  sending: ['Wird gesendet …', 'Sending …'],
  errFields: ['Bitte prüf die markierten Felder.', 'Please check the highlighted fields.'],
  errAgb: ['Bitte bestätige die Datenschutzbestimmungen.', 'Please accept the privacy policy.'],
  errSend: ['Das Senden hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib uns per WhatsApp.', 'Sorry, that did not go through. Please try again or message us on WhatsApp.'],
  doneH: ['Danke, {N}! Deine Anfrage ist bei uns angekommen.', 'Thank you, {N}! We have received your request.'],
  doneP: ['Wir melden uns innerhalb von 24 Stunden mit passenden Yachten und Endpreisen. Eine Bestätigung ist an deine E-Mail-Adresse unterwegs.', 'We will get back to you within 24 hours with suitable yachts and final prices. A confirmation is on its way to your email address.'],
  doneNew: ['Weitere Anfrage', 'New request'],
  airAll: ['Wähle oben eine Route, dann markieren wir den passenden Flughafen.', 'Pick a route above and we highlight the right airport.'],
  airFor: ['Für die Route **{R}** fliegst du nach {A}.', 'For the route **{R}** fly to {A}.'],
  airOr: ['oder', 'or'],
  changeRoute: ['Route ändern', 'Change route'],
  airFit: ['Passt zu deiner Route', 'Fits your route'],
  skyH: ['Flug suchen', 'Search flights'],
  skyFrom: ['Von', 'From'],
  skyOther: ['Dein Flughafen', 'Your airport'],
  skyOtherOpt: ['Anderer …', 'Other …'],
  skyOtherPh: ['Stadt / Code', 'City / code'],
  skyTo: ['Nach', 'To'],
  skyOut: ['Hinflug', 'Outbound'],
  skyBack: ['Rückflug', 'Return'],
  skyGo: ['Auf Skyscanner suchen', 'Search on Skyscanner'],
  skyHint: ['Bitte wähle deinen Flughafen aus der Liste oder gib den dreistelligen Code ein, z. B. HAM für Hamburg.', 'Please pick your airport from the list or enter its three-letter code, e.g. DEN for Denver.'],
  skyAd: ['Werbelink: Buchst du darüber, erhalten wir eine Provision, dein Preis bleibt gleich.', 'Affiliate link: we earn a commission if you book, at no extra cost to you.'],
  ctaP: ['Schreib uns oder ruf an. Wir sagen dir ehrlich, welche Route zu deiner Crew passt.', 'Write or call. We will tell you honestly which route suits your crew.'],
  ctaPhone: ['Telefon +43 1 997 15 82 · Mo–Fr 10–19 Uhr, Sa 13–17 Uhr', 'Phone +43 1 997 15 82 · Mon–Fri 10–19, Sat 13–17 CET'],
} satisfies Record<string, P2>

export const BAL_WHY: [P2, P2][] = [
  [['Buchten statt Bettenburgen', 'Coves, not crowds'], ['Du ankerst vor Stränden, die an Land einen langen Fußmarsch bedeuten.', 'You anchor off beaches that take a long walk to reach on land.']],
  [['Lange Saison', 'A long season'], ['Von April bis Oktober unterwegs, im September ist das Meer noch richtig warm.', 'Sail from April to October, with the sea still warm in September.']],
  [['Schnell an Bord', 'Quickly on board'], ['Palma und Ibiza sind gut angebunden, die Häfen liegen nahe am Flughafen.', 'Palma and Ibiza have good flight links and harbours close to the airport.']],
]

export const BAL_SIDE: [P2, P2][] = [
  [['Ausgangshäfen', 'Start harbours'], ['Palma de Mallorca, Ibiza-Stadt', 'Palma de Mallorca, Ibiza Town']],
  [['Wechseltag', 'Changeover'], ['meist Samstag', 'usually Saturday']],
  [['Dauer', 'Duration'], ['7 oder 14 Tage', '7 or 14 days']],
  [['Saison', 'Season'], ['April bis Oktober', 'April to October']],
  [['Wasser', 'Sea'], ['22 bis 26 °C im Sommer', '72 to 79 °F (22 to 26 °C) in summer']],
  [['Yachten', 'Yachts'], ['Segelyacht, Katamaran, Motoryacht', 'Sailing yacht, catamaran, motor yacht']],
  [['Flughäfen', 'Airports'], ['PMI, IBZ, MAH', 'PMI, IBZ, MAH']],
  [['Sprache', 'Language'], ['Spanisch, Katalanisch', 'Spanish, Catalan']],
  [['Währung', 'Currency'], ['Euro', 'Euro']],
]

/** Erlebnis-Kacheln: [Bild, Alt-Text, Ueberschrift, Text] */
export const BAL_TILES: [string, P2, P2, P2][] = [
  ['sa-foradada-yachten', ['Yachten vor Anker unter der Steilküste von Sa Foradada', 'Yachts at anchor below the cliffs of Sa Foradada'], ['Felsen, Höhlen, Steilküste', 'Rocks, caves, cliffs'], ['An Mallorcas Westküste fährst du stundenlang an Wänden entlang, die kein Auto erreicht.', 'Along Mallorca’s west coast you pass cliffs no car can reach.']],
  ['cabrera-ankerfeld', ['Yachten an den Bojen in der Bucht von Cabrera', 'Yachts on the mooring buoys in the bay of Cabrera'], ['Nächte im Nationalpark', 'Nights in the national park'], ['Auf Cabrera gibt es kein Hotel und kaum Licht. Nur dein Boot, die Bucht und die Sterne.', 'Cabrera has no hotels and hardly any light. Just your boat, the bay and the stars.']],
  ['ciutadella-hafen', ['Hafen von Ciutadella unter der Stadtmauer im Abendlicht', 'Ciutadella harbour below the town walls in the evening light'], ['Häfen mitten in der Stadt', 'Harbours in the heart of town'], ['In Ciutadella und Maó legst du unter der Altstadt an und gehst zu Fuß zum Abendessen.', 'In Ciutadella and Maó you moor below the old town and walk to dinner.']],
]

export const BAL_CLIM_HEAD: P2[] = [['Monat', 'Month'], ['Luft (Tag)', 'Air (day)'], ['Wasser', 'Sea'], ['So fühlt es sich an', 'What to expect']]

export const BAL_OPTS: { type: P2[]; crew: P2[]; dur: P2[] } = {
  type: [['Segelyacht', 'Sailing yacht'], ['Katamaran', 'Catamaran'], ['Motoryacht', 'Motor yacht'], ['Offen', 'Not sure']],
  crew: [['Mit Skipper', 'With skipper'], ['Skipper + Hostess', 'Skipper + hostess'], ['Ohne Skipper (mit Schein)', 'Bareboat (with licence)']],
  dur: [['7 Tage', '7 days'], ['14 Tage', '14 days'], ['Flexibel', 'Flexible']],
}

export const BAL_ATTRACTIONS: P2[] = [['Nationalpark Cabrera', 'Cabrera National Park'], ['Serra de Tramuntana', 'Serra de Tramuntana'], ['Dalt Vila (Ibiza)', 'Dalt Vila (Ibiza)'], ['Es Vedrà', 'Es Vedrà'], ['Ciutadella de Menorca', 'Ciutadella de Menorca']]

/** Bildnachweis (Lizenzpflicht): [Motiv, Urheber und Lizenz, Seite bei Wikimedia Commons, Lizenz-Link] */
export const BAL_CREDITS: [string, string, string, string][] = [
  ['Cala Macarella', 'Marcelsala007, CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Cala_Macarella_2.jpg', 'https://creativecommons.org/licenses/by-sa/3.0/'],
]
