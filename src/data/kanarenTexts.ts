/**
 * Texte der Kanaren-Seite (DE /destinationen/kanaren, EN /destinations/canaries), siehe src/pages/KanarenPage.tsx.
 * DE aus dem Artefakt "Segeln Kanaren im Winter" (Stand 15.12.2026), EN ist eine eigene englische Fassung.
 * Auszeichnung: **fett** in answer/climIntro/airNotes. {n} in doneH = Vorname.
 */
export type KnDay = [string, string, string, string, 0 | 1 | 'port', string]
export type KnRoute = { tab: string; sub: string; title: string; sm: string; lvl: string; img: string; alt: string; intro: string; days: KnDay[]; tip: [string, string, string] }
export type KnBase = { id: string; img: string; name: string; tag: string; alt: string; air: string; best: string; hi: string; text: string }
export type KnRouteKey = 'ost' | 'sued' | 'gc'
export type KnTexts = {
  seoTitle: string; seoDesc: string; crumbDest: string; crumbHere: string; destPath: string; breadAll: string; heroAlt: string; badge: string; eyebrow: string; h1: string; lead: string
  tagHi: string; tagPort: string; ctaOffer: string; ctaRoutes: string; whyKick: string; whyH2: string; whyIntro: string; why: [string, string][]; answer: string
  sideH: string; side: [string, string][]; sideBtn: string
  honKick: string; honH2: string; honIntro: string; hon: [string, string][]; honImg: string; honAlt: string; honCap: string; honTip: [string, string]
  basesKick: string; basesH2: string; basesIntro: string; baseLabels: string[]; baseBtn: string; bases: KnBase[]
  routesKick: string; routesH2: string; routesIntro: string; tabsLabel: string; nights7: string; changeDay: string; roundTrip: string; askRoute: string
  routes: Record<KnRouteKey, KnRoute>
  legend: string[]; mapTitle: string; mapCap: string; mapWords: { tfs: string; tfn: string; lpa: string; east: string }
  expKick: string; expH2: string; expIntro: string; tiles: [string, string, string, string][]
  galKick: string; galH2: string; galIntro: string; gal: string[]; galOpen: string; lbClose: string; lbPrev: string; lbNext: string; lbLabel: string
  climKick: string; climH2: string; climIntro: string; climHead: string[]; climate: [string, string][]; climNote: string[]; climPaths: string[]
  reqKick: string; reqH2: string; reqIntro: string; step: string[]
  opts: { base: string[]; type: string[]; crew: string[]; dur: string[]; from: string[] }
  bareHint: [string, string]; summerErr: string
  fArr: string; fDur: string; fAd: string; fCh: string; fName: string; fMail: string; fTel: string; fFrom: string; fMsg: string; fMsgPh: string
  sumH: string; sumKeys: string[]; sumOpen: string; sumAd: string; sumCh: string; sumList: string[]
  agbA: string; agbLink: string; agbPath: string; submit: string; sending: string; note24: string
  errFields: string; errAgb: string; errSend: string; doneH: string; doneP: string; doneNew: string; waBtn: string; waText: string
  travKick: string; travH2: string; travIntro: string; airFit: string; airAlt: string; changeRoute: string; airNotes: Record<KnRouteKey, string>
  trav: [string, string, string, string][]; flightsHead: string[]; flights: [string, string][]; flightsNote: string
  faqH: string; faq: [string, string][]
  ctaKick: string; ctaH2: string; ctaText: string; ctaBtn: string; ctaWa: string; ctaPhone: string
  creditsIntro: string; creditsOutro: string; credits: [string, string, string, string][]
  dateLoc: string; tdSchemaName: string; tdSchemaDesc: string; tdTourist: string[]; attractions: string[]
}

export const DE: KnTexts = {
  "seoTitle": "Segeln Kanaren im Winter: Segelreise ab Teneriffa & Gran Canaria | Yacht-Urlaub",
  "seoDesc": "Segelurlaub auf den Kanaren im Winter: Segelreise mit Skipper ab Teneriffa oder Gran Canaria, mit La Gomera und Wal-Chancen. Oktober bis April, Angebot in 24 Std.",
  "crumbDest": "Destinationen",
  "crumbHere": "Kanaren",
  "destPath": "/destinationen",
  "breadAll": "Destinationen",
  "heroAlt": "Die Steilküste von Los Gigantes auf Teneriffa fällt senkrecht in den tiefblauen Atlantik",
  "badge": "Wintersaison Oktober bis April",
  "eyebrow": "Teneriffa · La Gomera · Gran Canaria",
  "h1": "Segeln auf den Kanaren: Dein Sommer, wenn zu Hause Winter ist",
  "lead": "Rund 4 bis 5 Flugstunden nach Süden, und du stehst im T-Shirt an Deck. Vulkaninseln, Grindwale vor dem Bug und Abende in kleinen Atlantikhäfen. Deine Segelreise mit Skipper ab Teneriffa oder Gran Canaria, im November und den ganzen Winter über.",
  "tagHi": "Highlight",
  "tagPort": "Hafentag",
  "ctaOffer": "Angebot in 24 Std. →",
  "ctaRoutes": "Routen ansehen",
  "whyKick": "Warum Kanaren im Winter",
  "whyH2": "Segelurlaub auf den Kanaren: Wale, Vulkane und Sonne statt Nebel",
  "whyIntro": "Wenn im Mittelmeer die Saison zu Ende ist, beginnt sie auf den Kanaren. Zwischen Teneriffa, La Gomera und Gran Canaria segelst du im Atlantik: mit Blick auf den Teide, mit Walen im Kielwasser und mit Häfen, in denen sich Fahrtensegler aus aller Welt treffen. Ein Revier für alle, die im November noch einmal Sommer wollen.",
  "why": [
    [
      "Sommer im November",
      "Im Süden Teneriffas erreicht die Luft im November im Schnitt rund 25 °C, das Meer etwa 22 °C. Auch im Januar sind es tagsüber meist um die 22 °C."
    ],
    [
      "Wale vor dem Bug",
      "Zwischen Teneriffa und La Gomera liegt das Schutzgebiet Teno-Rasca. Hier leben Hunderte Grindwale das ganze Jahr, oft begleiten Delfine die Yacht."
    ],
    [
      "Vulkane und Steilküsten",
      "Der Teide mit 3.715 m, die senkrechten Wände von Los Gigantes und die grünen Schluchten La Gomeras: Kulisse, die du so nur vom Wasser aus siehst."
    ],
    [
      "Kanarisch genießen",
      "Papas arrugadas mit Mojo, frischer Fisch, Wein von Vulkanböden und abends ein Barraquito: Die Häfen sind klein, die Küche ist herzlich."
    ]
  ],
  "answer": "Kurz gesagt: Deine Segelreise auf den Kanaren startest du bei Yacht-Urlaub ab **Teneriffa** (Las Galletas, San Miguel, Radazul, Santa Cruz) oder ab **Gran Canaria** (Pasito Blanco, Las Palmas). Die beste Zeit ist **Oktober bis April**, besonders der November. Angereist wird über die Flughäfen Teneriffa Süd oder Gran Canaria, Direktflüge gibt es ab Wien, München, Frankfurt und Zürich. Der Atlantik ist anspruchsvoller als das Mittelmeer, deshalb empfehlen wir eine Yachtreise mit Skipper.",
  "sideH": "Reisedaten Kanaren",
  "side": [
    [
      "Inseln",
      "Teneriffa, La Gomera, Gran Canaria"
    ],
    [
      "Ausgangshäfen",
      "Las Galletas, San Miguel, Radazul, Santa Cruz, Pasito Blanco, Las Palmas"
    ],
    [
      "Saison",
      "Oktober bis April"
    ],
    [
      "November",
      "Luft ca. 25 °C, Wasser ca. 22 °C"
    ],
    [
      "Wechseltag",
      "meist Samstag"
    ],
    [
      "Dauer",
      "ab 7 Nächten"
    ],
    [
      "Routen",
      "ca. 100 bis 170 sm pro Woche"
    ],
    [
      "Yachten",
      "Katamaran, Segelyacht, Motoryacht"
    ],
    [
      "Skipper",
      "empfohlen, auf Wunsch mit Hostess"
    ],
    [
      "Flughäfen",
      "Teneriffa Süd (TFS), Gran Canaria (LPA)"
    ],
    [
      "Zeitzone",
      "1 Stunde hinter Wien, München und Zürich"
    ]
  ],
  "sideBtn": "Angebot anfragen →",
  "honKick": "Ehrlich gesagt",
  "honH2": "Atlantik statt Mittelmeer: Was du vor dem Segeltörn auf den Kanaren wissen solltest",
  "honIntro": "Die Kanaren sind kein Buchtenbummel-Revier wie Kroatien oder die Türkei. Wer das weiß, erlebt hier eine der schönsten Segelwochen des Jahres. Damit deine Erwartungen passen, sagen wir es offen:",
  "hon": [
    [
      "Dünung und Düsenwind",
      "Zwischen den Inseln wird der Passat oft beschleunigt, in diesen Zonen kann es mit 25 bis 30 Knoten wehen, und die Atlantikwelle ist spürbar höher als im Mittelmeer. Dein Skipper wählt das passende Wetterfenster und startet die Überfahrten meist früh am Morgen."
    ],
    [
      "Häfen statt Ankerbuchten",
      "Geschützte Ankerbuchten sind rar. Die Nächte verbringst du fast immer in Marinas und kleinen Inselhäfen, mit Duschen, Restaurants und Leben am Steg. Im Winter sind die Häfen gut besucht, dein Skipper organisiert die Liegeplätze."
    ],
    [
      "Längere Wege",
      "Die Inseln liegen weiter auseinander als in der Adria. Eine Überfahrt dauert je nach Route 4 bis 9 Stunden. Dafür gibt es dazwischen kurze Etappen und Hafentage für Ausflüge an Land."
    ],
    [
      "Erfrischendes Wasser",
      "Mit 19 bis 22 °C im Winter ist das Meer zum Baden erfrischend. Viele Gäste packen einen dünnen Neoprenanzug ein."
    ]
  ],
  "honImg": "kn-yuwelle",
  "honAlt": "Atlantikdünung bricht an einer Lavaküste, im Hintergrund eine Vulkaninsel",
  "honCap": "So sieht der Atlantik an den Küsten der Kanaren aus: kraftvoll und wunderschön.",
  "honTip": [
    "Unser Tipp:",
    " Wer leicht seekrank wird, startet ab Teneriffa Süd mit der Route nach La Gomera. Die Etappen sind dort am kürzesten. Für segelbegeisterte Crews sind die Zwei-Insel-Törns zwischen Teneriffa und Gran Canaria ein echtes Atlantik-Erlebnis."
  ],
  "basesKick": "Die Ausgangshäfen",
  "basesH2": "Teneriffa oder Gran Canaria: Welcher Ausgangshafen passt zu dir?",
  "basesIntro": "Unsere Yachten liegen im Süden und Osten Teneriffas sowie auf Gran Canaria. Hier der schnelle Vergleich, von Nord nach Süd.",
  "baseLabels": [
    "Flughafen",
    "Ideal für",
    "Highlights"
  ],
  "baseBtn": "Route ansehen",
  "bases": [
    {
      "id": "ost",
      "img": "kn-teresitas",
      "name": "Teneriffa Ost",
      "tag": "Radazul · Santa Cruz",
      "alt": "Goldener Strand Las Teresitas bei Santa Cruz de Tenerife",
      "air": "Teneriffa Nord ca. 20 km, Teneriffa Süd ca. 55 km",
      "best": "Segelbegeisterte Crews und Inselsammler",
      "hi": "Anaga-Gebirge, Las Teresitas, Las Palmas",
      "text": "Die Inselhauptstadt Santa Cruz, das grüne Anaga-Gebirge und der Sprung hinüber nach Gran Canaria: ideal für einen Zwei-Insel-Törn."
    },
    {
      "id": "sued",
      "img": "kn-sansebastian",
      "name": "Teneriffa Süd",
      "tag": "Las Galletas · San Miguel",
      "alt": "Marina von San Sebastián de La Gomera aus der Höhe",
      "air": "Teneriffa Süd, nur wenige Kilometer",
      "best": "Einsteiger, Familien und Walfans",
      "hi": "La Gomera, Teno-Rasca, Los Gigantes",
      "text": "Die meisten unserer Yachten liegen hier. Kurzer Weg vom Flughafen, die kürzesten Überfahrten und La Gomera direkt gegenüber."
    },
    {
      "id": "gc",
      "img": "kn-dunas",
      "name": "Gran Canaria",
      "tag": "Pasito Blanco · Las Palmas",
      "alt": "Sanddünen von Maspalomas mit Meer im Hintergrund",
      "air": "Gran Canaria, ca. 37 km",
      "best": "Sonnenhungrige und Genießer",
      "hi": "Puerto de Mogán, Maspalomas, Los Gigantes",
      "text": "Gran Canarias sonniger Süden mit den Dünen von Maspalomas und dem Hafenstädtchen Mogán. Auf Wunsch auch ab der Hauptstadt Las Palmas."
    }
  ],
  "routesKick": "Routenvorschläge · je 7 Nächte · max. 200 Seemeilen",
  "routesH2": "Segeltörn Kanaren: drei Routen zwischen Teneriffa, La Gomera und Gran Canaria",
  "routesIntro": "Unsere Routen sind ein Rahmen, kein Fahrplan. Auf dem Atlantik entscheidet das Wetter mit: Dein Skipper passt Etappen und Reihenfolge an Wind, Welle und deine Wünsche an.",
  "tabsLabel": "Route wählen",
  "nights7": "7 Nächte",
  "changeDay": "Wechseltag Samstag",
  "roundTrip": "Rundtörn",
  "askRoute": "Diese Route anfragen",
  "routes": {
    "ost": {
      "tab": "Ab Teneriffa Ost",
      "sub": "Zwei Inseln · Gran Canaria",
      "title": "Radazul – Santa Cruz – Las Palmas – Puerto de Mogán – Radazul",
      "sm": "ca. 165 sm",
      "lvl": "Für Crews mit Segellust",
      "img": "kn-vegueta",
      "alt": "Kathedrale Santa Ana in der Altstadt Vegueta von Las Palmas",
      "intro": "Der große Zwei-Insel-Törn: von der Inselhauptstadt Santa Cruz über den Atlantik nach Las Palmas, die Ostküste Gran Canarias hinunter zu den Dünen von Maspalomas und zurück nach Teneriffa. Drei längere Überfahrten, viel echtes Segeln.",
      "days": [
        [
          "Samstag",
          "Anreise",
          "Radazul",
          "Check-in am Nachmittag im Hafen von Radazul, südlich von Santa Cruz. Erstes Abendessen mit Blick über den Atlantik.",
          0,
          "radazul"
        ],
        [
          "Sonntag",
          "ca. 16 sm",
          "Las Teresitas & Santa Cruz",
          "Badestopp vor Las Teresitas, dem goldenen Strand am Fuß des Anaga-Gebirges, dessen heller Sand einst aus der Sahara kam. Abends in der Marina mitten in Santa Cruz.",
          0,
          "teresitas"
        ],
        [
          "Montag",
          "ca. 55 sm",
          "Las Palmas de Gran Canaria",
          "Die große Überfahrt auf dem offenen Atlantik, rund um die Halbinsel La Isleta in den Hafen von Las Palmas. Halte Ausschau nach Delfinen.",
          0,
          "laspalmas"
        ],
        [
          "Dienstag",
          "Hafentag",
          "Las Palmas",
          "Zeit für die Altstadt Vegueta mit der Kathedrale Santa Ana und dem Kolumbus-Haus, dann Baden am Stadtstrand Las Canteras. Im November liegen hier Hunderte Yachten vor ihrer Atlantiküberquerung.",
          "port",
          "laspalmas"
        ],
        [
          "Mittwoch",
          "ca. 35 sm",
          "Pasito Blanco",
          "Mit dem Passat im Rücken die Ostküste hinunter. Am Nachmittag tauchen die Dünen von Maspalomas auf, gleich dahinter liegt der Hafen.",
          0,
          "pasito"
        ],
        [
          "Donnerstag",
          "ca. 10 sm",
          "Puerto de Mogán",
          "Eine kurze Etappe entlang der Südküste in das Hafenstädtchen mit Kanälen, Brücken und Blumen an jeder Hauswand.",
          1,
          "mogan"
        ],
        [
          "Freitag",
          "ca. 48 sm",
          "Radazul",
          "Früher Start für die Überfahrt zurück nach Teneriffa, den Teide meist schon am Horizont. Letzter Abend im Hafen.",
          0,
          "radazul"
        ],
        [
          "Samstag",
          "Abreise",
          "Radazul",
          "Check-out am Vormittag, Transfer zum Flughafen.",
          0,
          ""
        ]
      ],
      "tip": [
        "Plan B bei viel Wind",
        "Teneriffa entdecken",
        "Weht es zwischen den Inseln zu kräftig, bleibt die Crew auf Teneriffa: Anaga-Küste, Santa Cruz mit dem Ausflug in die Welterbe-Stadt La Laguna und die Südküste bis Las Galletas."
      ]
    },
    "sued": {
      "tab": "Ab Teneriffa Süd",
      "sub": "La Gomera & Wale · Empfehlung",
      "title": "Las Galletas – La Gomera – Los Gigantes – Las Galletas",
      "sm": "ca. 100 sm",
      "lvl": "Auch für Einsteiger",
      "img": "kn-vgr",
      "alt": "Grüne Terrassen und Palmen im Tal von Valle Gran Rey auf La Gomera",
      "intro": "Unsere Empfehlung für den Winter: kurze Wege, die meisten Wal-Chancen und mit La Gomera die ursprünglichste Insel der Kanaren. Hin über das Walschutzgebiet, zurück unter den Klippen von Los Gigantes.",
      "days": [
        [
          "Samstag",
          "Anreise",
          "Las Galletas",
          "Check-in am Nachmittag in der Marina del Sur, nur wenige Kilometer vom Flughafen Teneriffa Süd. Alternativ Start in der Marina San Miguel.",
          0,
          "galletas"
        ],
        [
          "Sonntag",
          "ca. 26 sm",
          "San Sebastián de La Gomera",
          "Überfahrt durch das Schutzgebiet Teno-Rasca, Heimat der Grindwale. San Sebastián war 1492 der letzte Hafen von Kolumbus vor der Fahrt nach Amerika.",
          1,
          "sansebastian"
        ],
        [
          "Montag",
          "ca. 17 sm",
          "Valle Gran Rey",
          "Entlang der wilden Südküste La Gomeras ins „Tal des großen Königs“: Palmenhaine, Terrassenfelder und Sonnenuntergänge, für die man hierher kommt.",
          0,
          "vgr"
        ],
        [
          "Dienstag",
          "Hafentag",
          "Valle Gran Rey",
          "Ausflug in den Nationalpark Garajonay mit seinem Lorbeerwald, vorbei am Felsen Roque de Agando. Abends Almogrote, den würzigen Käseaufstrich der Insel.",
          "port",
          "vgr"
        ],
        [
          "Mittwoch",
          "ca. 10 sm",
          "Playa Santiago",
          "Ein kurzer Tag zum Genießen. Der kleine Fischerort liegt im sonnigen Süden La Gomeras, mit Strandpromenade und Tavernen direkt am Wasser.",
          0,
          "santiago"
        ],
        [
          "Donnerstag",
          "ca. 24 sm",
          "Los Gigantes",
          "Zurück nach Teneriffa, direkt auf die Steilwand der „Riesen“ zu. Ein Anblick, den man vom Land aus nie so erlebt.",
          1,
          "gigantes"
        ],
        [
          "Freitag",
          "ca. 22 sm",
          "Las Galletas",
          "Noch einmal durch Teno-Rasca, die Augen auf dem Wasser. Letzter Abend im Fischerort Las Galletas.",
          0,
          "galletas"
        ],
        [
          "Samstag",
          "Abreise",
          "Las Galletas",
          "Check-out am Vormittag, in wenigen Minuten am Flughafen Teneriffa Süd.",
          0,
          ""
        ]
      ],
      "tip": [
        "Verlängerung · 10 bis 14 Nächte",
        "Weiter nach La Palma oder El Hierro",
        "Mit mehr Zeit segelst du von La Gomera weiter zu den wilden Westinseln: nach La Palma, der „Isla Bonita“, oder nach El Hierro im Südwesten. Die Überfahrten sind mit rund 35 bis 50 Seemeilen länger, dafür erlebst du die ursprünglichsten Inseln der Kanaren. Wir prüfen gerne, ob das zu deinem Termin und deiner Crew passt."
      ]
    },
    "gc": {
      "tab": "Ab Gran Canaria",
      "sub": "Mogán & Teneriffa",
      "title": "Pasito Blanco – Puerto de Mogán – Teneriffa – Puerto de Mogán – Pasito Blanco",
      "sm": "ca. 170 sm",
      "lvl": "Für Crews mit Segellust",
      "img": "kn-mogan",
      "alt": "Panorama des Hafens Puerto de Mogán mit Bergen im Hintergrund",
      "intro": "Start im sonnigen Süden Gran Canarias, zweimal über den Atlantik und dazwischen die Westküste Teneriffas mit dem Walschutzgebiet. Zwei lange Überfahrten, dazwischen entspannte Tage.",
      "days": [
        [
          "Samstag",
          "Anreise",
          "Pasito Blanco",
          "Check-in am Nachmittag im ruhigen Clubhafen Pasito Blanco, gleich neben Maspalomas.",
          0,
          "pasito"
        ],
        [
          "Sonntag",
          "ca. 10 sm",
          "Puerto de Mogán",
          "Einsegeln entlang der Südküste. Am Abend durch die Gassen und über die Brücken von „Klein-Venedig“.",
          1,
          "mogan"
        ],
        [
          "Montag",
          "ca. 50 sm",
          "Las Galletas (Teneriffa)",
          "Früher Start für die Überfahrt nach Teneriffa, vor dir wächst der Teide aus dem Meer. Abends im Fischerort Las Galletas.",
          0,
          "galletas"
        ],
        [
          "Dienstag",
          "ca. 22 sm",
          "Los Gigantes",
          "Durch das Walschutzgebiet Teno-Rasca bis unter die Klippen von Los Gigantes. Grindwale sind hier das ganze Jahr zu Hause.",
          1,
          "gigantes"
        ],
        [
          "Mittwoch",
          "ca. 22 sm",
          "Las Galletas",
          "Zurück an der Küste entlang, mit Zeit für einen weiteren Blick auf Wale und Delfine. Wer mag, macht stattdessen einen Hafentag mit Ausflug zum Teide.",
          0,
          "galletas"
        ],
        [
          "Donnerstag",
          "ca. 50 sm",
          "Puerto de Mogán",
          "Die zweite Überfahrt zurück nach Gran Canaria. Abendessen am Hafen mit fangfrischem Fisch.",
          0,
          "mogan"
        ],
        [
          "Freitag",
          "ca. 10 sm",
          "Pasito Blanco",
          "Gemütlich zurück in den Ausgangshafen, mit Blick auf die Dünen von Maspalomas.",
          0,
          "pasito"
        ],
        [
          "Samstag",
          "Abreise",
          "Pasito Blanco",
          "Check-out am Vormittag, rund eine halbe Stunde zum Flughafen Gran Canaria.",
          0,
          ""
        ]
      ],
      "tip": [
        "Ganz entspannt",
        "Nur Gran Canaria",
        "Wer keine langen Überfahrten möchte, bleibt im Süden Gran Canarias: Pasito Blanco, Puerto Rico und Puerto de Mogán mit kurzen Etappen und viel Zeit an Land. Auch ein Start in Las Palmas ist möglich."
      ]
    }
  },
  "legend": [
    "Ausgangshafen",
    "Zwischenstopp",
    "Gewählte Route",
    "Flughafen"
  ],
  "mapTitle": "Revierkarte der westlichen Kanaren mit Teneriffa, La Gomera und Gran Canaria und den Ausgangshäfen Radazul, Las Galletas und Pasito Blanco",
  "mapCap": "Schematische Revierkarte, nicht zur Navigation. Küstenlinie © OpenStreetMap-Mitwirkende.",
  "mapWords": {
    "tfs": "Flughafen Teneriffa Süd",
    "tfn": "Flughafen Teneriffa Nord",
    "lpa": "Flughafen Gran Canaria",
    "east": "O"
  },
  "expKick": "Erlebnisse an Bord und an Land",
  "expH2": "Was eine Segelwoche auf den Kanaren besonders macht",
  "expIntro": "Es sind Momente, die man aus dem Mittelmeer nicht kennt: der Blas eines Wals neben der Yacht, der Teide über den Wolken und der Hafenabend unter Palmen, während es zu Hause schneit.",
  "tiles": [
    [
      "kn-grindwal",
      "Grindwal taucht im tiefblauen Atlantik vor Teneriffa auf",
      "Grindwale und Delfine",
      "Im Schutzgebiet Teno-Rasca leben Grindwale ganzjährig. Mit etwas Glück zeigen sich Große Tümmler, Meeresschildkröten oder sogar Pottwale."
    ],
    [
      "kn-gigantes",
      "Steilwand von Los Gigantes über dem Meer",
      "Unter den Klippen der Riesen",
      "Die Felswände von Los Gigantes ragen mehrere hundert Meter senkrecht aus dem Meer. Von Deck aus wirken sie noch gewaltiger."
    ],
    [
      "kn-teide",
      "Wolkenmeer unterhalb des Teide-Nationalparks",
      "Über den Wolken am Teide",
      "Ein Hafentag reicht für einen Ausflug in den Teide-Nationalpark, UNESCO-Welterbe. Oft liegt das Wolkenmeer unter dir."
    ],
    [
      "kn-garajonay",
      "Moosbewachsener Lorbeerwald im Nationalpark Garajonay auf La Gomera",
      "Märchenwald auf La Gomera",
      "Der Lorbeerwald des Nationalparks Garajonay ist UNESCO-Welterbe. Und auf La Gomera pfeift man noch: Die Pfeifsprache Silbo Gomero ist immaterielles Kulturerbe."
    ],
    [
      "kn-mogan",
      "Hafen von Puerto de Mogán mit weißen Häusern und Bergen",
      "Abends in Puerto de Mogán",
      "Kanäle, Brücken und Bougainvillea: Das Hafenstädtchen im Süden Gran Canarias heißt nicht umsonst „Klein-Venedig“."
    ],
    [
      "kn-segel",
      "Katamaran unter Segeln auf dem glitzernden Atlantik vor Teneriffa",
      "Echtes Atlantiksegeln",
      "Lange Dünung, stetiger Passat und die nächste Insel immer vor Augen. Hier spürst du, warum Weltumsegler auf den Kanaren Station machen."
    ]
  ],
  "galKick": "Eindrücke",
  "galH2": "Bilder von den Kanaren",
  "galIntro": "Klick auf ein Bild, um es groß zu sehen.",
  "gal": [
    "Steilküste von Los Gigantes, Teneriffa",
    "Grindwal vor der Küste Teneriffas",
    "Marina von San Sebastián de La Gomera",
    "Puerto de Mogán, Gran Canaria",
    "Valle Gran Rey, La Gomera",
    "Hafen von Playa Santiago, La Gomera",
    "Las Teresitas bei Santa Cruz de Tenerife",
    "Dünen von Maspalomas, Gran Canaria",
    "Roque de Agando, La Gomera",
    "Kathedrale Santa Ana, Las Palmas",
    "Anaga-Gebirge, Teneriffa",
    "Wolkenmeer im Teide-Nationalpark",
    "Lorbeerwald im Nationalpark Garajonay",
    "Unter Segeln vor Teneriffa",
    "Sonnenuntergang vor Teneriffa",
    "Abendstimmung an der Küste Teneriffas"
  ],
  "galOpen": "Bild vergrößern",
  "lbClose": "Schließen",
  "lbPrev": "Vorheriges Bild",
  "lbNext": "Nächstes Bild",
  "lbLabel": "Bildansicht",
  "climKick": "Beste Reisezeit",
  "climH2": "Wann ist die beste Zeit zum Segeln auf den Kanaren?",
  "climIntro": "Bei Yacht-Urlaub sind die Kanaren ein **Winterrevier**: Wir bieten Segelreisen von Oktober bis April an. Unser Favorit ist der **November**: Das Meer ist noch warm, die Tage sind angenehm und die Häfen voller Fahrtensegler, die sich für die Atlantiküberquerung bereit machen. Von Dezember bis Februar ist es etwas kühler, im Norden der Inseln regnet es dann häufiger als im sonnigen Süden.",
  "climHead": [
    "Monat",
    "Luft (Tag)",
    "Wasser",
    "So fühlt es sich an"
  ],
  "climate": [
    [
      "Oktober",
      "Spätsommer im Atlantik, das wärmste Wasser der Wintersaison."
    ],
    [
      "November",
      "Unser Favorit: sommerlich warm, Häfen voller Fahrtensegler vor dem Atlantik."
    ],
    [
      "Dezember",
      "Weihnachten und Silvester im T-Shirt, ab und zu ein Schauer."
    ],
    [
      "Januar",
      "Kühlster Monat, frische Abende, ideale Wanderzeit an Land."
    ],
    [
      "Februar",
      "Klare Fernsicht, Karnevalszeit, das Meer ist erfrischend."
    ],
    [
      "März",
      "Die Tage werden länger, das Frühjahr kommt."
    ],
    [
      "April",
      "Saisonausklang mit mildem Wetter und blühenden Inseln."
    ]
  ],
  "climNote": [
    "Gerundete Durchschnittswerte für den Süden Teneriffas. Das tatsächliche Wetter kann abweichen. Im Sommer bieten wir die Kanaren nicht an, dann empfehlen wir dir ",
    "Kroatien",
    ", ",
    "Griechenland",
    " oder die ",
    "Türkei",
    "."
  ],
  "climPaths": [
    "/destinationen/kroatien",
    "/destinationen/griechenland",
    "/destinationen/tuerkei"
  ],
  "reqKick": "Unverbindliche Anfrage",
  "reqH2": "Dein Segelurlaub auf den Kanaren: Angebot in 24 Stunden",
  "reqIntro": "Sag uns, wann und mit wem du segeln möchtest. Wir schicken dir passende Yachten mit Endpreis, inklusive Skipper, wenn gewünscht.",
  "step": [
    "1 · Ausgangshafen",
    "2 · Yacht & Crew",
    "3 · Termin & Gäste",
    "4 · Deine Daten"
  ],
  "opts": {
    "base": [
      "Teneriffa Ost (Radazul / Santa Cruz)",
      "Teneriffa Süd (Las Galletas / San Miguel)",
      "Gran Canaria (Pasito Blanco / Las Palmas)",
      "Bitte beraten"
    ],
    "type": [
      "Katamaran",
      "Segelyacht",
      "Motoryacht",
      "Offen"
    ],
    "crew": [
      "Mit Skipper",
      "Skipper + Hostess",
      "Ohne Skipper (mit Schein)"
    ],
    "dur": [
      "7 Nächte",
      "10 Nächte",
      "14 Nächte",
      "Flexibel"
    ],
    "from": [
      "Wien",
      "München",
      "Frankfurt",
      "Zürich",
      "Anderer"
    ]
  },
  "bareHint": [
    "Ohne Skipper:",
    " Die Kanaren sind ein anspruchsvolles Atlantikrevier. Wir prüfen gerne, ob dein Schein und deine Erfahrung dafür passen."
  ],
  "summerErr": "Die Kanaren bieten wir von Oktober bis April an. Für den Sommer empfehlen wir dir gerne ein anderes Revier.",
  "fArr": "Anreise ab",
  "fDur": "Dauer",
  "fAd": "Erwachsene",
  "fCh": "Kinder",
  "fName": "Vor- und Nachname",
  "fMail": "E-Mail",
  "fTel": "Telefon",
  "fFrom": "Abflughafen",
  "fMsg": "Wünsche (optional)",
  "fMsgPh": "z. B. Walbeobachtung, Kinder an Bord, Geburtstag, Weihnachten an Bord …",
  "sumH": "Deine Anfrage",
  "sumKeys": [
    "Hafen",
    "Yacht",
    "Crew",
    "Anreise",
    "Dauer",
    "Gäste",
    "Abflug"
  ],
  "sumOpen": "noch offen",
  "sumAd": "Erw.",
  "sumCh": "Kinder",
  "sumList": [
    "Kostenlos und unverbindlich",
    "Persönliche Beratung durch unser Team",
    "Endpreis inklusive aller Nebenkosten"
  ],
  "agbA": "Ich akzeptiere die",
  "agbLink": "Datenschutzbestimmungen",
  "agbPath": "/datenschutz",
  "submit": "Angebot anfordern",
  "sending": "Wird gesendet …",
  "note24": "Antwort innerhalb von 24 Stunden.",
  "errFields": "Bitte prüf die markierten Felder.",
  "errAgb": "Bitte bestätige die Datenschutzbestimmungen.",
  "errSend": "Das Senden hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib uns per WhatsApp.",
  "doneH": "Danke, {n}! Deine Anfrage ist bei uns angekommen.",
  "doneP": "Wir melden uns innerhalb von 24 Stunden mit passenden Yachten und Endpreisen für deine Segelreise auf den Kanaren. Eine Bestätigung ist an deine E-Mail-Adresse unterwegs.",
  "doneNew": "Weitere Anfrage",
  "waBtn": "WhatsApp",
  "waText": "Hallo, ich interessiere mich für einen Segelurlaub auf den Kanaren.",
  "travKick": "Anreise & Flüge",
  "travH2": "Anreise zu deiner Segelreise auf den Kanaren",
  "travIntro": "Im Winter fliegen zahlreiche Airlines direkt aus Österreich, Deutschland und der Schweiz auf die Kanaren. Die Flugzeit beträgt rund 4 bis 5 Stunden. Den Transfer zur Yacht organisieren wir gerne für dich.",
  "airFit": "Passt zu deiner Route",
  "airAlt": "Alternative",
  "changeRoute": "Route ändern",
  "airNotes": {
    "ost": "Für die Route **ab Teneriffa Ost** fliegst du am besten nach **Teneriffa Süd**, mit Umstieg auch nach Teneriffa Nord, nur rund 20 km von Radazul.",
    "sued": "Für die Route **ab Teneriffa Süd** fliegst du nach **Teneriffa Süd**, die Marina liegt nur wenige Kilometer entfernt.",
    "gc": "Für die Route **ab Gran Canaria** fliegst du nach **Gran Canaria**, rund 37 km bis Pasito Blanco."
  },
  "trav": [
    [
      "tfs",
      "Flughafen Teneriffa Süd (TFS)",
      "Für Törns ab Las Galletas und San Miguel. Die Marinas liegen nur wenige Kilometer vom Flughafen entfernt. Nach Radazul sind es rund 55 km über die Autobahn.",
      "Der wichtigste Flughafen für Direktflüge aus dem deutschsprachigen Raum."
    ],
    [
      "lpa",
      "Flughafen Gran Canaria (LPA)",
      "Für Törns ab Pasito Blanco und Las Palmas. Nach Pasito Blanco sind es rund 37 km, etwa eine halbe Stunde mit dem Auto.",
      "Ebenfalls mit vielen Direktflügen im Winter."
    ],
    [
      "tfn",
      "Flughafen Teneriffa Nord (TFN)",
      "Rund 20 km von Santa Cruz und Radazul. Hier landen vor allem Flüge vom spanischen Festland, aus dem deutschsprachigen Raum meist mit Umstieg.",
      "Praktisch, wenn du über Madrid oder Barcelona reist."
    ]
  ],
  "flightsHead": [
    "Abflug",
    "Teneriffa Süd",
    "Gran Canaria",
    "Direktflüge im Winter, zum Beispiel mit"
  ],
  "flights": [
    [
      "Wien",
      "Austrian Airlines, Condor"
    ],
    [
      "München",
      "Discover Airlines, Condor"
    ],
    [
      "Frankfurt",
      "Discover Airlines, Condor"
    ],
    [
      "Zürich",
      "Edelweiss, Condor"
    ]
  ],
  "flightsNote": "Stand Winterflugplan 2026/27. Flugtage und Airlines ändern sich je nach Saison, wir prüfen gerne die passenden Flüge zu deinem Wechseltag. Vor Ort zahlst du in Euro. Die Kanaren gehören zur EU, liegen aber außerhalb des EU-Zollgebiets: Für Mitbringsel gelten Freimengen.",
  "faqH": "Häufige Fragen zum Segeln auf den Kanaren",
  "faq": [
    [
      "Kann man im Winter auf den Kanaren segeln?",
      "Ja, die Kanaren sind das klassische Winterrevier für Segler. Im Süden Teneriffas liegt die Tagestemperatur im November bei rund 25 °C und im Januar bei rund 22 °C, das Wasser hat im Winter etwa 19 bis 22 °C. Yacht-Urlaub bietet Segelreisen auf den Kanaren von Oktober bis April an."
    ],
    [
      "Ist Segeln auf den Kanaren schwierig?",
      "Die Kanaren sind anspruchsvoller als das Mittelmeer: Zwischen den Inseln wird der Passat oft beschleunigt, die Atlantikdünung ist höher und die Überfahrten dauern 4 bis 9 Stunden. Mit einem erfahrenen Skipper an Bord genießt du das Revier entspannt, er wählt das passende Wetterfenster und kennt die Häfen."
    ],
    [
      "Brauche ich für eine Segelreise auf den Kanaren einen Segelschein?",
      "Nein, wenn du mit Skipper reist, und genau das empfehlen wir auf den Kanaren. Wer selbst skippern möchte, braucht einen gültigen Bootsführerschein für das Meer, ein Funkzeugnis und Erfahrung mit Atlantikbedingungen. Wir prüfen gerne, ob dein Schein anerkannt wird."
    ],
    [
      "Welche Route ist die beste für Einsteiger und Familien?",
      "Die Route ab Teneriffa Süd nach La Gomera. Die Überfahrten sind mit 10 bis 26 Seemeilen am kürzesten, die Marinas liegen nur wenige Kilometer vom Flughafen Teneriffa Süd entfernt und unterwegs hast du die besten Chancen auf Grindwale und Delfine."
    ],
    [
      "Wo sieht man auf den Kanaren Wale und Delfine?",
      "Zwischen der Südwestküste Teneriffas und La Gomera liegt das Meeresschutzgebiet Teno-Rasca, Europas erstes von der World Cetacean Alliance ausgezeichnetes Walschutzgebiet. Hier leben mehrere hundert Grindwale das ganze Jahr, dazu Große Tümmler. Unsere Routen ab Teneriffa Süd und ab Gran Canaria führen direkt hindurch. Sichtungen sind wahrscheinlich, aber nicht garantiert."
    ],
    [
      "Ankern wir in Buchten oder liegen wir im Hafen?",
      "Meist im Hafen. Geschützte Ankerbuchten sind auf den Kanaren selten, deshalb übernachtest du fast immer in Marinas oder kleinen Inselhäfen. Um den Liegeplatz kümmert sich dein Yacht-Urlaub-Skipper. Tagsüber legt dein Skipper bei ruhigem Wetter gerne einen Badestopp ein."
    ],
    [
      "Wie viele Seemeilen segelt man pro Woche?",
      "Unsere Routenvorschläge haben zwischen rund 100 und 170 Seemeilen und bleiben immer unter 200 Seemeilen pro Woche. Die Route nach La Gomera ist die kürzeste, die Zwei-Insel-Törns mit Gran Canaria enthalten zwei bis drei längere Überfahrten."
    ],
    [
      "Was tun gegen Seekrankheit?",
      "Wer empfindlich ist, wählt die Route ab Teneriffa Süd mit den kürzesten Etappen und bucht einen Katamaran, der deutlich weniger schaukelt. Bewährt haben sich ausreichend Schlaf, leichtes Essen, frische Luft an Deck und ein Mittel aus der Apotheke, das du vor der Abfahrt nimmst. Frag dazu am besten in der Arztpraxis oder Apotheke nach."
    ],
    [
      "Welche Flughäfen und Direktflüge gibt es?",
      "Für Teneriffa fliegst du nach Teneriffa Süd (TFS), für Gran Canaria nach Gran Canaria (LPA). Im Winterflugplan gibt es Direktflüge ab Wien, München, Frankfurt und Zürich, zum Beispiel mit Austrian Airlines, Discover Airlines, Condor und Edelweiss. Die Flugzeit beträgt rund 4 bis 5 Stunden."
    ],
    [
      "Warum bietet Yacht-Urlaub die Kanaren nicht im Sommer an?",
      "Bei uns sind die Kanaren ein reines Winterrevier von Oktober bis April. Für den Sommer empfehlen wir dir Kroatien, Griechenland oder die Türkei."
    ],
    [
      "Katamaran oder Segelyacht?",
      "Der Katamaran bietet viel Platz, liegt ruhiger in der Welle und hat große Liegeflächen, ideal für Familien und Freundesgruppen. Die Segelyacht ist günstiger und bietet echtes Atlantik-Segelgefühl. Auf den Kanaren stehen Katamarane um 40 Fuß und Segelyachten von etwa 38 bis 55 Fuß zur Auswahl."
    ],
    [
      "Brauche ich für die Kanaren einen Reisepass?",
      "Die Kanaren gehören zu Spanien und damit zur EU. Staatsangehörige aus Deutschland, Österreich und der Schweiz reisen mit gültigem Personalausweis oder Reisepass ein. Die Inseln liegen aber außerhalb des EU-Zollgebiets, deshalb gelten für Einkäufe Freimengen. Bitte prüf vor der Reise die aktuellen Bestimmungen."
    ]
  ],
  "ctaKick": "Persönliche Beratung",
  "ctaH2": "Teneriffa, La Gomera oder Gran Canaria?",
  "ctaText": "Wir sagen dir ehrlich, welche Route zu deiner Crew, deiner Segelerfahrung und deinem Reisetermin passt. Ruf an oder schreib uns.",
  "ctaBtn": "Angebot anfragen →",
  "ctaWa": "WhatsApp +43 660 2652481",
  "ctaPhone": "Telefon +43 1 997 15 82 · Mo–Fr 10–19 Uhr, Sa 13–17 Uhr",
  "creditsIntro": "Fotos: Anaga-Gebirge, Abendstimmung und Atlantikdünung: Yacht-Urlaub. Weitere Fotos über Wikimedia Commons: ",
  "creditsOutro": " Revierkarte schematisch, nicht zur Navigation, Küstenlinie © OpenStreetMap-Mitwirkende (ODbL).",
  "credits": [
    [
      "Los Gigantes",
      "Diego Delso",
      "CC BY-SA 3.0",
      "Los_Gigantes,_Tenerife,_Espa%C3%B1a,_2012-12-16,_DD_10.jpg"
    ],
    [
      "San Sebastián de La Gomera",
      "Paweł Kuźniar (Jojo)",
      "CC BY-SA 4.0",
      "San_Sebastian_de_La_Gomera_marina.jpg"
    ],
    [
      "Valle Gran Rey",
      "Llez",
      "CC BY-SA 3.0",
      "Valle_Gran_Rey_-_La_Gomera_02.jpg"
    ],
    [
      "Playa Santiago",
      "dronepicr",
      "CC BY 2.0",
      "Puerto_de_Playa_Santiago_port_on_La_Gomera,_Spain_(48293800967).jpg"
    ],
    [
      "Puerto de Mogán",
      "Marc Ryckaert (MJJR)",
      "CC BY 3.0",
      "GC_Puerto_de_Mogan_R01.jpg"
    ],
    [
      "Kathedrale Santa Ana",
      "Victor R. Ruiz",
      "CC BY-SA 2.0",
      "Catedral_de_Las_Palmas_de_Gran_Canaria_(2).jpg"
    ],
    [
      "Dünen von Maspalomas",
      "Marc Ryckaert (MJJR)",
      "CC BY 3.0",
      "GC_Dunas_de_Maspalomas_R04.jpg"
    ],
    [
      "Grindwal",
      "espinya",
      "CC BY-SA 3.0",
      "Ballenas_en_el_Sur_de_Tenerife_(spain)_-_panoramio.jpg"
    ],
    [
      "Teide",
      "Kawon Kez Sel",
      "CC0",
      "Sea_of_Clouds,_Teide_National_Park,_Tenerife,_December_2025.jpg"
    ],
    [
      "Garajonay",
      "H. Zell",
      "CC BY-SA 3.0",
      "Laurisilva_-_La_Gomera_01.jpg"
    ],
    [
      "Las Teresitas",
      "Mike Peel (www.mikepeel.net)",
      "CC BY-SA 4.0",
      "At_Tenerife_2022_079.jpg"
    ],
    [
      "Roque de Agando",
      "Till Niermann",
      "CC BY-SA 3.0",
      "La_Gomera_-_Roque_Agando.jpg"
    ],
    [
      "Unter Segeln vor Teneriffa",
      "Dietmar Rabich",
      "CC BY-SA 4.0",
      "Costa_Adeje_(Tenerife,_Spain),_Segelboot_auf_dem_Atlantischen_Ozean_--_2026_--_4997.jpg"
    ],
    [
      "Sonnenuntergang",
      "TimOve",
      "CC BY 2.0",
      "Sailboat_and_sea_scooter_at_sunset_in_Tenerife.jpg"
    ]
  ],
  "dateLoc": "de-DE",
  "tdSchemaName": "Segeln auf den Kanaren – Teneriffa, La Gomera & Gran Canaria",
  "tdSchemaDesc": "Segelreise im Winter auf den Kanaren: Routenvorschläge ab Teneriffa (Las Galletas, Radazul) und Gran Canaria (Pasito Blanco) mit Skipper, Oktober bis April.",
  "tdTourist": [
    "Segelurlaub",
    "Wintersonne",
    "Walbeobachtung",
    "Gruppenreise"
  ],
  "attractions": [
    "Teide-Nationalpark",
    "Los Gigantes",
    "Meeresschutzgebiet Teno-Rasca",
    "La Gomera",
    "Nationalpark Garajonay",
    "Valle Gran Rey",
    "Puerto de Mogán",
    "Dünen von Maspalomas",
    "Vegueta (Las Palmas)",
    "Las Teresitas"
  ]
}

export const EN: KnTexts = {
  "seoTitle": "Sailing the Canary Islands in Winter: Cruises from Tenerife & Gran Canaria | Yacht-Holiday",
  "seoDesc": "Sailing holiday in the Canary Islands in winter: cruise with skipper from Tenerife or Gran Canaria, with La Gomera and whale chances. October to April, quote in 24 hours.",
  "crumbDest": "Destinations",
  "crumbHere": "Canary Islands",
  "destPath": "/en/destinations",
  "breadAll": "Destinations",
  "heroAlt": "The sheer cliffs of Los Gigantes on Tenerife drop straight into the deep blue Atlantic",
  "badge": "Winter season October to April",
  "eyebrow": "Tenerife · La Gomera · Gran Canaria",
  "h1": "Sailing the Canary Islands: your summer while it is winter at home",
  "lead": "Around 4 to 5 hours of flying south, and you are on deck in a T-shirt. Volcanic islands, pilot whales off the bow and evenings in small Atlantic harbours. Your cruise with skipper from Tenerife or Gran Canaria, in November and all winter long.",
  "tagHi": "Highlight",
  "tagPort": "Port day",
  "ctaOffer": "Quote within 24 hrs →",
  "ctaRoutes": "View routes",
  "whyKick": "Why the Canary Islands in winter",
  "whyH2": "A sailing holiday in the Canary Islands: whales, volcanoes and sun instead of fog",
  "whyIntro": "When the season ends in the Mediterranean, it begins in the Canary Islands. Between Tenerife, La Gomera and Gran Canaria you sail on the Atlantic: with the Teide in view, whales in your wake and harbours where cruising sailors from all over the world meet. An area for everyone who wants one more summer in November.",
  "why": [
    [
      "Summer in November",
      "In the south of Tenerife the air reaches an average of around 25 °C in November and the sea about 22 °C. Even in January it is usually around 22 °C during the day."
    ],
    [
      "Whales off the bow",
      "The Teno-Rasca sanctuary lies between Tenerife and La Gomera. Hundreds of pilot whales live here all year round, and dolphins often accompany the yacht."
    ],
    [
      "Volcanoes and sea cliffs",
      "The Teide at 3,715 m, the sheer walls of Los Gigantes and the green ravines of La Gomera: scenery you only see like this from the water."
    ],
    [
      "Canarian flavours",
      "Papas arrugadas with mojo, fresh fish, wine from volcanic soil and a barraquito in the evening: the harbours are small and the food is warm and hearty."
    ]
  ],
  "answer": "In short: with Yacht-Holiday you start a sailing holiday in the Canary Islands from **Tenerife** (Las Galletas, San Miguel, Radazul, Santa Cruz) or from **Gran Canaria** (Pasito Blanco, Las Palmas). The best time is **October to April**, especially November. You arrive via Tenerife South or Gran Canaria airport, with direct flights from Vienna, Munich, Frankfurt and Zurich. The Atlantic is more demanding than the Mediterranean, which is why we recommend a cruise with skipper.",
  "sideH": "Travel facts Canary Islands",
  "side": [
    [
      "Islands",
      "Tenerife, La Gomera, Gran Canaria"
    ],
    [
      "Departure ports",
      "Las Galletas, San Miguel, Radazul, Santa Cruz, Pasito Blanco, Las Palmas"
    ],
    [
      "Season",
      "October to April"
    ],
    [
      "November",
      "Air approx. 25 °C, water approx. 22 °C"
    ],
    [
      "Changeover day",
      "usually Saturday"
    ],
    [
      "Duration",
      "from 7 nights"
    ],
    [
      "Routes",
      "approx. 100 to 170 nm per week"
    ],
    [
      "Yachts",
      "Catamaran, sailing yacht, motor yacht"
    ],
    [
      "Skipper",
      "recommended, hostess on request"
    ],
    [
      "Airports",
      "Tenerife South (TFS), Gran Canaria (LPA)"
    ],
    [
      "Time zone",
      "1 hour behind Vienna, Munich and Zurich"
    ]
  ],
  "sideBtn": "Request a quote →",
  "honKick": "To be honest",
  "honH2": "Atlantic instead of Mediterranean: what you should know before sailing the Canary Islands",
  "honIntro": "The Canary Islands are not a bay-hopping area like Croatia or Turkey. If you know that, you will have one of the best sailing weeks of the year here. So that your expectations match, we say it openly:",
  "hon": [
    [
      "Swell and acceleration winds",
      "Between the islands the trade wind is often accelerated, and in these zones it can blow at 25 to 30 knots, with an Atlantic swell clearly higher than in the Mediterranean. Your skipper picks a suitable weather window and usually starts the crossings early in the morning."
    ],
    [
      "Harbours instead of anchorages",
      "Sheltered anchorages are rare. You spend the nights almost always in marinas and small island harbours, with showers, restaurants and life on the pontoon. In winter the harbours are busy, and your skipper arranges the berths."
    ],
    [
      "Longer legs",
      "The islands lie further apart than in the Adriatic. A crossing takes 4 to 9 hours depending on the route. In between there are short legs and port days for trips ashore."
    ],
    [
      "Refreshing water",
      "At 19 to 22 °C in winter the sea is refreshing for swimming. Many guests pack a thin wetsuit."
    ]
  ],
  "honImg": "kn-yuwelle",
  "honAlt": "Atlantic swell breaking on a lava coast, with a volcanic island in the background",
  "honCap": "This is what the Atlantic looks like on the coasts of the Canary Islands: powerful and beautiful.",
  "honTip": [
    "Our tip:",
    " If you get seasick easily, start from Tenerife South with the route to La Gomera. The legs are shortest there. For crews who love sailing, the two-island cruises between Tenerife and Gran Canaria are a real Atlantic experience."
  ],
  "basesKick": "The departure ports",
  "basesH2": "Tenerife or Gran Canaria: which departure port suits you?",
  "basesIntro": "Our yachts are based in the south and east of Tenerife and on Gran Canaria. Here is the quick comparison, from north to south.",
  "baseLabels": [
    "Airport",
    "Ideal for",
    "Highlights"
  ],
  "baseBtn": "View route",
  "bases": [
    {
      "id": "ost",
      "img": "kn-teresitas",
      "name": "Tenerife East",
      "tag": "Radazul · Santa Cruz",
      "alt": "Golden beach of Las Teresitas near Santa Cruz de Tenerife",
      "air": "Tenerife North approx. 20 km, Tenerife South approx. 55 km",
      "best": "Keen sailing crews and island collectors",
      "hi": "Anaga mountains, Las Teresitas, Las Palmas",
      "text": "The island capital Santa Cruz, the green Anaga mountains and the hop across to Gran Canaria: ideal for a two-island cruise."
    },
    {
      "id": "sued",
      "img": "kn-sansebastian",
      "name": "Tenerife South",
      "tag": "Las Galletas · San Miguel",
      "alt": "Aerial view of the marina of San Sebastián de La Gomera",
      "air": "Tenerife South, just a few kilometres",
      "best": "Beginners, families and whale fans",
      "hi": "La Gomera, Teno-Rasca, Los Gigantes",
      "text": "Most of our yachts are based here. A short transfer from the airport, the shortest crossings and La Gomera right opposite."
    },
    {
      "id": "gc",
      "img": "kn-dunas",
      "name": "Gran Canaria",
      "tag": "Pasito Blanco · Las Palmas",
      "alt": "Sand dunes of Maspalomas with the sea in the background",
      "air": "Gran Canaria, approx. 37 km",
      "best": "Sun seekers and food lovers",
      "hi": "Puerto de Mogán, Maspalomas, Los Gigantes",
      "text": "The sunny south of Gran Canaria with the dunes of Maspalomas and the harbour town of Mogán. On request also from the capital Las Palmas."
    }
  ],
  "routesKick": "Route suggestions · 7 nights each · max. 200 nautical miles",
  "routesH2": "Sailing the Canary Islands: three routes between Tenerife, La Gomera and Gran Canaria",
  "routesIntro": "Our routes are a framework, not a timetable. On the Atlantic the weather has a say: your skipper adapts legs and order to wind, swell and your wishes.",
  "tabsLabel": "Choose a route",
  "nights7": "7 nights",
  "changeDay": "Changeover day Saturday",
  "roundTrip": "Round trip",
  "askRoute": "Enquire about this route",
  "routes": {
    "ost": {
      "tab": "From Tenerife East",
      "sub": "Two islands · Gran Canaria",
      "title": "Radazul – Santa Cruz – Las Palmas – Puerto de Mogán – Radazul",
      "sm": "approx. 165 nm",
      "lvl": "For crews who love sailing",
      "img": "kn-vegueta",
      "alt": "Santa Ana Cathedral in the old town of Vegueta in Las Palmas",
      "intro": "The big two-island cruise: from the island capital Santa Cruz across the Atlantic to Las Palmas, down the east coast of Gran Canaria to the dunes of Maspalomas and back to Tenerife. Three longer crossings and plenty of real sailing.",
      "days": [
        [
          "Saturday",
          "Arrival",
          "Radazul",
          "Check-in in the afternoon at the harbour of Radazul, just south of Santa Cruz. First dinner with a view over the Atlantic.",
          0,
          "radazul"
        ],
        [
          "Sunday",
          "approx. 16 nm",
          "Las Teresitas & Santa Cruz",
          "A swim stop off Las Teresitas, the golden beach at the foot of the Anaga mountains, whose pale sand once came from the Sahara. In the evening you moor in the marina in the middle of Santa Cruz.",
          0,
          "teresitas"
        ],
        [
          "Monday",
          "approx. 55 nm",
          "Las Palmas de Gran Canaria",
          "The big leg across the Atlantic, round the La Isleta peninsula and into the harbour of Las Palmas. Keep an eye out for dolphins.",
          0,
          "laspalmas"
        ],
        [
          "Tuesday",
          "Port day",
          "Las Palmas",
          "Time for the old town of Vegueta with Santa Ana Cathedral and the Columbus House, then a swim at the city beach of Las Canteras. In November hundreds of yachts lie here before crossing the Atlantic.",
          "port",
          "laspalmas"
        ],
        [
          "Wednesday",
          "approx. 35 nm",
          "Pasito Blanco",
          "With the trade wind behind you down the east coast. In the afternoon the dunes of Maspalomas come into view, and the harbour lies just behind them.",
          0,
          "pasito"
        ],
        [
          "Thursday",
          "approx. 10 nm",
          "Puerto de Mogán",
          "A short hop along the south coast to the harbour town with canals, bridges and flowers on every house wall.",
          1,
          "mogan"
        ],
        [
          "Friday",
          "approx. 48 nm",
          "Radazul",
          "An early start for the crossing back to Tenerife, with the Teide usually on the horizon already. Last evening in the harbour.",
          0,
          "radazul"
        ],
        [
          "Saturday",
          "Departure",
          "Radazul",
          "Check-out in the morning, transfer to the airport.",
          0,
          ""
        ]
      ],
      "tip": [
        "Plan B for strong winds",
        "Discover Tenerife",
        "If it blows too hard between the islands, the crew stays on Tenerife: the Anaga coast, Santa Cruz with a trip to the World Heritage town of La Laguna, and the south coast down to Las Galletas."
      ]
    },
    "sued": {
      "tab": "From Tenerife South",
      "sub": "La Gomera & whales · our recommendation",
      "title": "Las Galletas – La Gomera – Los Gigantes – Las Galletas",
      "sm": "approx. 100 nm",
      "lvl": "Also for beginners",
      "img": "kn-vgr",
      "alt": "Green terraces and palm trees in the Valle Gran Rey valley on La Gomera",
      "intro": "Our winter recommendation: short distances, the best chances of whales and, with La Gomera, the most unspoilt of the Canary Islands. You go out across the whale sanctuary and come back beneath the cliffs of Los Gigantes.",
      "days": [
        [
          "Saturday",
          "Arrival",
          "Las Galletas",
          "Check-in in the afternoon in the Marina del Sur, just a few kilometres from Tenerife South airport. Alternatively you can start from San Miguel marina.",
          0,
          "galletas"
        ],
        [
          "Sunday",
          "approx. 26 nm",
          "San Sebastián de La Gomera",
          "The crossing leads through the Teno-Rasca sanctuary, home of the pilot whales. In 1492 San Sebastián was the last port Columbus called at before sailing to America.",
          1,
          "sansebastian"
        ],
        [
          "Monday",
          "approx. 17 nm",
          "Valle Gran Rey",
          "Along the wild south coast of La Gomera into the \"Valley of the Great King\": palm groves, terraced fields and the sunsets people come here for.",
          0,
          "vgr"
        ],
        [
          "Tuesday",
          "Port day",
          "Valle Gran Rey",
          "A trip into Garajonay National Park with its laurel forest, past the rock of Roque de Agando. In the evening almogrote, the island's spicy cheese spread.",
          "port",
          "vgr"
        ],
        [
          "Wednesday",
          "approx. 10 nm",
          "Playa Santiago",
          "A short day to enjoy. The little fishing village lies in the sunny south of La Gomera, with a seafront promenade and tavernas right at the water.",
          0,
          "santiago"
        ],
        [
          "Thursday",
          "approx. 24 nm",
          "Los Gigantes",
          "Back to Tenerife, heading straight for the wall of the \"Giants\". A sight you never get from the land like this.",
          1,
          "gigantes"
        ],
        [
          "Friday",
          "approx. 22 nm",
          "Las Galletas",
          "Once more through Teno-Rasca, eyes on the water. Last evening in the fishing village of Las Galletas.",
          0,
          "galletas"
        ],
        [
          "Saturday",
          "Departure",
          "Las Galletas",
          "Check-out in the morning, and you are at Tenerife South airport within minutes.",
          0,
          ""
        ]
      ],
      "tip": [
        "Extension · 10 to 14 nights",
        "On to La Palma or El Hierro",
        "With more time you sail on from La Gomera to the wild western islands: to La Palma, the \"Isla Bonita\", or to El Hierro in the south-west. The crossings are longer at around 35 to 50 nautical miles, but you get to know the most unspoilt of the Canary Islands. We are happy to check whether this suits your dates and your crew."
      ]
    },
    "gc": {
      "tab": "From Gran Canaria",
      "sub": "Mogán & Tenerife",
      "title": "Pasito Blanco – Puerto de Mogán – Tenerife – Puerto de Mogán – Pasito Blanco",
      "sm": "approx. 170 nm",
      "lvl": "For crews who love sailing",
      "img": "kn-mogan",
      "alt": "Panorama of the harbour of Puerto de Mogán with mountains in the background",
      "intro": "You start in the sunny south of Gran Canaria, cross the Atlantic twice and sail the west coast of Tenerife with its whale sanctuary in between. Two long crossings, with relaxed days in between.",
      "days": [
        [
          "Saturday",
          "Arrival",
          "Pasito Blanco",
          "Check-in in the afternoon in the quiet club harbour of Pasito Blanco, right next to Maspalomas.",
          0,
          "pasito"
        ],
        [
          "Sunday",
          "approx. 10 nm",
          "Puerto de Mogán",
          "Sailing in along the south coast. In the evening you stroll through the lanes and over the bridges of \"Little Venice\".",
          1,
          "mogan"
        ],
        [
          "Monday",
          "approx. 50 nm",
          "Las Galletas (Tenerife)",
          "An early start for the crossing to Tenerife, with the Teide rising out of the sea ahead of you. In the evening you moor in the fishing village of Las Galletas.",
          0,
          "galletas"
        ],
        [
          "Tuesday",
          "approx. 22 nm",
          "Los Gigantes",
          "Through the Teno-Rasca whale sanctuary to beneath the cliffs of Los Gigantes. Pilot whales live here all year round.",
          1,
          "gigantes"
        ],
        [
          "Wednesday",
          "approx. 22 nm",
          "Las Galletas",
          "Back along the coast, with time for another look out for whales and dolphins. If you prefer, take a port day with a trip to the Teide instead.",
          0,
          "galletas"
        ],
        [
          "Thursday",
          "approx. 50 nm",
          "Puerto de Mogán",
          "The second crossing, back to Gran Canaria. Dinner at the harbour with freshly caught fish.",
          0,
          "mogan"
        ],
        [
          "Friday",
          "approx. 10 nm",
          "Pasito Blanco",
          "A short hop to the home harbour, with a view of the dunes of Maspalomas.",
          0,
          "pasito"
        ],
        [
          "Saturday",
          "Departure",
          "Pasito Blanco",
          "Check-out in the morning, about half an hour to Gran Canaria airport.",
          0,
          ""
        ]
      ],
      "tip": [
        "Nice and relaxed",
        "Gran Canaria only",
        "If you do not want long crossings, stay in the south of Gran Canaria: Pasito Blanco, Puerto Rico and Puerto de Mogán with short legs and plenty of time ashore. A start in Las Palmas is possible too."
      ]
    }
  },
  "legend": [
    "Departure port",
    "Stopover",
    "Selected route",
    "Airport"
  ],
  "mapTitle": "Chart of the western Canary Islands with Tenerife, La Gomera and Gran Canaria and the departure ports Radazul, Las Galletas and Pasito Blanco",
  "mapCap": "Schematic map, not for navigation. Coastline © OpenStreetMap contributors.",
  "mapWords": {
    "tfs": "Tenerife South Airport",
    "tfn": "Tenerife North Airport",
    "lpa": "Gran Canaria Airport",
    "east": "E"
  },
  "expKick": "Experiences on board and ashore",
  "expH2": "What makes a sailing week in the Canary Islands special",
  "expIntro": "These are moments you do not know from the Mediterranean: the blow of a whale next to the yacht, the Teide above the clouds and a harbour evening under palm trees while it snows at home.",
  "tiles": [
    [
      "kn-grindwal",
      "Pilot whale surfacing in the deep blue Atlantic off Tenerife",
      "Pilot whales and dolphins",
      "Pilot whales live in the Teno-Rasca sanctuary all year round. With a bit of luck you may also see bottlenose dolphins, sea turtles or even sperm whales."
    ],
    [
      "kn-gigantes",
      "Cliff wall of Los Gigantes above the sea",
      "Beneath the cliffs of the Giants",
      "The rock walls of Los Gigantes rise several hundred metres straight out of the sea. From the deck they look even mightier."
    ],
    [
      "kn-teide",
      "Sea of clouds below Teide National Park",
      "Above the clouds on the Teide",
      "One port day is enough for a trip into Teide National Park, a UNESCO World Heritage Site. Often the sea of clouds lies below you."
    ],
    [
      "kn-garajonay",
      "Moss-covered laurel forest in Garajonay National Park on La Gomera",
      "Fairy-tale forest on La Gomera",
      "The laurel forest of Garajonay National Park is a UNESCO World Heritage Site. And on La Gomera people still whistle: the whistled language Silbo Gomero is intangible cultural heritage."
    ],
    [
      "kn-mogan",
      "Harbour of Puerto de Mogán with white houses and mountains",
      "Evenings in Puerto de Mogán",
      "Canals, bridges and bougainvillea: the harbour town in the south of Gran Canaria is not called \"Little Venice\" for nothing."
    ],
    [
      "kn-segel",
      "Catamaran under sail on the glittering Atlantic off Tenerife",
      "Real Atlantic sailing",
      "Long swell, a steady trade wind and the next island always in sight. Here you feel why world cruisers stop over in the Canary Islands."
    ]
  ],
  "galKick": "Impressions",
  "galH2": "Pictures from the Canary Islands",
  "galIntro": "Click a picture to see it larger.",
  "gal": [
    "Cliff coast of Los Gigantes, Tenerife",
    "Pilot whale off the coast of Tenerife",
    "Marina of San Sebastián de La Gomera",
    "Puerto de Mogán, Gran Canaria",
    "Valle Gran Rey, La Gomera",
    "Harbour of Playa Santiago, La Gomera",
    "Las Teresitas near Santa Cruz de Tenerife",
    "Dunes of Maspalomas, Gran Canaria",
    "Roque de Agando, La Gomera",
    "Santa Ana Cathedral, Las Palmas",
    "Anaga mountains, Tenerife",
    "Sea of clouds in Teide National Park",
    "Laurel forest in Garajonay National Park",
    "Under sail off Tenerife",
    "Sunset off Tenerife",
    "Evening mood on the coast of Tenerife"
  ],
  "galOpen": "Enlarge picture",
  "lbClose": "Close",
  "lbPrev": "Previous picture",
  "lbNext": "Next picture",
  "lbLabel": "Picture view",
  "climKick": "Best time to travel",
  "climH2": "When is the best time to sail the Canary Islands?",
  "climIntro": "With Yacht-Holiday the Canary Islands are a **winter destination**: we offer sailing holidays from October to April. Our favourite is **November**: the sea is still warm, the days are pleasant and the harbours are full of cruising sailors getting ready for the Atlantic crossing. From December to February it is a little cooler, and the north of the islands sees more rain than the sunny south.",
  "climHead": [
    "Month",
    "Air (day)",
    "Water",
    "What it feels like"
  ],
  "climate": [
    [
      "October",
      "Late summer on the Atlantic, the warmest water of the winter season."
    ],
    [
      "November",
      "Our favourite: summery warm, harbours full of cruising sailors ahead of the Atlantic."
    ],
    [
      "December",
      "Christmas and New Year in a T-shirt, with the odd shower."
    ],
    [
      "January",
      "The coolest month, fresh evenings, ideal hiking weather ashore."
    ],
    [
      "February",
      "Clear views, carnival time, the sea is refreshing."
    ],
    [
      "March",
      "The days get longer, spring is on its way."
    ],
    [
      "April",
      "End of the season with mild weather and blooming islands."
    ]
  ],
  "climNote": [
    "Rounded averages for the south of Tenerife. Actual weather may differ. We do not offer the Canary Islands in summer; then we recommend ",
    "Croatia",
    ", ",
    "Greece",
    " or ",
    "Turkey",
    "."
  ],
  "climPaths": [
    "/en/destinations/croatia",
    "/en/destinations/greece",
    "/en/destinations/turkey"
  ],
  "reqKick": "Non-binding enquiry",
  "reqH2": "Your sailing holiday in the Canary Islands: quote within 24 hours",
  "reqIntro": "Tell us when and with whom you would like to sail. We will send you suitable yachts with a final price, including a skipper if you wish.",
  "step": [
    "1 · Departure port",
    "2 · Yacht & crew",
    "3 · Dates & guests",
    "4 · Your details"
  ],
  "opts": {
    "base": [
      "Tenerife East (Radazul / Santa Cruz)",
      "Tenerife South (Las Galletas / San Miguel)",
      "Gran Canaria (Pasito Blanco / Las Palmas)",
      "Please advise me"
    ],
    "type": [
      "Catamaran",
      "Sailing yacht",
      "Motor yacht",
      "Open"
    ],
    "crew": [
      "With skipper",
      "Skipper + hostess",
      "Without skipper (with licence)"
    ],
    "dur": [
      "7 nights",
      "10 nights",
      "14 nights",
      "Flexible"
    ],
    "from": [
      "Vienna",
      "Munich",
      "Frankfurt",
      "Zurich",
      "Other"
    ]
  },
  "bareHint": [
    "Without skipper:",
    " The Canary Islands are a demanding Atlantic area. We are happy to check whether your licence and experience are suitable."
  ],
  "summerErr": "We offer the Canary Islands from October to April. For the summer we are happy to recommend another sailing area.",
  "fArr": "Arrival from",
  "fDur": "Duration",
  "fAd": "Adults",
  "fCh": "Children",
  "fName": "First and last name",
  "fMail": "E-mail",
  "fTel": "Phone",
  "fFrom": "Departure airport",
  "fMsg": "Wishes (optional)",
  "fMsgPh": "e.g. whale watching, children on board, birthday, Christmas on board …",
  "sumH": "Your enquiry",
  "sumKeys": [
    "Port",
    "Yacht",
    "Crew",
    "Arrival",
    "Duration",
    "Guests",
    "Departure"
  ],
  "sumOpen": "still open",
  "sumAd": "adults",
  "sumCh": "children",
  "sumList": [
    "Free of charge and non-binding",
    "Personal advice from our team",
    "Final price including all extra costs"
  ],
  "agbA": "I accept the",
  "agbLink": "privacy policy",
  "agbPath": "/en/data-privacy",
  "submit": "Request a quote",
  "sending": "Sending …",
  "note24": "Reply within 24 hours.",
  "errFields": "Please check the highlighted fields.",
  "errAgb": "Please confirm the privacy policy.",
  "errSend": "Sending unfortunately did not work. Please try again or write to us on WhatsApp.",
  "doneH": "Thank you, {n}! Your enquiry has reached us.",
  "doneP": "We will get back to you within 24 hours with suitable yachts and final prices for your sailing holiday in the Canary Islands. A confirmation is on its way to your e-mail address.",
  "doneNew": "Another enquiry",
  "waBtn": "WhatsApp",
  "waText": "Hello, I am interested in a sailing holiday in the Canary Islands.",
  "travKick": "Getting there & flights",
  "travH2": "Getting to your sailing holiday in the Canary Islands",
  "travIntro": "In winter numerous airlines fly direct from Austria, Germany and Switzerland to the Canary Islands. The flight takes around 4 to 5 hours. We are happy to organise the transfer to the yacht for you.",
  "airFit": "Fits your route",
  "airAlt": "Alternative",
  "changeRoute": "Change route",
  "airNotes": {
    "ost": "For the route **from Tenerife East** it is best to fly to **Tenerife South**, or with a change to Tenerife North, only about 20 km from Radazul.",
    "sued": "For the route **from Tenerife South** you fly to **Tenerife South**, and the marina is only a few kilometres away.",
    "gc": "For the route **from Gran Canaria** you fly to **Gran Canaria**, about 37 km to Pasito Blanco."
  },
  "trav": [
    [
      "tfs",
      "Tenerife South Airport (TFS)",
      "For cruises from Las Galletas and San Miguel. The marinas are only a few kilometres from the airport. To Radazul it is about 55 km by motorway.",
      "The most important airport for direct flights from the German-speaking countries."
    ],
    [
      "lpa",
      "Gran Canaria Airport (LPA)",
      "For cruises from Pasito Blanco and Las Palmas. To Pasito Blanco it is about 37 km, roughly half an hour by car.",
      "Also with many direct flights in winter."
    ],
    [
      "tfn",
      "Tenerife North Airport (TFN)",
      "About 20 km from Santa Cruz and Radazul. Mainly flights from mainland Spain land here, from the German-speaking countries usually with a change.",
      "Handy if you travel via Madrid or Barcelona."
    ]
  ],
  "flightsHead": [
    "Departure",
    "Tenerife South",
    "Gran Canaria",
    "Direct flights in winter, for example with"
  ],
  "flights": [
    [
      "Vienna",
      "Austrian Airlines, Condor"
    ],
    [
      "Munich",
      "Discover Airlines, Condor"
    ],
    [
      "Frankfurt",
      "Discover Airlines, Condor"
    ],
    [
      "Zurich",
      "Edelweiss, Condor"
    ]
  ],
  "flightsNote": "Based on the winter timetable 2026/27. Flight days and airlines change with the season; we are happy to check the right flights for your changeover day. You pay in euros on site. The Canary Islands belong to the EU but lie outside the EU customs territory: allowances apply to souvenirs.",
  "faqH": "Frequently asked questions about sailing the Canary Islands",
  "faq": [
    [
      "Can you sail in the Canary Islands in winter?",
      "Yes, the Canary Islands are the classic winter area for sailors. In the south of Tenerife the daytime temperature is around 25 °C in November and around 22 °C in January, and the water is about 19 to 22 °C in winter. Yacht-Holiday offers sailing holidays in the Canary Islands from October to April."
    ],
    [
      "Is sailing in the Canary Islands difficult?",
      "The Canary Islands are more demanding than the Mediterranean: the trade wind is often accelerated between the islands, the Atlantic swell is higher and the crossings take 4 to 9 hours. With an experienced skipper on board you can enjoy the area in a relaxed way. The skipper picks a suitable weather window and knows the harbours."
    ],
    [
      "Do I need a sailing licence for a sailing holiday in the Canary Islands?",
      "No, not if you sail with a skipper, and that is exactly what we recommend in the Canary Islands. If you want to skipper yourself, you need a valid sea-going boat licence, a radio certificate and experience of Atlantic conditions. We are happy to check whether your licence is recognised."
    ],
    [
      "Which route is best for beginners and families?",
      "The route from Tenerife South to La Gomera. At 10 to 26 nautical miles the crossings are the shortest, the marinas are only a few kilometres from Tenerife South airport and you have the best chances of seeing pilot whales and dolphins on the way."
    ],
    [
      "Where can you see whales and dolphins in the Canary Islands?",
      "Between the south-west coast of Tenerife and La Gomera lies the Teno-Rasca marine sanctuary, Europe's first whale sanctuary recognised by the World Cetacean Alliance. Several hundred pilot whales live here all year round, along with bottlenose dolphins. Our routes from Tenerife South and from Gran Canaria lead straight through it. Sightings are likely but not guaranteed."
    ],
    [
      "Do we anchor in bays or stay in harbours?",
      "Mostly in harbours. Sheltered anchorages are rare in the Canary Islands, so you spend the night in marinas or small island harbours almost every time. Your Yacht-Holiday skipper takes care of the berth. During the day your skipper is happy to stop for a swim when the weather is calm."
    ],
    [
      "How many nautical miles do you sail per week?",
      "Our route suggestions cover between about 100 and 170 nautical miles and always stay under 200 nautical miles per week. The route to La Gomera is the shortest, while the two-island cruises with Gran Canaria include two or three longer crossings."
    ],
    [
      "What can I do about seasickness?",
      "If you are sensitive, choose the route from Tenerife South with the shortest legs and book a catamaran, which rolls much less. Plenty of sleep, light meals, fresh air on deck and a remedy from the pharmacy taken before departure have proved their worth. Please ask your doctor or pharmacist."
    ],
    [
      "Which airports and direct flights are there?",
      "For Tenerife you fly to Tenerife South (TFS), for Gran Canaria to Gran Canaria (LPA). The winter timetable has direct flights from Vienna, Munich, Frankfurt and Zurich, for example with Austrian Airlines, Discover Airlines, Condor and Edelweiss. The flight takes around 4 to 5 hours."
    ],
    [
      "Why does Yacht-Holiday not offer the Canary Islands in summer?",
      "For us the Canary Islands are a pure winter destination from October to April. For the summer we recommend Croatia, Greece or Turkey."
    ],
    [
      "Catamaran or sailing yacht?",
      "The catamaran offers plenty of space, sits more steadily in the swell and has large lounging areas, ideal for families and groups of friends. The sailing yacht is cheaper and gives you a real Atlantic sailing feel. In the Canary Islands you can choose from catamarans of around 40 feet and sailing yachts of roughly 38 to 55 feet."
    ],
    [
      "Do I need a passport for the Canary Islands?",
      "The Canary Islands belong to Spain and therefore to the EU. Citizens of Germany, Austria and Switzerland enter with a valid identity card or passport. The islands lie outside the EU customs territory, however, so allowances apply to purchases. Please check the current rules before you travel."
    ]
  ],
  "ctaKick": "Personal advice",
  "ctaH2": "Tenerife, La Gomera or Gran Canaria?",
  "ctaText": "We will tell you honestly which route suits your crew, your sailing experience and your travel dates. Call us or write to us.",
  "ctaBtn": "Request a quote →",
  "ctaWa": "WhatsApp +43 660 2652481",
  "ctaPhone": "Phone +43 1 997 15 82 · Mon–Fri 10 am–7 pm, Sat 1–5 pm (CET)",
  "creditsIntro": "Photos: Anaga mountains, evening mood and Atlantic swell: Yacht-Holiday. Further photos via Wikimedia Commons: ",
  "creditsOutro": " Schematic map, not for navigation, coastline © OpenStreetMap contributors (ODbL).",
  "credits": [
    [
      "Los Gigantes",
      "Diego Delso",
      "CC BY-SA 3.0",
      "Los_Gigantes,_Tenerife,_Espa%C3%B1a,_2012-12-16,_DD_10.jpg"
    ],
    [
      "San Sebastián de La Gomera",
      "Paweł Kuźniar (Jojo)",
      "CC BY-SA 4.0",
      "San_Sebastian_de_La_Gomera_marina.jpg"
    ],
    [
      "Valle Gran Rey",
      "Llez",
      "CC BY-SA 3.0",
      "Valle_Gran_Rey_-_La_Gomera_02.jpg"
    ],
    [
      "Playa Santiago",
      "dronepicr",
      "CC BY 2.0",
      "Puerto_de_Playa_Santiago_port_on_La_Gomera,_Spain_(48293800967).jpg"
    ],
    [
      "Puerto de Mogán",
      "Marc Ryckaert (MJJR)",
      "CC BY 3.0",
      "GC_Puerto_de_Mogan_R01.jpg"
    ],
    [
      "Santa Ana Cathedral",
      "Victor R. Ruiz",
      "CC BY-SA 2.0",
      "Catedral_de_Las_Palmas_de_Gran_Canaria_(2).jpg"
    ],
    [
      "Dunes of Maspalomas",
      "Marc Ryckaert (MJJR)",
      "CC BY 3.0",
      "GC_Dunas_de_Maspalomas_R04.jpg"
    ],
    [
      "Pilot whale",
      "espinya",
      "CC BY-SA 3.0",
      "Ballenas_en_el_Sur_de_Tenerife_(spain)_-_panoramio.jpg"
    ],
    [
      "Teide",
      "Kawon Kez Sel",
      "CC0",
      "Sea_of_Clouds,_Teide_National_Park,_Tenerife,_December_2025.jpg"
    ],
    [
      "Garajonay",
      "H. Zell",
      "CC BY-SA 3.0",
      "Laurisilva_-_La_Gomera_01.jpg"
    ],
    [
      "Las Teresitas",
      "Mike Peel (www.mikepeel.net)",
      "CC BY-SA 4.0",
      "At_Tenerife_2022_079.jpg"
    ],
    [
      "Roque de Agando",
      "Till Niermann",
      "CC BY-SA 3.0",
      "La_Gomera_-_Roque_Agando.jpg"
    ],
    [
      "Under sail off Tenerife",
      "Dietmar Rabich",
      "CC BY-SA 4.0",
      "Costa_Adeje_(Tenerife,_Spain),_Segelboot_auf_dem_Atlantischen_Ozean_--_2026_--_4997.jpg"
    ],
    [
      "Sunset",
      "TimOve",
      "CC BY 2.0",
      "Sailboat_and_sea_scooter_at_sunset_in_Tenerife.jpg"
    ]
  ],
  "dateLoc": "en-GB",
  "tdSchemaName": "Sailing the Canary Islands – Tenerife, La Gomera & Gran Canaria",
  "tdSchemaDesc": "Winter sailing holiday in the Canary Islands: route suggestions from Tenerife (Las Galletas, Radazul) and Gran Canaria (Pasito Blanco) with skipper, October to April.",
  "tdTourist": [
    "Sailing holiday",
    "Winter sun",
    "Whale watching",
    "Group travel"
  ],
  "attractions": [
    "Teide National Park",
    "Los Gigantes",
    "Teno-Rasca marine sanctuary",
    "La Gomera",
    "Garajonay National Park",
    "Valle Gran Rey",
    "Puerto de Mogán",
    "Dunes of Maspalomas",
    "Vegueta (Las Palmas)",
    "Las Teresitas"
  ]
}
