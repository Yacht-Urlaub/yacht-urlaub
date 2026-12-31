/**
 * Texte der Seite /destinationen/griechenland (DE) und /en/destinations/greece (EN), jeweils als Paar [Deutsch, Englisch].
 * Quelle: Artefakt "Segelurlaub Griechenland" (Stand 29.12.2026); Anreise auf EN fuer Gaeste aus den USA und UK umgeschrieben.
 * Platzhalter: {P} = ab-Preis Package (EN in US-Dollar), {E} = derselbe Preis in Euro, {PH} = ab-Preis Porto Heli pro Person,
 * {PHW} = Porto Heli pro Woche, {RATE} = Dollar-Kurs. Preise: griechenlandPrices.ts, portoHeli.ts, exchangeRate.ts.
 */
import type { GrRouteKey } from './griechenland-karte'

export type P2 = [string, string]
export type GrBase = { route: GrRouteKey; wide?: boolean; name: P2; tag: P2; img: string; alt: P2; air: P2; best: P2; hi: P2; price: 'pkg' | 'req' | 'own'; text: P2 }
/** [Seemeilen (0 = Anreise), Ort, Text, Highlight, Stopp-ID in der Karte] */
export type GrDay = [number, P2, P2, 0 | 1, string]
export type GrRoute = {
  tab: P2; title: P2; intro: P2; sm: number; air: string[]; extra: string[]; offer: 'pkg' | 'req' | 'own'
  img: string; alt: P2; img2?: [string, P2]; days: GrDay[]; tip: [P2, P2, P2]
}

export const GR_BASES: GrBase[] = [
  {
    route: "korfu", wide: true, price: "pkg", img: "ionisches-meer-steilwand-segelyacht",
    name: ["Ionisches Meer","Ionian Sea"],
    tag: ["Drei Routen · grün und sanft","Three routes · green and gentle"],
    alt: ["Segelyacht auf türkisblauem Wasser vor einer weißen Steilwand im Ionischen Meer","Sailing yacht on turquoise water below a white cliff in the Ionian Sea"],
    air: ["Korfu (CFU), Preveza (PVK), Kefalonia (EFL), Zakynthos (ZTH)","Corfu (CFU), Preveza (PVK), Kefalonia (EFL), Zakynthos (ZTH)"],
    best: ["Einsteiger, Familien, Genießer","First-timers, families, slow sailors"],
    hi: ["Paxos, Antipaxos, Parga, Ithaka, Fiskardo, Navagio","Paxos, Antipaxos, Parga, Ithaca, Fiskardo, Navagio"],
    text: ["Grüne Inseln, geschützte Gewässer und venezianische Hafenstädte. Du wählst zwischen drei Routen: rund um Korfu und Paxos, von Lefkas nach Kefalonia oder von Kefalonias Süden rund um Zakynthos.","Green islands, sheltered water and Venetian harbour towns. Pick one of three routes: around Corfu and Paxos, from Lefkada to Kefalonia, or from southern Kefalonia around Zakynthos."],
  },
  {
    route: "sporaden", price: "req", img: "skopelos-kapellenfelsen-luftbild",
    name: ["Sporaden","Sporades"],
    tag: ["Die Mamma-Mia-Inseln","The Mamma Mia islands"],
    alt: ["Felsenkapelle Agios Ioannis auf Skopelos von oben","Agios Ioannis chapel rock on Skopelos from above"],
    air: ["Skiathos (JSI) oder Volos (VOL)","Skiathos (JSI) or Volos (VOL)"],
    best: ["Paare, Familien, Filmfans","Couples, families, film fans"],
    hi: ["Skiathos, Skopelos, Alonnisos, Kyra Panagia","Skiathos, Skopelos, Alonissos, Kyra Panagia"],
    text: ["Pinienwälder bis ans Wasser, der Meeresnationalpark vor Alonnisos und die Drehorte von „Mamma Mia!“ auf Skopelos.","Pine woods down to the water, the marine park off Alonissos and the “Mamma Mia!” film locations on Skopelos."],
  },
  {
    route: "saronisch", price: "pkg", img: "hydra-hafen-luftbild",
    name: ["Athen & Saronischer Golf","Athens & Saronic Gulf"],
    tag: ["Ideal für Einsteiger","Great for beginners"],
    alt: ["Der Hafen von Hydra aus der Luft","Hydra harbour from the air"],
    air: ["Athen (ATH)","Athens (ATH)"],
    best: ["Einsteiger, Kulturfans, kurze Anreise","Beginners, culture lovers, easy flights"],
    hi: ["Ägina, Poros, Hydra, Dokos, Spetses, Ermioni","Aegina, Poros, Hydra, Dokos, Spetses, Ermioni"],
    text: ["Kurze Etappen gleich vor Athen: das autofreie Hydra, Pistazien auf Ägina und viel Antike.","Short hops right off Athens: car-free Hydra, pistachios on Aegina and plenty of ancient history."],
  },
  {
    route: "portoheli", price: "own", img: "nafplio-bourtzi",
    name: ["Porto Heli & Peloponnes","Porto Heli & Peloponnese"],
    tag: ["Neu · Venezianische Städte","New · Venetian towns"],
    alt: ["Nafplio mit der Wasserburg Bourtzi","Nafplio with the Bourtzi sea fort"],
    air: ["Athen (ATH), Transfer ca. 2,5 Std.","Athens (ATH), about 2.5 h transfer"],
    best: ["Entdecker, Paare, Gruppen","Explorers, couples, groups"],
    hi: ["Nafplio, Leonidio, Gerakas, Monemvasia, Spetses","Nafplio, Leonidio, Gerakas, Monemvasia, Spetses"],
    text: ["Abseits der üblichen Wege: die Ostküste des Peloponnes mit Nafplio und der Felsenstadt Monemvasia. Mit dem Katamaran und Skipper, Freitag bis Freitag.","Off the usual track: the east coast of the Peloponnese with Nafplio and the rock town of Monemvasia. By catamaran with skipper, Friday to Friday."],
  },
  {
    route: "kalamata", price: "req", img: "voidokilia-bucht",
    name: ["Kalamata & Messenien","Kalamata & Messinia"],
    tag: ["Ankern abseits vom Trubel","At anchor, away from the crowds"],
    alt: ["Die runde Sandbucht Voidokilia bei Pylos von oben","The round sandy bay of Voidokilia near Pylos from above"],
    air: ["Kalamata (KLX), ca. 15 Min. in die Stadt","Kalamata (KLX), about 15 min to town"],
    best: ["Naturliebhaber, Ruhesuchende, Entdecker","Nature lovers, peace seekers, explorers"],
    hi: ["Koroni, Sapientza, Methoni, Pylos, Voidokilia, Kardamyli","Koroni, Sapientza, Methoni, Pylos, Voidokilia, Kardamyli"],
    text: ["Der Südwesten des Peloponnes: venezianische Burgen direkt am Meer, unbewohnte Inseln und goldene Sandbuchten. Du liegst fast jede Nacht vor Anker, auf einer Yacht, die für ein paar Tage ohne Hafen ausgestattet ist.","The south-west of the Peloponnese: Venetian castles right by the sea, uninhabited islands and golden sandy bays. You spend almost every night at anchor, on a yacht equipped for a few days without a marina."],
  },
  {
    route: "kykladen", price: "pkg", img: "poliegos-ankerbucht-luftbild",
    name: ["Kykladen","Cyclades"],
    tag: ["Weiß, blau, windig","White, blue, breezy"],
    alt: ["Türkise Sandbucht auf Poliegos in den Kykladen","Turquoise sandy bay on Poliegos in the Cyclades"],
    air: ["Athen (ATH)","Athens (ATH)"],
    best: ["Segelfans und Fortgeschrittene","Keen and experienced sailors"],
    hi: ["Kea, Kythnos, Syros, Sifnos, Serifos","Kea, Kythnos, Syros, Sifnos, Serifos"],
    text: ["Der Klassiker mit Wind: weiße Dörfer auf Felsen, Sandbuchten und als Option Mykonos, Paros, Naxos oder Milos.","The classic with wind: white villages on the rocks, sandy bays and, as an option, Mykonos, Paros, Naxos or Milos."],
  },
  {
    route: "dodekanes", price: "pkg", img: "symi-hafen",
    name: ["Dodekanes","Dodecanese"],
    tag: ["Ritterburgen und Fischerorte","Castles and fishing villages"],
    alt: ["Bunte Häuser im Hafen von Symi","Colourful houses at the harbour of Symi"],
    air: ["Kos (KGS) oder Rhodos (RHO)","Kos (KGS) or Rhodes (RHO)"],
    best: ["Entdecker und Geschichtsfans","Explorers and history lovers"],
    hi: ["Kalymnos, Leros, Lipsi, Patmos, Symi","Kalymnos, Leros, Lipsi, Patmos, Symi"],
    text: ["Im Südosten: die Schwammtaucherinsel Kalymnos, das Kloster von Patmos und bunte Häuser auf Symi.","In the south-east: sponge-diving Kalymnos, the monastery of Patmos and the colourful houses of Symi."],
  },
]

export const GR_ROUTES: Record<GrRouteKey, GrRoute> = {
  korfu: {
    sm: 100, air: ["cfu"], extra: [], offer: 'pkg',
    img: "korfu-alte-festung", alt: ["Alte Festung von Korfu-Stadt vom Wasser aus","Old Fortress of Corfu Town seen from the water"],
    img2: ["parga-hafen",["Parga mit Kapelle und bunten Häusern","Parga with its chapel and colourful houses"]],
    tab: ["Korfu & Paxos","Corfu & Paxos"],
    title: ["Korfu – Paxos – Antipaxos – Parga – Syvota – Korfu","Corfu – Paxos – Antipaxos – Parga – Syvota – Corfu"],
    intro: ["Ab Korfu nach Paxos und Antipaxos mit ihrem karibisch türkisen Wasser, hinüber aufs Festland nach Parga und durch die Buchten von Syvota zurück.","From Corfu to Paxos and Antipaxos with their Caribbean-blue water, across to Parga on the mainland and back through the coves of Syvota."],
    days: [
      [0,["Korfu (Gouvia)","Corfu (Gouvia)"],["Check-in in der Marina. Wer früh da ist, bummelt durch die Altstadt von Korfu.","Check in at the marina. Arrive early for a stroll through Corfu Old Town."],0,"korfu"],
      [32,["Lakka (Paxos)","Lakka (Paxos)"],["Die Südküste Korfus entlang in die runde Bucht von Lakka an der Nordspitze von Paxos.","Down the coast of Corfu into the round bay of Lakka at the north tip of Paxos."],0,"lakka"],
      [8,["Gaios & Antipaxos","Gaios & Antipaxos"],["Baden vor Antipaxos, abends nach Gaios, dem charmanten Hauptort von Paxos.","Swim off Antipaxos, then spend the evening in Gaios, the pretty main village of Paxos."],1,"antipaxos"],
      [10,["Parga","Parga"],["Bunte Häuser am Hang und eine venezianische Festung über der Bucht.","Coloured houses on the hillside and a Venetian fortress above the bay."],1,"parga"],
      [9,["Syvota","Syvota"],["Zwischen kleinen Inselchen mit Badestopps in die ruhigen Buchten von Syvota.","Swim stops among tiny islets on the way to the calm coves of Syvota."],0,"syvota"],
      [3,["Plataria","Plataria"],["Eine kurze Etappe in die geschützte Bucht von Plataria.","A short hop into the sheltered bay of Plataria."],0,"plataria"],
      [21,["Zurück nach Korfu","Back to Corfu"],["Letzter Badestopp und zurück in die Marina.","A last swim and back to the marina."],0,"korfu"],
    ],
    tip: [["Variante","Option"],["Start oder Stopp in Gaios","More time in Gaios"],["Mit 10 oder 14 Tagen verbindest du diese Route mit Lefkas und Kefalonia.","With 10 or 14 days you can link this route with Lefkada and Kefalonia."]],
  },
  lefkas: {
    sm: 105, air: ["pvk"], extra: [], offer: 'pkg',
    img: "ithaka-gidaki-bucht-katamaran", alt: ["Katamaran vor Anker in der smaragdgrünen Gidaki-Bucht auf Ithaka","Catamaran at anchor in the emerald waters of Gidaki Bay, Ithaca"],
    img2: ["fiskardo-hafen-abend",["Katamarane am Abend im Hafen von Fiskardo auf Kefalonia","Catamarans in Fiskardo harbour, Kefalonia, in the evening"]],
    tab: ["Lefkas & Kefalonia","Lefkada & Kefalonia"],
    title: ["Lefkas – Fiskardo – Sami – Ithaka – Meganisi – Lefkas","Lefkada – Fiskardo – Sami – Ithaca – Meganisi – Lefkada"],
    intro: ["Die Inselwelt südlich von Lefkas: kurze Etappen, verlässlicher Nachmittagswind und Häfen wie aus dem Bilderbuch.","The islands south of Lefkada: short legs, a reliable afternoon breeze and picture-book harbours."],
    days: [
      [0,["Lefkas","Lefkada"],["Check-in in Lefkas-Stadt, abends Bummel rund um den Spyridon-Platz.","Check in at Lefkada town and wander around Spyridon Square."],0,"lefkas"],
      [15,["Sivota (Lefkas)","Sivota (Lefkada)"],["Durch den Kanal nach Süden in die fjordartige Bucht von Sivota.","South through the canal into the fjord-like bay of Sivota."],0,"sivota"],
      [13,["Fiskardo (Kefalonia)","Fiskardo (Kefalonia)"],["Pastellfarbene Häuser und Zypressen: eines der schönsten Dörfer im Ionischen Meer.","Pastel houses and cypresses: one of the prettiest villages in the Ionian."],1,"fiskardo"],
      [14,["Sami & Agia Effimia","Sami & Agia Effimia"],["Ausflug zur Melissani-Höhle mit ihrem leuchtend blauen See.","Visit the Melissani cave with its glowing blue lake."],1,"sami"],
      [10,["Vathy (Ithaka)","Vathy (Ithaca)"],["Die Heimat des Odysseus, einer der tiefsten Naturhäfen der Region.","Home of Odysseus and one of the deepest natural harbours around."],0,"vathy"],
      [7,["Kioni","Kioni"],["Kleiner Hafen mit Windmühlen und Tavernen direkt am Wasser.","A tiny harbour with old windmills and tavernas on the water."],0,"kioni"],
      [20,["Meganisi & Lefkas","Meganisi & Lefkada"],["Badestopp auf Meganisi, dann zurück nach Lefkas.","A swim at Meganisi, then back to Lefkada."],0,"meganisi"],
    ],
    tip: [["Anreise","Arrival"],["Flug nach Preveza","Fly to Preveza"],["Der Flughafen Preveza/Aktion liegt nur rund 20 km von Lefkas-Stadt entfernt.","Preveza/Aktion airport is only about 12 miles (20 km) from Lefkada town."]],
  },
  zakynthos: {
    sm: 110, air: ["efl","zth"], extra: [], offer: 'req',
    img: "zakynthos-shipwreck-bay-navagio-s", alt: ["Shipwreck Bay (Navagio) auf Zakynthos, vom Katamaran aus","Shipwreck Bay (Navagio) on Zakynthos seen from the catamaran"],
    tab: ["Kefalonia & Zakynthos","Kefalonia & Zakynthos"],
    title: ["Kefalonia Süd – Agios Nikolaos – Navagio – Keri – Zakynthos – Poros","South Kefalonia – Agios Nikolaos – Navagio – Keri – Zakynthos – Poros"],
    intro: ["Vom Hafen südlich des Flughafens Kefalonia einmal rund um Zakynthos: Blaue Grotten, Steilküste, das berühmte Schiffswrack und die Buchten der Meeresschildkröten.","From the harbour just south of Kefalonia airport all around Zakynthos: blue caves, towering cliffs, the famous shipwreck and the sea turtle bays."],
    days: [
      [0,["Kefalonia Süd","South Kefalonia"],["Check-in wenige Minuten vom Flughafen, erstes Bad vor dem Abendessen.","Check in minutes from the airport, first swim before dinner."],0,"kefsued"],
      [14,["Agios Nikolaos","Agios Nikolaos"],["Hinüber nach Zakynthos, Badestopp bei den Blauen Grotten.","Across to Zakynthos with a swim stop at the Blue Caves."],1,"agnik"],
      [10,["Shipwreck Bay & Porto Vromi","Shipwreck Bay & Porto Vromi"],["Das Wrack siehst du vom Boot aus. Strand und Bucht waren aus Sicherheitsgründen zuletzt gesperrt, die aktuellen Regeln kennt dein Skipper.","See the wreck from the boat. The beach and bay have been closed for safety reasons; your skipper knows the current rules."],1,"navagio"],
      [22,["Keri & Marathonisi","Keri & Marathonisi"],["Die Heimat der Meeresschildkröte Caretta caretta. Wir halten Abstand und schauen leise zu.","Home of the loggerhead turtle. We keep our distance and watch quietly."],1,"keri"],
      [9,["Zakynthos-Stadt","Zakynthos Town"],["Venezianisches Flair, Promenade und Tavernen.","Venetian flair, a long promenade and tavernas."],0,"zakstadt"],
      [24,["Poros (Kefalonia)","Poros (Kefalonia)"],["Zurück nach Kefalonia in den grünen Osten.","Back to the green east of Kefalonia."],0,"poroskef"],
      [22,["Zurück nach Kefalonia Süd","Back to South Kefalonia"],["Entlang der Südküste zurück zum Ausgangshafen.","Along the south coast back to the start."],0,"kefsued"],
    ],
    tip: [["Gut zu wissen","Good to know"],["Eigener Törn statt Package","A private trip, not a package"],["Diese Route stellen wir individuell für deine Crew zusammen. Frag einfach an.","We tailor this route to your crew. Just ask."]],
  },
  sporaden: {
    sm: 85, air: ["jsi","vol"], extra: ["skantzoura","volos"], offer: 'req',
    img: "skopelos-nacht-s", alt: ["Hafen von Skopelos bei Nacht","Skopelos harbour at night"],
    tab: ["Sporaden · Mamma Mia","Sporades · Mamma Mia"],
    title: ["Skiathos – Skopelos – Alonnisos – Kyra Panagia – Agios Ioannis – Skiathos","Skiathos – Skopelos – Alonissos – Kyra Panagia – Agios Ioannis – Skiathos"],
    intro: ["Auf den Spuren von „Mamma Mia!“: grüne Buchten, der Meeresnationalpark vor Alonnisos und die Kapelle auf dem Felsen. Mit mehr Zeit geht es über Skantzoura oder bis Volos (gestrichelt).","In the footsteps of “Mamma Mia!”: green bays, the marine park off Alonissos and the chapel on the rock. With more time, add Skantzoura or sail on to Volos (dashed)."],
    days: [
      [0,["Skiathos","Skiathos"],["Check-in, abends am Kai von Skiathos-Stadt.","Check in and spend the evening on the Skiathos quay."],0,"skiathos"],
      [8,["Loutraki (Skopelos)","Loutraki (Skopelos)"],["Kurze Etappe an die Westküste von Skopelos, darüber liegt das Dorf Glossa.","A short sail to the west coast of Skopelos, below the village of Glossa."],0,"loutraki"],
      [12,["Skopelos Südküste","Skopelos south coast"],["Badebuchten mit Pinien bis ans Wasser.","Swimming coves with pines right down to the sea."],0,"agnondas"],
      [10,["Alonnisos (Patitiri)","Alonissos (Patitiri)"],["Fischtaverne im Hafen und Spaziergang in das alte Dorf oben am Hügel.","A fish taverna in the harbour and a walk up to the old hill village."],1,"alonnisos"],
      [15,["Kyra Panagia","Kyra Panagia"],["Unbewohnte Insel im Meeresnationalpark, ideal zum Schnorcheln.","An uninhabited island in the marine park, ideal for snorkelling."],1,"kyra"],
      [22,["Skopelos-Stadt","Skopelos Town"],["Weiße Häuser mit blauen Türen und Gassen voller Bougainvillea.","White houses, blue doors and lanes full of bougainvillea."],0,"skopelos"],
      [14,["Agios Ioannis & Skiathos","Agios Ioannis & Skiathos"],["Ankern vor der Mamma-Mia-Kapelle, die Stufen hinauf, dann zurück nach Skiathos.","Anchor below the Mamma Mia chapel, climb the steps, then sail back to Skiathos."],1,"ioannis"],
    ],
    tip: [["Verlängerung","Extension"],["Bis Volos im Pagasitischen Golf","On to Volos in the Pagasetic Gulf"],["Über Koukounaries, Platanias, Trikeri und Achillio (gestrichelt). Volos eignet sich auch als Ausgangshafen.","Via Koukounaries, Platanias, Trikeri and Achilleio (dashed). Volos also works as a start harbour."]],
  },
  saronisch: {
    sm: 120, air: ["ath"], extra: [], offer: 'pkg',
    img: "poros-stadt-s", alt: ["Poros mit Booten am Kai","Poros with boats on the quay"],
    tab: ["Athen · Saronisch","Athens · Saronic"],
    title: ["Athen – Ägina – Poros – Hydra – Dokos – Spetses – Athen","Athens – Aegina – Poros – Hydra – Dokos – Spetses – Athens"],
    intro: ["Der sanfte Einstieg gleich vor Athen: durch den Saronischen Golf zwischen Kap Sounion und Poros und weiter ins autofreie Hydra, vorbei an antiken Tempeln.","The easy start right off Athens: across the Saronic Gulf between Cape Sounion and Poros and on to car-free Hydra, past ancient temples."],
    days: [
      [0,["Athen (Alimos)","Athens (Alimos)"],["Check-in. Vorher lohnt sich die Akropolis mit der Plaka.","Check in. Visit the Acropolis and Plaka before you board."],0,"athen"],
      [17,["Ägina","Aegina"],["Pistazien am Hafen und der Aphaia-Tempel oberhalb der Küste.","Pistachios in the harbour and the Aphaia temple above the coast."],1,"aegina"],
      [15,["Poros","Poros"],["Durch die schmale Meerenge zum Städtchen mit Uhrturm.","Through the narrow strait to the little town with its clock tower."],0,"poros"],
      [12,["Hydra","Hydra"],["Keine Autos, nur Esel: eine der schönsten Hafenstädte Griechenlands.","No cars, just donkeys: one of the loveliest harbour towns in Greece."],1,"hydra"],
      [17,["Dokos & Spetses","Dokos & Spetses"],["Badestopp vor dem stillen Dokos, abends nach Spetses.","Swim off quiet Dokos, then on to Spetses."],0,"spetses"],
      [8,["Ermioni","Ermioni"],["Ein Fischerort auf der Halbinsel Peloponnes.","A fishing town on the Peloponnese."],0,"ermioni"],
      [28,["Perdika & Athen","Perdika & Athens"],["Mittagsstopp in Perdika auf Ägina und zurück nach Athen.","Lunch in Perdika on Aegina and back to Athens."],0,"perdika"],
    ],
    tip: [["Auch spannend","Also worth a look"],["Ab Porto Heli an die Ostküste","From Porto Heli along the east coast"],["Unsere neue Route führt nach Nafplio, Leonidio und Monemvasia. Du findest sie oben im Reiter „Porto Heli“.","Our new route leads to Nafplio, Leonidio and Monemvasia. You find it in the “Porto Heli” tab above."]],
  },
  portoheli: {
    sm: 125, air: ["ath"], extra: ["kythira"], offer: 'own',
    img: "monemvasia-felsen", alt: ["Die Felseninsel Monemvasia an der Ostküste des Peloponnes","The rock of Monemvasia on the east coast of the Peloponnese"],
    tab: ["Porto Heli · Peloponnes","Porto Heli · Peloponnese"],
    title: ["Porto Heli – Nafplio – Monemvasia – Porto Heli","Porto Heli – Nafplio – Monemvasia – Porto Heli"],
    intro: ["Unsere neue Route an der Ostküste des Peloponnes: venezianische Städte, kleine Fischerhäfen und der Felsen von Monemvasia. Mit dem Katamaran, Skipper inklusive.","Our new route along the east coast of the Peloponnese: Venetian towns, small fishing harbours and the rock of Monemvasia. By catamaran, skipper included."],
    days: [
      [0,["Porto Heli","Porto Heli"],["Check-in ab 17 Uhr in der geschützten Bucht von Porto Heli.","Check in from 5 pm in the sheltered bay of Porto Heli."],0,"portoheli"],
      [24,["Nafplio","Nafplio"],["Die Wasserburg Bourtzi, die Altstadt und 999 Stufen hinauf zur Festung Palamidi.","The Bourtzi sea fort, the old town and 999 steps up to the Palamidi fortress."],1,"nafplio"],
      [25,["Leonidio (Plaka)","Leonidio (Plaka)"],["Kleiner Hafen unter roten Felswänden, Tavernen direkt am Wasser.","A small harbour under red cliffs, with tavernas on the water."],0,"leonidio"],
      [11,["Kyparissi","Kyparissi"],["Ein stilles Dorf in einer weiten Bucht mit klarem Wasser.","A quiet village in a wide bay with clear water."],0,"kyparissi"],
      [20,["Gerakas & Monemvasia","Gerakas & Monemvasia"],["Durch die fjordartige Einfahrt von Gerakas und weiter in die mittelalterliche Felsenstadt Monemvasia.","Through the fjord-like entrance of Gerakas and on to the medieval rock town of Monemvasia."],1,"monemvasia"],
      [20,["Kyparissi","Kyparissi"],["Zurück nach Norden mit ausgedehntem Badestopp.","Heading north again with a long swim stop."],0,"kyparissi"],
      [25,["Spetses & Porto Heli","Spetses & Porto Heli"],["Ein Bummel auf der Pferdekutschen-Insel Spetses, abends zurück nach Porto Heli.","A stroll on Spetses, the island of horse-drawn carriages, then back to Porto Heli for the evening."],0,"spetses"],
    ],
    tip: [["Mehr Zeit?","More time?"],["Elafonisos und Kythira","Elafonisos and Kythira"],["Mit 10 bis 14 Nächten geht es weiter zum Simos-Strand auf Elafonisos und nach Kythira (gestrichelt).","With 10 to 14 nights you sail on to Simos beach on Elafonisos and to Kythira (dashed)."]],
  },
  kalamata: {
    sm: 120, air: ["klx"], extra: ["mani"], offer: 'req',
    img: "methoni-seetor", alt: ["Das Seetor der venezianischen Festung Methoni","The sea gate of the Venetian fortress of Methoni"],
    img2: ["paliokastro-blick-voidokilia",["Blick aus der Burgruine Paliokastro auf die Voidokilia-Bucht","View of Voidokilia Bay from the ruins of Paliokastro castle"]],
    tab: ["Kalamata · Messenien","Kalamata · Messinia"],
    title: ["Kalamata – Koroni – Sapientza – Methoni – Pylos – Kardamyli – Kalamata","Kalamata – Koroni – Sapientza – Methoni – Pylos – Kardamyli – Kalamata"],
    intro: ["Eine Woche mit Burgen, Sandbuchten und stillen Ankerplätzen im Südwesten des Peloponnes. Häfen mit Strom und Wasser gibt es unterwegs kaum. Darum gehört zu dieser Route eine voll ausgestattete Yacht, und du schläfst fast immer in einer Bucht.","A week of castles, sandy bays and quiet anchorages in the south-west of the Peloponnese. Harbours with power and water are rare along the way. That is why this route calls for a fully equipped yacht, and why you nearly always sleep in a bay."],
    days: [
      [0,["Kalamata","Kalamata"],["Check-in in der Marina. Hier kaufst du für die Woche ein, zum Beispiel in der Markthalle mit Oliven, Käse und Obst aus Messenien.","Check in at the marina. Stock up for the week here, for example at the market hall with olives, cheese and fruit from Messinia."],0,"kalamata"],
      [15,["Koroni","Koroni"],["Ankern unter der venezianischen Burg, abends mit dem Beiboot zu den Tavernen am Kai.","Anchor below the Venetian castle and take the dinghy to the quayside tavernas in the evening."],1,"koroni"],
      [21,["Finikounda & Sapientza","Finikounda & Sapientza"],["Badestopp an den Stränden von Finikounda. Die Nacht verbringst du in der Bucht Porto Longo auf der unbewohnten Insel Sapientza, wo wilde Kri-Kri-Ziegen leben.","A swim stop at the beaches of Finikounda. The night is spent in Porto Longo bay on the uninhabited island of Sapientza, home to wild kri-kri goats."],0,"sapientza"],
      [14,["Methoni & Pylos","Methoni & Pylos"],["Vormittags zur Festung Methoni mit ihrem Turm im Meer, dann in die geschützte Bucht von Navarino. In Pylos wartet ein Platz mit Arkaden und Cafés.","Morning at the fortress of Methoni with its tower in the sea, then into the sheltered bay of Navarino. Pylos greets you with an arcaded square and cafés."],1,"pylos"],
      [13,["Voidokilia","Voidokilia"],["Die kreisrunde Bucht mit hellem Sand und Dünen gilt als eine der schönsten Griechenlands. Bei ruhigem Wetter ein Badetag, über Nacht zurück in die Bucht von Navarino.","This perfectly round bay with pale sand and dunes is rated among the finest in Greece. A day for swimming in calm weather, then back to Navarino Bay for the night."],1,"voidokilia"],
      [31,["Koroni","Koroni"],["Die längste Etappe: außen um die Inseln Sapientza und Schiza herum und zurück in den Messenischen Golf.","The longest leg: around the islands of Sapientza and Schiza and back into the Messinian Gulf."],0,"koroni"],
      [26,["Kardamyli & Kalamata","Kardamyli & Kalamata"],["Steinhäuser und Türme der Mani unter dem Taygetos-Gebirge, ein letztes Bad und zurück nach Kalamata.","The stone houses and towers of the Mani below the Taygetos mountains, one last swim and back to Kalamata."],0,"kardamyli"],
    ],
    tip: [["Gut zu wissen","Good to know"],["Deine Yacht für diese Route","Your yacht for this route"],["Wir suchen dir eine Yacht mit Wassermacher oder großen Tanks, Solar oder Generator und Beiboot mit Motor. Mit 10 bis 14 Nächten geht es bei ruhigem Wetter weiter zur Mani und nach Elafonisos (gestrichelt).","We look for a yacht with a watermaker or large tanks, solar or a generator, and a dinghy with an engine. With 10 to 14 nights and settled weather you can sail on to the Mani and Elafonisos (dashed)."]],
  },
  kykladen: {
    sm: 170, air: ["ath"], extra: ["mykonos","milos"], offer: 'pkg',
    img: "kykladen-yachten-vor-anker-s", alt: ["Segelyacht in einer Ankerbucht der Kykladen","Sailing yacht at anchor in the Cyclades"],
    tab: ["Kykladen","Cyclades"],
    title: ["Lavrion – Kea – Kythnos – Syros – Sifnos – Serifos – Lavrion","Lavrion – Kea – Kythnos – Syros – Sifnos – Serifos – Lavrion"],
    intro: ["Für alle, die segeln wollen: ab Lavrion am Poseidontempel von Kap Sounion vorbei und mitten in die Kykladen. Als Option oder bei 14 Tagen Mykonos, Naxos, Paros und Milos (gestrichelt).","For those who want to sail: from Lavrion past the Temple of Poseidon at Cape Sounion and into the heart of the Cyclades. Optional or on 14 days: Mykonos, Naxos, Paros and Milos (dashed)."],
    days: [
      [0,["Lavrion","Lavrion"],["Check-in in Lavrion, abends zum Poseidontempel am Kap Sounion.","Check in at Lavrion and watch the evening at the Temple of Poseidon."],0,"lavrion"],
      [15,["Kea","Kea"],["Vom Wasser aus siehst du den Poseidontempel am Kap Sounion, dann geht es hinüber nach Kea. Vor der Küste liegt das Wrack der Britannic.","You see the Temple of Poseidon at Cape Sounion from the water, then cross to Kea. The wreck of the Britannic lies offshore."],0,"kea"],
      [15,["Kythnos","Kythnos"],["Sandstrandbucht am Tag, abends ein typisch griechischer Hafen und lokaler Käse.","A sandy bay by day, a typical Greek harbour and local cheese at night."],0,"kythnos"],
      [28,["Syros","Syros"],["Ermoupoli mit Marmorplätzen und klassizistischen Häusern.","Ermoupoli with its marble squares and neoclassical houses."],1,"syros"],
      [30,["Sifnos","Sifnos"],["Bekannt für seine Küche und Töpferei.","Famous for its cooking and pottery."],1,"sifnos"],
      [12,["Serifos","Serifos"],["Die weiße Chora thront hoch über dem Hafen.","The white Chora sits high above the harbour."],1,"serifos"],
      [52,["Zurück nach Lavrion","Back to Lavrion"],["Lange, schöne Etappe zurück, mit Stopp auf Kea.","A long, fine sail back, with a stop at Kea."],0,"lavrion"],
    ],
    tip: [["Gut zu wissen","Good to know"],["Meltemi im Sommer","The summer Meltemi"],["Im Juli und August weht oft kräftiger Nordwind. Diese Route empfehlen wir Gästen mit Segelerfahrung oder mit Skipper und Lust auf Wind.","In July and August a strong north wind is common. We recommend this route to experienced sailors, or to guests with a skipper who love a breeze."]],
  },
  dodekanes: {
    sm: 110, air: ["kgs","rho"], extra: ["rhodos"], offer: 'pkg',
    img: "patmos-chora-johanneskloster", alt: ["Chora von Patmos mit dem Johanneskloster","Chora of Patmos with the Monastery of St John"],
    img2: ["lindos-st-pauls-bucht",["St.-Pauls-Bucht bei Lindos auf Rhodos","St Paul’s Bay at Lindos on Rhodes"]],
    tab: ["Dodekanes","Dodecanese"],
    title: ["Kos – Kalymnos – Leros – Lipsi – Patmos – Kos","Kos – Kalymnos – Leros – Lipsi – Patmos – Kos"],
    intro: ["Inselhüpfen im Südosten. Je nach Wind geht es ab Kos nach Norden oder ab Rhodos über Symi, Tilos und Nisyros (gestrichelt).","Island hopping in the south-east. Depending on the wind, head north from Kos or start in Rhodes via Symi, Tilos and Nisyros (dashed)."],
    days: [
      [0,["Kos","Kos"],["Check-in, abends unter der alten Platane des Hippokrates.","Check in and see the old plane tree of Hippocrates."],0,"kos"],
      [15,["Kalymnos","Kalymnos"],["Die Insel der Schwammtaucher mit bunten Häusern im Hafen Pothia.","The sponge divers’ island with colourful houses in Pothia."],0,"kalymnos"],
      [16,["Leros","Leros"],["Stille Buchten und das Kastell über Agia Marina.","Quiet bays and the castle above Agia Marina."],0,"leros"],
      [11,["Lipsi","Lipsi"],["Kleine Insel, sandige Buchten, entspannte Tavernen.","A small island with sandy coves and relaxed tavernas."],1,"lipsi"],
      [11,["Patmos","Patmos"],["Aufstieg zum Kloster des Heiligen Johannes, UNESCO-Welterbe.","Walk up to the Monastery of Saint John, a UNESCO site."],1,"patmos"],
      [28,["Kalymnos","Kalymnos"],["Mit Badestopps zurück nach Süden.","South again with swim stops."],0,"kalymnos"],
      [15,["Kos","Kos"],["Letzte Etappe zurück nach Kos.","The last leg back to Kos."],0,"kos"],
    ],
    tip: [["Variante","Option"],["Start in Rhodos","Start in Rhodes"],["Rhodos, Symi, Tilos, Nisyros mit seinem Vulkan und weiter nach Kos. Die Richtung entscheidet der Skipper nach Wetter.","Rhodes, Symi, Tilos, volcanic Nisyros and on to Kos. The skipper picks the direction by the weather."]],
  },
}

/** Anreise: [Flughafen-IDs, Ueberschrift, Text]; auf EN steht Athen zuerst (Drehkreuz aus den USA) */
export const GR_TRAVEL: [string[], P2, P2][] = [
  [["cfu","pvk"],["Korfu (CFU) & Preveza (PVK)","Corfu (CFU) & Preveza (PVK)"],["Für Korfu & Paxos und für die Törns ab Lefkas.","For Corfu & Paxos and for trips from Lefkada. From the US, connect to Corfu in Athens. From the UK there are direct summer flights to both."]],
  [["efl","zth"],["Kefalonia (EFL) & Zakynthos (ZTH)","Kefalonia (EFL) & Zakynthos (ZTH)"],["Der Hafen in Kefalonias Süden liegt gleich beim Flughafen.","The harbour in southern Kefalonia is right by the airport. From the US, connect in Athens. From the UK there are direct summer flights."]],
  [["jsi","vol"],["Skiathos (JSI) & Volos (VOL)","Skiathos (JSI) & Volos (VOL)"],["Für die Sporaden. In Skiathos bist du in wenigen Minuten am Boot.","For the Sporades. In Skiathos you reach the boat within minutes. From the US, connect in Athens. From the UK there are direct summer flights to Skiathos."]],
  [["ath"],["Athen (ATH)","Athens (ATH)"],["Für Saronischen Golf, Kykladen und Porto Heli. Alimos, Lavrion und Porto Heli erreichst du per Transfer.","For the Saronic Gulf, the Cyclades and Porto Heli, and the gateway to Greece from the US: in summer 2027 there are nonstop flights from New York, Newark, Boston, Philadelphia, Washington, Atlanta, Chicago and more (schedule as of December 2026). Transfers run to Alimos, Lavrion and Porto Heli."]],
  [["klx"],["Kalamata (KLX)","Kalamata (KLX)"],["Direktflüge im Sommer 2027 u. a. ab Wien, München, Frankfurt, Düsseldorf und Zürich (Flugplan, Stand Dezember 2026).","For Messinia. From the US, fly to Athens; the drive takes about 3 hours. Direct summer flights in 2027 from London and Manchester (schedule as of December 2026)."]],
  [["kgs","rho"],["Kos (KGS) & Rhodos (RHO)","Kos (KGS) & Rhodes (RHO)"],["Für den Dodekanes, je nach Startinsel.","For the Dodecanese, depending on your start island. From the US, connect in Athens. From the UK there are direct summer flights to both."]],
]

/** Galerie: [Bild, Bildtext, breit]. 21 Bilder, 3 davon breit = 24 Felder, teilbar durch 2, 3 und 4 -> keine leeren Plaetze. */
export const GR_GALLERY: [string, P2, 0 | 1][] = [
  ["skopelos-kapelle-agios-ioannis",["Kapelle Agios Ioannis, Skopelos","Agios Ioannis chapel, Skopelos"],1],
  ["skopelos-nacht",["Skopelos bei Nacht","Skopelos at night"],0],
  ["zakynthos-shipwreck-bay-navagio",["Shipwreck Bay (Navagio), Zakynthos","Shipwreck Bay (Navagio), Zakynthos"],0],
  ["hydra-kleiner-hafen",["Hydra","Hydra"],0],
  ["sporaden-ankerbucht-felsen",["Ankerbucht unter Felsen, Sporaden","Anchorage under the cliffs, Sporades"],0],
  ["sporaden-tuerkises-wasser",["Türkises Wasser, Sporaden","Turquoise water, Sporades"],0],
  ["poros-stadt",["Poros","Poros"],1],
  ["sporaden-olivenbucht",["Olivenbucht, Sporaden","Olive-tree bay, Sporades"],0],
  ["antiparos-sandzunge",["Sandzunge bei Antiparos","Sand spit near Antiparos"],0],
  ["skopelos-abend",["Abend in Skopelos","Evening in Skopelos"],0],
  ["sporaden-bucht-inselchen",["Bucht mit Inselchen, Sporaden","Bay with an islet, Sporades"],0],
  ["poliegos-strand",["Poliegos, Kykladen","Poliegos, Cyclades"],0],
  ["skiathos-kai",["Kai in Skiathos","Skiathos quay"],0],
  ["dokos-bucht",["Bucht auf Dokos","Bay on Dokos"],0],
  ["sporaden-ankern-tuerkis",["Ankern im Türkis","Anchored in turquoise"],0],
  ["skiathos-marina",["Marina Skiathos","Skiathos marina"],0],
  ["kykladen-yachten-vor-anker",["Yachten vor Anker, Kykladen","Yachts at anchor, Cyclades"],0],
  ["hydra-kueste",["Die Küste von Hydra","The coast of Hydra"],1],
  ["sporaden-gruene-bucht",["Grüne Bucht, Sporaden","Green bay, Sporades"],0],
  ["antiparos-sandbank",["Sandbank bei Antiparos","Sandbank near Antiparos"],0],
  ["skopelos-vor-agios-ioannis",["Vor Agios Ioannis","Off Agios Ioannis"],0],
]

/** Klima: [Monat, Luft, Wasser, Text, Top]; Preise je Monat in griechenlandPrices.ts (gleiche Reihenfolge) */
export const GR_CLIMATE: [P2, number, number, P2, 0 | 1][] = [
  [["April","April"],20,16,["Alles grün, ruhige Häfen, Baden noch frisch.","Green landscapes, quiet harbours, a fresh swim."],0],
  [["Mai","May"],24,19,["Angenehm warm, ruhige Buchten.","Pleasantly warm, peaceful bays."],1],
  [["Juni","June"],29,22,["Sommer ohne Trubel, lange Abende.","Summer without the crowds, long evenings."],1],
  [["Juli","July"],32,24,["Heiß, lebhaft, in der Ägäis oft Meltemi.","Hot and lively, often Meltemi in the Aegean."],0],
  [["August","August"],32,25,["Hochsaison, wärmstes Wasser.","Peak season, warmest sea."],0],
  [["September","September"],28,24,["Warmes Meer, mildes Licht, weniger los.","Warm sea, soft light, fewer people."],1],
  [["Oktober","October"],23,21,["Saisonausklang, angenehm mild.","End of season, still mild."],0],
]

export const GR_FAQ: [P2, P2][] = [
  [["Was kostet ein Segelurlaub in Griechenland?","How much does a sailing vacation in Greece cost?"],["Unsere Segel-Packages mit Yacht und deutschsprachigem Skipper starten ab {P} pro Person, bei mindestens 4 Gästen (6 auf dem Katamaran). Dazu kommen Verpflegung über die Bordkasse und, je nach gewählten Zusatzpaketen, Sprit, Liegegebühren und Endreinigung. Flüge sind nicht enthalten.","Our packages with yacht and English-speaking skipper start at about {P} per person ({E}), with at least 4 guests (6 on a catamaran). Food for the boat kitty comes on top, plus fuel, mooring fees and final cleaning depending on the extras you choose. Flights are not included."]],
  [["Brauche ich einen Segelschein?","Do I need a sailing licence?"],["Nein, wenn du mit Skipper reist. Wer selbst skippern möchte, braucht einen anerkannten Bootsführerschein. Wir prüfen gerne, ob deiner passt.","No, not with a skipper. If you want to skipper yourself you need a recognised licence. We are happy to check yours."]],
  [["Welches Revier in Griechenland ist das beste für Einsteiger?","Where is the best sailing in Greece for beginners?"],["Der Saronische Golf und das Ionische Meer: kurze Wege, viele geschützte Häfen und meist moderater Wind.","The Saronic Gulf and the Ionian: short legs, many sheltered harbours and mostly moderate wind."]],
  [["Wie sieht eine typische Segelroute für 7 Tage aus?","What does a 7-day sailing itinerary in Greece look like?"],["Zum Beispiel ab Athen: Ägina, Poros, Hydra, Dokos, Spetses und Ermioni, dann über Ägina zurück. Pro Tag segelst du meist wenige Stunden und hast viel Zeit zum Baden und für Landgänge.","For example from Athens: Aegina, Poros, Hydra, Dokos, Spetses and Ermioni, then back via Aegina. You usually sail a few hours a day, with plenty of time to swim and explore."]],
  [["Welche Yacht brauche ich für einen Segeltörn ab Kalamata?","What kind of yacht do I need for a sailing trip from Kalamata?"],["Eine voll ausgestattete Yacht mit Wassermacher oder großen Wassertanks, Solar oder Generator und einem Beiboot mit Motor. Zwischen Kalamata und Pylos ankerst du meist in Buchten, und Treibstoff, Strom und Wasser gibt es nur an wenigen Orten. Eine voll ausgebaute Marina hat nur Kalamata.","A fully equipped yacht with a watermaker or large water tanks, solar or a generator, and a dinghy with an engine. Between Kalamata and Pylos you mostly anchor in bays, and fuel, power and water are available in only a few places. Kalamata is the only full-service marina."]],
  [["Wann ist die beste Reisezeit?","When is the best time to go?"],["Die Saison geht von April bis Oktober. Mai, Juni und September sind ideal. Im Juli und August ist es heiß und in der Ägäis oft windig.","The season runs April to October. May, June and September are ideal. July and August are hot, and the Aegean is often windy."]],
  [["Wo kann man die Drehorte von Mamma Mia mit dem Boot besuchen?","Where can you visit the Mamma Mia filming locations by boat?"],["Auf Skopelos und Skiathos in den Nördlichen Sporaden. Auf unserer Route ab Skiathos ankerst du vor der Kapelle Agios Ioannis auf Skopelos und besuchst Skopelos-Stadt.","On Skopelos and Skiathos in the Northern Sporades. On our route from Skiathos you anchor below the Agios Ioannis chapel on Skopelos and visit Skopelos Town."]],
  [["Kann ich alleine oder zu zweit mitsegeln?","Can I join on my own or as a couple?"],["Die Packages gelten ab 4 Personen. Alleinreisende und Paare finden über unsere Törnbörse Mitsegler oder fragen nach Kabinenangeboten.","Packages need 4 guests. Solo travellers and couples can find crew mates through our sailing board or ask about cabin offers."]],
  [["Welche Flughäfen sind die besten?","Which airport should I fly to?"],["Das hängt von der Route ab: Korfu oder Preveza, Kefalonia, Skiathos, Athen, Kalamata, Kos oder Rhodos.","It depends on the route. From the US, fly to Athens and connect to Corfu, Kefalonia, Skiathos, Kos or Rhodes if your trip starts there. From the UK there are direct summer flights to Corfu, Preveza, Kefalonia, Zakynthos, Skiathos, Kalamata, Kos and Rhodes."]],
]

/** Feste Texte der Seite */
export const GR_T = {
  seoTitle: ['Segelurlaub Griechenland: 9 Törns mit Skipper | Yacht-Urlaub', 'Greece Sailing Vacation: 7-Day Itineraries | Yacht-Holiday'],
  seoDesc: ['Segelurlaub Griechenland mit Skipper: neun Routen vom Ionischen Meer über Athen und die Kykladen bis zum Dodekanes. Packages ab {P} p. P. Angebot in 24 Std.', 'Sailing vacation in Greece with an English-speaking skipper: nine 7-day routes, from the Ionian and Athens to the Cyclades. Packages from about {P} p.p.'],
  destPath: ['/destinationen', '/en/destinations'],
  pkgPath: ['/packages/griechenland', '/en/cruises/greece'],
  phPath: ['/toerns/porto-heli', '/en/cruises/porto-heli'],
  cabinPath: ['/kabinen', '/en/cabin-offers'],
  agbPath: ['/datenschutz', '/en/data-privacy'],
  crumbDest: ['Destinationen', 'Destinations'],
  crumbHere: ['Griechenland', 'Greece'],
  badge: ['Saison April bis Oktober', 'Season April to October'],
  eyebrow: ['Ionisches Meer · Sporaden · Saronischer Golf · Kykladen · Dodekanes', 'Ionian · Sporades · Saronic Gulf · Cyclades · Dodecanese'],
  heroAlt: ['Katamarane und Segelyachten vor der Felsenkapelle Agios Ioannis auf Skopelos', 'Catamarans and sailing yachts off the Agios Ioannis chapel rock on Skopelos'],
  h1: ['Segelurlaub Griechenland: sieben Reviere, neun Routen', 'Sailing vacation in Greece: seven sailing areas, nine itineraries'],
  lead: ['Türkise Buchten, weiße Dörfer und abends ein Tisch in der Taverne am Kai. Dein Segeltörn mit Skipper ab Korfu, Lefkas, Kefalonia, Skiathos, Athen, Porto Heli, Kalamata, Lavrion oder Kos, auf Katamaran oder Segelyacht.', 'Turquoise bays, white villages and a table at a harbourside taverna every evening. Your sailing holiday with a skipper (captain) from Corfu, Lefkada, Kefalonia, Skiathos, Athens, Porto Heli, Kalamata, Lavrion or Kos, by catamaran or sailing yacht.'],
  ctaOffer: ['Angebot in 24 Std. →', 'Quote within 24 hours →'],
  ctaRoutes: ['Routen ansehen', 'See itineraries'],

  whyKick: ['Warum Griechenland', 'Why Greece'],
  whyH2: ['Segeln in Griechenland: Inseln, Antike und Badebuchten', 'Sailing holiday in Greece: islands, ancient sites and swimming bays'],
  whyIntro: ['Über 14.000 Kilometer Küste und mehrere Tausend Inseln und Inselchen: Kaum ein Land ist so für eine Segelreise gemacht. Jedes Revier fühlt sich anders an, vom grünen Ionischen Meer bis zu den windigen Kykladen. Du wachst in einer Bucht auf und schläfst im Hafen eines Fischerdorfs ein.', 'About 8,700 miles (14,000 km) of coastline and thousands of islands and islets: few countries are so made for sailing. Every area feels different, from the green Ionian to the breezy Cyclades. You wake up in a quiet bay and fall asleep in a fishing harbour.'],
  answer: ['**Kurz gesagt:** Für einen Segelurlaub in Griechenland gibt es sieben große Reviere: das **Ionische Meer** (ab Korfu, Lefkas oder Kefalonia), die **Sporaden** (ab Skiathos oder Volos), den **Saronischen Golf** (ab Athen), den **Osten des Peloponnes** (ab Porto Heli), **Messenien** im Südwesten (ab Kalamata), die **Kykladen** (ab Lavrion) und den **Dodekanes** (ab Kos oder Rhodos). Für Einsteiger passen Ionisches Meer und Saronischer Golf am besten. Mit Skipper brauchst du keinen Segelschein, unsere Packages starten ab {P} pro Person.', '**In short:** A sailing vacation in Greece can start in seven main areas: the **Ionian** (from Corfu, Lefkada or Kefalonia), the **Sporades** (from Skiathos or Volos), the **Saronic Gulf** (from Athens), the **eastern Peloponnese** (from Porto Heli), **Messinia** in the south-west (from Kalamata), the **Cyclades** (from Lavrion) and the **Dodecanese** (from Kos or Rhodes). First-timers do best in the Ionian or the Saronic Gulf. With a skipper you need no licence, and our packages start at about **{P}** per person ({E}, billed in euros, flights not included).'],
  sideH: ['Reisedaten Griechenland', 'Greece at a glance'],
  sideBtn: ['Angebot anfragen →', 'Get a quote →'],

  basesKick: ['Die Reviere', 'Sailing areas'],
  basesH2: ['Welches Revier in Griechenland passt zu dir?', 'Which part of Greece should you sail?'],
  basesIntro: ['Von Nordwest nach Südost. Hier der schnelle Vergleich, die Routen Tag für Tag findest du weiter unten auf der Karte.', 'From north-west to south-east. Here is the quick comparison, with day-by-day itineraries on the map below.'],
  lAir: ['Flughafen', 'Airport'], lBest: ['Ideal für', 'Ideal for'], lHi: ['Highlights', 'Highlights'], lPrice: ['Preis', 'Price'],
  priceReq: ['Angebot auf Anfrage', 'Quote on request'],
  pricePkg: ['Package ab {P} p. P.', 'Package from about {P} p.p.'],
  pricePkgLong: ['Package ab {P} p. P.', 'Package from about {P} p.p. ({E}), flights not included'],
  priceOwn: ['ab {PH} p. P.', 'from about {PH} p.p.'],
  priceOwnLong: ['ab {PH} p. P.', 'from about {PH} p.p. ({PHE}), flights not included'],
  viewRoute: ['Route ansehen', 'View route'],
  lkPkg: ['Zum Package →', 'See package →'], lkOwn: ['Termine & buchen →', 'Dates & booking →'], lkReq: ['Anfragen →', 'Ask for a quote →'],

  routesKick: ['Routenvorschläge · je 7 Nächte', 'Suggested routes · 7 nights each'],
  routesH2: ['Segeltörn Griechenland: neun Routen vom Ionischen Meer bis zum Dodekanes', 'Sailing itinerary Greece: nine 7-day routes from the Ionian to the Dodecanese'],
  routesIntro: ['Wähle eine Route oder klicke auf einen Anker, die Karte zoomt in das Revier. Die Routen sind ein Rahmen, kein Fahrplan: Dein Skipper passt die Etappen an Wind, Wetter und deine Wünsche an.', 'Pick a route or click an anchor and the map zooms in. Each sailing itinerary is a framework, not a timetable: your skipper adapts the legs to wind, weather and your wishes.'],
  tabsLabel: ['Route wählen', 'Choose a route'],
  tabAll: ['Übersicht', 'Overview'], tabAllSub: ['Alle Reviere', 'All areas'],
  ionGroup: ['Ionisches Meer', 'Ionian'], nights7: ['7 Nächte', '7 nights'],
  zoomOut: ['Ganz Griechenland', 'All of Greece'],
  mapTitle: ['Revierkarte Griechenland: Ionisches Meer, Sporaden, Saronischer Golf, Peloponnes, Kykladen, Dodekanes', 'Sailing map of Greece: Ionian, Sporades, Saronic Gulf, Peloponnese, Cyclades, Dodecanese'],
  mapOpen: ['Route anzeigen:', 'show route:'],
  lgBase: ['Ausgangshafen (anklicken zum Zoomen)', 'Start harbour (click to zoom)'], lgStop: ['Zwischenstopp', 'Stop'], lgRoute: ['Gewählte Route', 'Selected route'], lgExtra: ['Variante / Verlängerung', 'Option / extension'], lgAir: ['Flughafen', 'Airport'],
  mapCap: ['Schematische Revierkarte, nicht zur Navigation. Küstenlinie © OpenStreetMap-Mitwirkende. Grau: Nachbarländer (AL) Albanien, (MK) Nordmazedonien, (TR) Türkei.', 'Schematic chart, not for navigation. Coastline © OpenStreetMap contributors. Grey: neighbouring countries (AL) Albania, (MK) North Macedonia, (TR) Türkiye.'],
  ca: ['ca.', 'approx.'], sm: ['sm', 'NM'], day: ['Tag', 'Day'],
  ovOwn: ['Neu · direkt buchbar', 'New · bookable now'], ovPkg: ['Als Package buchbar', 'Bookable as a package'], ovReq: ['Individueller Törn', 'Private trip'],
  chSat: ['Wechseltag Samstag', 'Saturday changeover'], chFri: ['Wechseltag Freitag', 'Friday changeover'], loop: ['Rundtörn', 'Round trip'],
  arrSat: ['Anreise, Samstag', 'Arrival, Saturday'], arrFri: ['Anreise, Freitag', 'Arrival, Friday'], depSat: ['Abreise, Samstag', 'Departure, Saturday'], depFri: ['Abreise, Freitag', 'Departure, Friday'],
  checkout: ['Check-out am Vormittag.', 'Check-out in the morning.'],
  hiLabel: ['Highlight', 'Highlight'],
  routeNote: ['Beispielroute. Änderungen je nach Wind und Wetter entscheidet der Skipper vor Ort.', 'Sample route. The skipper adjusts it to wind and weather on the spot.'],
  btnDates: ['Termine & Preise', 'Dates & prices'], btnPkg: ['Zum Package', 'See package'], askRoute: ['Diese Route anfragen', 'Request this route'],

  expKick: ['Erlebnisse an Bord und an Land', 'On board and ashore'],
  expH2: ['Was eine Segelwoche in Griechenland besonders macht', 'What makes a week sailing in Greece special'],
  expIntro: ['Der erste Sprung ins Wasser vor dem Frühstück, mittags eine stille Bucht, abends der Duft von Gegrilltem am Hafen.', 'A first swim before breakfast, a quiet bay at lunchtime and the smell of the grill in the harbour at night.'],
  galKick: ['Eindrücke', 'Gallery'], galH2: ['Unsere Bilder aus Griechenland', 'Our photos from Greece'], galIntro: ['Klicke auf ein Bild, um es groß zu sehen.', 'Click a photo to enlarge it.'],
  galOpen: ['Bild vergrößern', 'Enlarge photo'], lbLabel: ['Bildergalerie', 'Photo gallery'], lbClose: ['Schließen', 'Close'], lbPrev: ['Vorheriges Bild', 'Previous photo'], lbNext: ['Nächstes Bild', 'Next photo'],

  climKick: ['Beste Reisezeit', 'When to go'],
  climH2: ['Wann ist die beste Zeit für einen Segeltörn in Griechenland?', 'When is the best time for sailing in Greece?'],
  climIntro: ['Die Saison läuft von **April bis Oktober**. **Mai, Juni und September** sind für viele ideal. Im **Juli und August** ist es heiß, und in der Ägäis weht oft der Meltemi, ein kräftiger Nordwind.', 'The season runs from **April to October**. **May, June and September** are ideal for most. In **July and August** it is hot, and the Meltemi, a strong northerly, often blows across the Aegean.'],
  climNote: ['Wetter: gerundete Richtwerte für Athen und die südliche Ägäis. Package-Preise 2027 auf der Einrumpfyacht bei 4 Personen, günstigster Samstag im Monat (Stand {STAND}).', 'Weather: rounded guide values for Athens and the southern Aegean. 2027 package prices per person on a monohull with 4 guests, cheapest Saturday of the month, as of {STAND}. US dollar amounts are approximate (€1 = US{RATE}, rounded up to $10); all bookings are billed in euros. Flights are not included.'],
  from: ['ab', 'from'],

  reqKick: ['Unverbindliche Anfrage', 'Free, no-obligation request'],
  reqH2: ['Dein Segelurlaub in Griechenland: Angebot in 24 Stunden', 'Your sailing vacation in Greece: a quote within 24 hours'],
  reqIntro: ['Du willst deinen Yachturlaub in Griechenland buchen? Sag uns, wann und mit wem du segeln möchtest. Wir schicken dir passende Yachten mit Endpreis.', 'Tell us when and with whom you want to sail. We send you suitable yachts with the final price.'],
  step1: ['1 · Revier', '1 · Area'], step2: ['2 · Yacht & Crew', '2 · Yacht & crew'], step3: ['3 · Termin & Gäste', '3 · Dates & guests'], step4: ['4 · Deine Daten', '4 · Your details'],
  advise: ['Bitte beraten', 'Please advise'],
  hintPkg: ['Dieses Revier gibt es als Package mit Sofortbuchung.', 'This area is available as a bookable package.'],
  hintOwn: ['Diese Route kannst du direkt online buchen.', 'You can book this route directly online.'],
  hintAdvise: ['Wir empfehlen dir das Revier, das zu deiner Crew und deinem Termin passt.', 'We recommend the area that suits your crew and dates.'],
  whyOwnCrew: ['Diese Route gibt es mit Skipper. Für eine andere Crew erstellen wir dir ein eigenes Angebot.', 'This route comes with a skipper. For a different crew we send an individual quote.'],
  whyOwnYacht: ['Diese Route fährt mit dem Katamaran. Für eine andere Yacht erstellen wir dir ein eigenes Angebot.', 'This route sails by catamaran. For a different yacht we send an individual quote.'],
  whyCustom: ['Diesen Törn stellen wir individuell für dich zusammen.', 'We put this trip together individually for you.'],
  whyBareboat: ['Die Packages gelten mit Skipper. Ohne Skipper erstellen wir dir ein eigenes Angebot.', 'Packages include a skipper. For bareboat we send an individual quote.'],
  whyHostess: ['Mit Hostess an Bord stellen wir die Crew individuell zusammen.', 'With a hostess we put the crew together individually.'],
  whyMotor: ['Die Packages sind mit Segelyacht oder Katamaran. Für eine Motoryacht erstellen wir ein eigenes Angebot.', 'Packages use a sailing yacht or catamaran. We quote motor yachts individually.'],
  whyFlex: ['Für eine flexible Dauer erstellen wir dir ein eigenes Angebot.', 'For flexible dates we send an individual quote.'],
  whyFew: ['Das Package gilt ab {N} Personen. Wir finden eine passende Lösung.', 'This package needs {N} guests. We will find a fitting option.'],
  ownBadge: ['Direkt buchbar', 'Book online'],
  ownP: ['Für diese Route brauchst du keine Anfrage: Termin und Katamaran wählst du direkt auf der Törnseite.', 'No request needed: choose your date and catamaran on the route page.'],
  ownLi1: ['Katamaran mit Skipper ab {PHW} pro Woche', 'Catamaran with skipper from about {PHW} per week'], ownLi2: ['Freitag bis Freitag, April bis Oktober', 'Friday to Friday, April to October'],
  pkgBadge: ['Package · direkt buchbar', 'Package · book online'],
  pkgP: ['Für diese Reise brauchst du keine Anfrage: Termin und Yacht wählst du direkt im Package.', 'No request needed: choose your date and yacht directly in the package.'],
  pkgLi1: ['Nächtigungen auf der Yacht und deutschsprachiger Skipper', 'Nights on board and an English-speaking skipper'], pkgLi2: ['Feste Route:', 'Set route:'], pkgLi3: ['Ab 4 Personen, auf dem Katamaran ab 6', '4 guests or more, 6 on a catamaran'],
  pkgWhyB: ['Du möchtest etwas anderes?', 'Looking for something else?'],
  pkgWhyP: ['Ohne Skipper, mit Hostess, mit Motoryacht oder mit weniger Personen: Ändere deine Auswahl, dann kannst du ein eigenes Angebot anfordern.', 'Bareboat, hostess, motor yacht or a smaller group: change your selection to request an individual quote.'],
  btnFree: ['Freie Termine & Preise', 'Dates & prices'], sideNote: ['Direkt online buchen.', 'Book directly online.'],
  fArr: ['Anreise ab', 'Start date'], fDur: ['Dauer', 'Duration'], fAd: ['Erwachsene', 'Adults'], fCh: ['Kinder', 'Children'], fName: ['Vor- und Nachname', 'Full name'], fMail: ['E-Mail', 'Email'], fTel: ['Telefon', 'Phone'], fMsg: ['Wünsche (optional)', 'Wishes (optional)'],
  fMsgPh: ['z. B. Klimaanlage, Kinder an Bord, Geburtstag, Lieblingsinsel …', 'e.g. air conditioning, kids on board, birthday, favourite island …'],
  sumH: ['Deine Anfrage', 'Your request'], sArea: ['Revier', 'Area'], sYacht: ['Yacht', 'Yacht'], sCrew: ['Crew', 'Crew'], sArr: ['Anreise', 'Start'], sGuests: ['Gäste', 'Guests'], sOpen: ['noch offen', 'open'], sAd: ['Erw.', 'adults'], sCh: ['Kinder', 'children'],
  li1: ['Kostenlos und unverbindlich', 'Free and without obligation'], li2: ['Persönliche Beratung durch unser Team', 'Personal advice from our team'], li3: ['Antwort innerhalb von 24 Stunden', 'Reply within 24 hours'],
  agbA: ['Ich akzeptiere die', 'I accept the'], agbLink: ['Datenschutzbestimmungen', 'privacy policy'],
  submit: ['Angebot anfordern', 'Request quote'], sending: ['Wird gesendet …', 'Sending …'],
  errFields: ['Bitte prüf die markierten Felder.', 'Please check the highlighted fields.'], errAgb: ['Bitte bestätige die Datenschutzbestimmungen.', 'Please accept the privacy policy.'],
  errSend: ['Das Senden hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib uns per WhatsApp.', 'Sorry, that did not go through. Please try again or message us on WhatsApp.'],
  doneH: ['Danke, {N}! Deine Anfrage ist bei uns angekommen.', 'Thank you, {N}! We have received your request.'],
  doneP: ['Wir melden uns innerhalb von 24 Stunden mit passenden Yachten und Endpreisen. Eine Bestätigung ist an deine E-Mail-Adresse unterwegs.', 'We will get back to you within 24 hours with suitable yachts and final prices. A confirmation is on its way to your email address.'],
  doneNew: ['Weitere Anfrage', 'New request'],
  waText: ['Hallo, ich interessiere mich für einen Segelurlaub in Griechenland.', 'Hello, I am interested in a sailing vacation in Greece.'],

  travKick: ['Anreise', 'Getting there'],
  travH2: ['Anreise zu deinem Segeltörn in Griechenland', 'Flights to your sailing vacation in Greece'],
  travIntro: ['Du fliegst zum Flughafen, der zu deiner Route passt. Den Transfer zur Yacht organisieren wir gerne mit unseren Partnern vor Ort.', 'From the US you fly nonstop to Athens in summer or connect there to the islands. From the UK there are direct summer flights to most of our start harbours. We are happy to arrange the transfer to your yacht with our local partners.'],
  airAll: ['Wähle oben eine Route, dann markieren wir den passenden Flughafen.', 'Pick a route above and we highlight the right airport.'],
  airFor: ['Für die Route **{R}** fliegst du nach {A}.', 'For the route **{R}** fly to {A}.'], airOr: ['oder', 'or'],
  changeRoute: ['Route ändern', 'Change route'], airFit: ['Passt zu deiner Route', 'Fits your route'],
  skyH: ['Flug suchen', 'Search flights'], skyFrom: ['Von', 'From'], skyOther: ['Dein Flughafen', 'Your airport'], skyOtherOpt: ['Anderer …', 'Other …'], skyOtherPh: ['Stadt / Code', 'City / code'], skyTo: ['Nach', 'To'], skyOut: ['Hinflug', 'Outbound'], skyBack: ['Rückflug', 'Return'],
  skyGo: ['Auf Skyscanner suchen', 'Search on Skyscanner'],
  skyHint: ['Bitte wähle deinen Flughafen aus der Liste oder gib den dreistelligen Code ein, z. B. HAM für Hamburg.', 'Please pick your airport from the list or enter its three-letter code, e.g. DEN for Denver.'],
  skyAd: ['Werbelink: Buchst du darüber, erhalten wir eine Provision, dein Preis bleibt gleich.', 'Affiliate link: we earn a commission if you book, at no extra cost to you.'],

  faqH: ['Häufige Fragen zum Segeln in Griechenland', 'FAQ: sailing vacation in Greece'],
  faqLink: ['Kabinenangeboten', 'cabin offers'],
  ctaKick: ['Persönliche Beratung', 'Talk to us'], ctaH2: ['Noch unsicher, welches Revier passt?', 'Not sure which area fits you?'],
  ctaP: ['Schreib uns oder ruf an. Wir sagen dir ehrlich, welche Route zu deiner Crew passt.', 'Write or call. We will tell you honestly which route suits your crew.'],
  ctaPhone: ['Telefon +43 1 997 15 82 · Mo–Fr 10–19 Uhr, Sa 13–17 Uhr', 'Phone +43 1 997 15 82 · Mon–Fri 10–19, Sat 13–17 CET'],
  credits: ['Fotos: Yacht-Urlaub, außer den unten genannten. Revierkarte schematisch, nicht zur Navigation. Kartendaten © OpenStreetMap-Mitwirkende (ODbL).', 'Photos: Yacht-Holiday, except those listed below. Schematic chart, not for navigation. Map data © OpenStreetMap contributors (ODbL).'],
  creditsWm: ['Bildnachweise (Wikimedia Commons, Bilder verkleinert und zugeschnitten):', 'Photo credits (Wikimedia Commons, images resized and cropped):'],
  tdName: ['Segelurlaub Griechenland', 'Sailing vacation in Greece'],
  tdDesc: ['Segeltörns mit Skipper in Griechenland: Ionisches Meer, Sporaden, Saronischer Golf, Peloponnes, Kykladen und Dodekanes.', 'Skippered sailing trips in Greece: Ionian Sea, Sporades, Saronic Gulf, Peloponnese, Cyclades and Dodecanese.'],
} satisfies Record<string, P2>

export const GR_WHY: [P2, P2][] = [
  [['Ein Meer für jedes Niveau', 'A sea for every level'], ['Sanft im Ionischen Meer und im Saronischen Golf, sportlich in den Kykladen, wenn der Meltemi weht.', 'Gentle in the Ionian and the Saronic Gulf, sporty in the Cyclades when the Meltemi blows.']],
  [['Antike am Weg', 'History on the way'], ['Akropolis, Poseidontempel am Kap Sounion, Aphaia-Tempel auf Ägina und die Altstadt von Rhodos.', 'The Acropolis, the Temple of Poseidon at Cape Sounion, the Aphaia temple on Aegina and Rhodes Old Town.']],
  [['Taverne statt Buffet', 'Tavernas, not buffets'], ['Gegrillter Oktopus, frischer Fisch, Feta und Pistazien aus Ägina, oft wenige Schritte vom Liegeplatz.', 'Grilled octopus, fresh fish, feta and pistachios from Aegina, often a few steps from your berth.']],
  [['Wasser zum Verlieben', 'Water you will love'], ['Die Shipwreck Bay auf Zakynthos, die Blaue Lagune vor Antipaxos und die Sandbuchten der Kykladen.', 'Shipwreck Bay on Zakynthos, the turquoise coves of Antipaxos and the sandy bays of the Cyclades.']],
]

export const GR_SIDE: [P2, P2][] = [
  [['Ausgangshäfen', 'Start harbours'], ['Korfu, Lefkas, Kefalonia, Skiathos/Volos, Athen, Porto Heli, Kalamata, Lavrion, Kos/Rhodos', 'Corfu, Lefkada, Kefalonia, Skiathos/Volos, Athens, Porto Heli, Kalamata, Lavrion, Kos/Rhodes']],
  [['Wechseltag', 'Changeover'], ['Samstag, Porto Heli Freitag', 'Saturday, Porto Heli Friday']],
  [['Dauer', 'Duration'], ['7, 10 oder 14 Tage', '7, 10 or 14 days']],
  [['Saison', 'Season'], ['April bis Oktober', 'April to October']],
  [['Wasser', 'Sea'], ['22 bis 25 °C im Sommer', '72 to 77 °F (22 to 25 °C) in summer']],
  [['Yachten', 'Yachts'], ['Segelyacht, Katamaran, Motoryacht', 'Sailing yacht, catamaran, motor yacht']],
  [['Skipper', 'Skipper'], ['deutschsprachig', 'English-speaking']],
  [['Packages', 'Packages'], ['ab {P} p. P. (ab 4 Pers.)', 'from about {P} p.p. (4+ guests, flights not included)']],
  [['Flughäfen', 'Airports'], ['CFU, PVK, EFL, ZTH, JSI, VOL, ATH, KLX, KGS, RHO', 'ATH, CFU, PVK, EFL, ZTH, JSI, VOL, KLX, KGS, RHO']],
  [['Währung', 'Currency'], ['Euro', 'Euro']],
]

/** Erlebnis-Kacheln: [Bild, Alt-Text, Ueberschrift, Text] */
export const GR_TILES: [string, P2, P2, P2][] = [
  ['sonnenuntergang-katamaran-bug', ['Gast fotografiert den Sonnenuntergang vom Bug des Katamarans', 'Guest photographing the sunset from the bow'], ['Sonnenuntergang an Deck', 'Sunset on deck'], ['Wenn die Sonne hinter den Inseln versinkt, gibt es den Aperitif im Cockpit.', 'When the sun drops behind the islands, drinks are served in the cockpit.']],
  ['katamaran-tuerkise-bucht', ['Katamaran in einer türkisfarbenen Bucht von oben', 'Catamaran in a turquoise bay seen from above'], ['Baden, wo es am schönsten ist', 'Swim where it is best'], ['Glasklares Wasser rund um die Badeplattform, dein privater Strand für den ganzen Tag.', 'Clear water all around the swim platform, your private beach all day.']],
  ['treppe-kapelle-agios-ioannis', ['Treppe zur Kapelle Agios Ioannis auf dem Felsen', 'Stairway up to the Agios Ioannis chapel on its rock'], ['Mamma-Mia-Momente', 'Mamma Mia moments'], ['Die Stufen hinauf zur Kapelle Agios Ioannis auf Skopelos, bekannt aus dem Film.', 'Climb the steps to the Agios Ioannis chapel on Skopelos, known from the film.']],
  ['skopelos-hafen-nacht-taverne', ['Hafen von Skopelos bei Nacht', 'Skopelos harbour at night'], ['Abends in der Taverne', 'Evenings at the taverna'], ['Festmachen im Inselhafen, Mezze teilen, frischen Fisch probieren. Dein Skipper kennt gute Adressen.', 'Moor in an island harbour, share meze and try the catch of the day. Your skipper knows where to go.']],
  ['poros-altstadt-kai', ['Die Altstadt von Poros mit Booten am Kai', 'Poros old town with boats along the quay'], ['Weiße Städte vom Wasser', 'White towns from the sea'], ['Poros, Hydra oder Skopelos: Du legst dort an, wo das Inselleben spielt.', 'Poros, Hydra or Skopelos: you moor right where island life happens.']],
  ['gaeste-vorschiff-katamaran', ['Gäste am Vorschiff eines Katamarans', 'Guests on the foredeck of a catamaran'], ['Platz für die ganze Crew', 'Room for the whole crew'], ['Familie oder Freundesgruppe: eigene Kabinen unter Deck, viel Platz an Deck.', 'Family or friends: your own cabins below, plenty of space on deck.']],
]

export const GR_CLIM_HEAD: P2[] = [['Monat', 'Month'], ['Luft (Tag)', 'Air (day)'], ['Wasser', 'Sea'], ['So fühlt es sich an', 'What to expect'], ['Package 7 Tage p. P.', 'Package 7 days p.p.']]

export const GR_OPTS: { type: P2[]; crew: P2[]; dur: P2[] } = {
  type: [['Segelyacht', 'Sailing yacht'], ['Katamaran', 'Catamaran'], ['Motoryacht', 'Motor yacht'], ['Offen', 'Not sure']],
  crew: [['Mit Skipper', 'With skipper'], ['Skipper + Hostess', 'Skipper + hostess'], ['Ohne Skipper (mit Schein)', 'Bareboat (with licence)']],
  dur: [['7 Tage', '7 days'], ['10 Tage', '10 days'], ['14 Tage', '14 days'], ['Flexibel', 'Flexible']],
}

export const GR_ATTRACTIONS: P2[] = [['Navagio (Zakynthos)', 'Navagio (Zakynthos)'], ['Hydra', 'Hydra'], ['Kapelle Agios Ioannis (Skopelos)', 'Agios Ioannis chapel (Skopelos)'], ['Poseidontempel am Kap Sounion', 'Temple of Poseidon at Cape Sounion'], ['Johanneskloster Patmos', 'Monastery of Saint John, Patmos']]

/** Bildnachweise: [Motiv DE, EN, Urheber und Lizenz, Seite bei Wikimedia Commons, Lizenz-Link] */
const BYSA = 'https://creativecommons.org/licenses/by-sa/4.0/'
export const GR_CREDITS: [string, string, string, string, string][] = [
  ['Monemvasia', 'Monemvasia', 'DimitrisP67, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Monemvasia_(photo_5).jpg', BYSA],
  ['Nafplio', 'Nafplio', 'Giles Laurent, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:1007_Bourtzi_Castle_in_Nafplio_Photo_by_Giles_Laurent.jpg', BYSA],
  ['Symi', 'Symi', 'Jebulon, CC0', 'https://commons.wikimedia.org/wiki/File:Symi_houses_Greece.jpg', ''],
  ['Patmos', 'Patmos', 'Valeria Casali, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Chora_di_Patmos_con_il_Monastero_di_San_Giovanni_il_teologo_2.jpg', BYSA],
  ['Lindos', 'Lindos', 'Manfred Werner (Tsui), CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Lindos_Acropolis_%CE%91%CE%BA%CF%81%CF%8C%CF%80%CE%BF%CE%BB%CE%B7_%CF%84%CE%B7%CF%82_%CE%9B%CE%AF%CE%BD%CE%B4%CE%BF%CF%85_St_Paul%27s_Bay_%CE%9A%CF%8C%CE%BB%CF%80%CE%BF%CF%82_%CE%91%CE%B3%CE%B9%CE%BF%CF%85_%CE%A0%CE%B1%CF%8D%CE%BB%CE%BF%CF%85_Rhodes_%CE%A1%CF%8C%CE%B4%CE%BF%CF%82_2019-11-24_01.jpg', BYSA],
  ['Voidokilia', 'Voidokilia', 'Chris06, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:2022_Palaiokastro_(Pylos)_(18a)_Voidokilia_Beach_Omega_or_ox_belly_bay.jpg', BYSA],
  ['Paliokastro', 'Paliokastro', 'Fotis Bougas, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Voidokilia_Paleokastro.jpg', BYSA],
  ['Methoni', 'Methoni', 'Ronny Siegel, CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Methoni_Castle_08.jpg', 'https://creativecommons.org/licenses/by/3.0/'],
]

/** Flugsuche: feste Auswahl je Sprache und Vorschlaege fuer "Anderer" (jeder andere IATA-Code geht auch) */
export const GR_FLY_MAIN: [[string, string][], [string, string][]] = [
  [['VIE', 'Wien'], ['MUC', 'München'], ['SZG', 'Salzburg'], ['GRZ', 'Graz'], ['LNZ', 'Linz'], ['FRA', 'Frankfurt'], ['ZRH', 'Zürich']],
  [['JFK', 'New York (JFK)'], ['BOS', 'Boston'], ['ORD', 'Chicago'], ['IAD', 'Washington'], ['LAX', 'Los Angeles'], ['LHR', 'London']],
]
/** [IATA, Name DE, Name EN (falls anders)] */
export const GR_FLY_MORE: [string, string, string?][] = [['ATL','Atlanta'], ['AUS','Austin'], ['BWI','Baltimore'], ['CLT','Charlotte'], ['DEN','Denver'], ['DFW','Dallas'], ['DTW','Detroit'], ['EWR','Newark'], ['FLL','Fort Lauderdale'], ['IAH','Houston'], ['LAS','Las Vegas'], ['MIA','Miami'], ['MSP','Minneapolis'], ['MCO','Orlando'], ['PHL','Philadelphia'], ['PHX','Phoenix'], ['PDX','Portland'], ['SLC','Salt Lake City'], ['SAN','San Diego'], ['SFO','San Francisco'], ['SEA','Seattle'], ['TPA','Tampa'], ['YUL','Montreal'], ['YYZ','Toronto'], ['YVR','Vancouver'], ['SYD','Sydney'], ['MEL','Melbourne'], ['BHX','Birmingham'], ['BRS','Bristol'], ['DUB','Dublin'], ['EDI','Edinburgh'], ['LGW','London Gatwick'], ['LHR','London Heathrow'], ['STN','London Stansted'], ['MAN','Manchester'], ['AMS','Amsterdam'], ['BSL','Basel'], ['BER','Berlin'], ['BLQ','Bologna'], ['BRE','Bremen'], ['BRU','Brüssel','Brussels'], ['BUD','Budapest'], ['CGN','Köln/Bonn','Cologne/Bonn'], ['CPH','Kopenhagen','Copenhagen'], ['DRS','Dresden'], ['DTM','Dortmund'], ['DUS','Düsseldorf','Dusseldorf'], ['FRA','Frankfurt'], ['FDH','Friedrichshafen'], ['GVA','Genf','Geneva'], ['GRZ','Graz'], ['HAM','Hamburg'], ['HAJ','Hannover','Hanover'], ['INN','Innsbruck'], ['KLU','Klagenfurt'], ['LEJ','Leipzig/Halle'], ['LNZ','Linz'], ['LUX','Luxemburg','Luxembourg'], ['MXP','Mailand','Milan'], ['FMM','Memmingen'], ['MUC','München','Munich'], ['NUE','Nürnberg','Nuremberg'], ['CDG','Paris'], ['PRG','Prag','Prague'], ['SZG','Salzburg'], ['STR','Stuttgart'], ['VIE','Wien','Vienna'], ['ZRH','Zürich','Zurich']]
