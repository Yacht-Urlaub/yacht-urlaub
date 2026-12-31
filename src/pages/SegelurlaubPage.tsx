import type { CSSProperties } from 'react'
import { Link } from '../router'
import SEO from '../components/SEO'
import Bewertungen from '../components/Bewertungen'
import { useLang, BASE_DE, BASE_EN, isEnHost, enPkgPath } from '../i18n'
import { packages } from '../components/Packages'
import { packagesEn } from '../data/packagesEn'
import { destinations } from '../data/destinationen'
import { destinationsEn } from '../data/destinationenEn'
import { selectItemAttrs, pkgCategory } from '../engagement'

/**
 * /segelurlaub/ (DE) und /en/sailing-holiday (EN, Adresse /sailing-holiday/ auf yacht-holiday.net)
 *
 * Uebersichtsseite fuer die allgemeine Suche "Segelurlaub" / "sailing holiday".
 * Die Einsteiger-Seite (/toerns/einsteiger) bleibt unveraendert und ist fuer
 * "Segelurlaub Anfaenger" zustaendig; hier wird auf sie verlinkt. Der Abschnitt
 * "Ein Tag an Bord" ist bewusst neu formuliert (kein Duplicate Content zur
 * Einsteiger-Seite). Preise kommen ausschliesslich aus den bestehenden Packages
 * (kein Zahlenwert ist hier hart codiert), Reisezeiten aus den Destinationsdaten.
 */

type Card = { title: string; text: string; link?: { to: string; label: string }[] }

const HERO_SET =
  '/images/toerns/hero-toerns-800.webp 800w, /images/toerns/hero-toerns-1600.webp 1600w, /images/toerns/hero-toerns-2400.webp 2400w'
const OG_IMG = '/images/toerns/og-toerns.jpg'

const T = {
  de: {
    home: 'Start', crumb: 'Segelurlaub',
    seoTitle: 'Segelurlaub mit Skipper – Kroatien, Griechenland & Karibik',
    seoDesc:
      'Segelurlaub mit Skipper: Kroatien, Griechenland, Karibik & Seychellen. Ohne Vorkenntnisse, persönliche Beratung, über 10 Jahre Erfahrung. Jetzt anfragen.',
    h1: 'Segelurlaub – dein Urlaub auf dem Meer',
    heroAlt: 'Segelurlaub: Eine Frau auf dem Vordeck einer Segelyacht blickt über das blaue Meer auf eine Küste',
    intro:
      'Segelurlaub heißt: jeden Tag eine andere Bucht, abends ein neuer Hafen – und dein Skipper bringt dich sicher hin. Ohne Vorkenntnisse, ohne Kofferpacken, mit persönlicher Beratung.',
    btnPk: 'Packages ansehen', btnReq: 'Anfrage starten',
    what: {
      h: 'Was ist ein Segelurlaub?',
      p: [
        'Ein Segelurlaub ist eine Urlaubsreise auf einer Yacht: Du wohnst an Bord, und die Yacht bringt dich von Bucht zu Bucht und von Hafen zu Hafen. Statt eines Hotelzimmers hast du eine eigene Kabine, statt täglichem Kofferpacken jeden Tag einen neuen Ausblick. Gesegelt wird meist nur ein Teil des Tages – dazwischen wird gebadet, geschnorchelt, in einer Taverne zu Mittag gegessen und am Abend durch den Hafenort geschlendert.',
        'Dafür musst du weder segeln können noch einen Schein besitzen. Bei unseren Reisen sind ein erfahrener Skipper und eine komfortable Yacht dabei; ob du mit anpackst oder einfach die Aussicht genießt, entscheidest du selbst. Wer zum ersten Mal an Bord geht, findet alles Wichtige in unserem',
      ],
      linkLabel: 'Segelurlaub für Anfänger', linkTo: '/toerns/einsteiger',
      after: '. Wer schon Erfahrung hat, darf natürlich selbst ans Ruder.',
      img: '/images/packages/dalmatien/gallery/dalmatien-galerie-800.webp',
      imgAlt: 'Segelurlaub auf einer Yacht vor einer dalmatinischen Insel',
    },
    how: {
      h: 'Segelurlaub mit Skipper oder selbst segeln?',
      intro: 'Es gibt drei Wege, einen Segelurlaub zu organisieren. Welcher passt, hängt von deiner Erfahrung und deiner Gruppe ab.',
      cards: [
        {
          title: 'Mit Skipper',
          text: 'Der Skipper übernimmt Navigation, Sicherheit und Anlegemanöver. Du brauchst keine Vorkenntnisse und keinen Schein. Unsere Packages werden mit Skipper gebucht – für die meisten Gäste der entspannteste Weg.',
          link: [{ to: '/charter/skipper-und-bord-service', label: 'Skipper- und Bord-Service' }],
        },
        {
          title: 'Selbst segeln (Bareboat)',
          text: 'Du charterst die Yacht ohne Skipper und führst sie selbst. Dafür sind in der Regel ein Bootsführerschein und Segelerfahrung nötig. Wir beraten dich zu Yacht, Revier und Termin.',
          link: [{ to: '/charter', label: 'Yacht-Charter anfragen' }],
        },
        {
          title: 'Mit Crew',
          text: 'Zusätzlich zum Skipper kümmert sich Bordservice um Verpflegung und Sauberkeit an Bord. Du lehnst dich zurück und genießt – auch das lässt sich zubuchen.',
          link: [{ to: '/charter/skipper-und-bord-service', label: 'Crew und Bordservice' }],
        },
      ] as Card[],
    },
    reviere: {
      h: 'Die schönsten Reviere für deinen Segelurlaub',
      intro: 'Ob kurze Etappen in Kroatien, Inselhüpfen in Griechenland, Buchten in der Türkei oder Karibik im Winter: Hier sind unsere Reviere im Überblick.',
      season: 'Beste Reisezeit',
      cards: [
        {
          id: 'kroatien', title: 'Segelurlaub in Kroatien',
          text: 'Dalmatien mit Hvar, Vis und Korčula, die Kornaten oder Istrien und die Kvarner Bucht: kurze Distanzen, viele Buchten und gute Konobas – ideal für den ersten Segelurlaub.',
          link: [
            { to: '/destinationen/kroatien', label: 'Revier Kroatien' },
            { to: '/packages/dalmatien', label: 'Package Dalmatien' },
            { to: '/packages/kornaten', label: 'Package Kornaten' },
            { to: '/packages/istrien', label: 'Package Istrien' },
          ],
        },
        {
          id: 'griechenland', title: 'Segelurlaub in Griechenland',
          text: 'Vier Routen in der Ägäis und im Ionischen Meer. Neu für 2027: der Katamaran-Törn ab Porto Heli auf dem Peloponnes mit Nafplio, Leonidio, Kyparissi und Monemvasia.',
          link: [
            { to: '/destinationen/griechenland', label: 'Revier Griechenland' },
            { to: '/packages/griechenland', label: 'Package Griechenland' },
            { to: '/toerns/porto-heli', label: 'Segeln ab Porto Heli' },
          ],
        },
        {
          id: 'tuerkei', title: 'Segelurlaub in der Türkei',
          text: 'Ab Bodrum, Marmaris oder Göcek: Pinienbuchten, antike Stätten direkt am Ufer und Abende am Restaurant-Steg. Das Revier ist lang befahrbar und oft günstiger als Kroatien oder Griechenland.',
          link: [{ to: '/destinationen/tuerkei', label: 'Revier Türkei' }],
        },
        {
          id: 'karibik-bvi', title: 'Segelurlaub auf den Britischen Jungferninseln (BVI)',
          text: 'Inseln, Ankerbuchten und Strandbars liegen in der Karibik nah beieinander. Wintersonne, wenn es zu Hause grau ist: Die BVI sind ein Klassiker für Segler.',
          link: [
            { to: '/destinationen/karibik-bvi', label: 'Revier BVI' },
            { to: '/packages/karibik-bvi', label: 'Package Karibik BVI' },
          ],
        },
        {
          id: 'karibik-windward-islands', title: 'Segelurlaub in den Grenadinen',
          text: 'Grenada, St. Vincent und die Grenadinen: ein Revier mit kleinen Inseln, türkisem Wasser und viel Platz zum Ankern.',
          link: [
            { to: '/destinationen/karibik-windward-islands', label: 'Revier Windward Islands' },
            { to: '/packages/karibik-grenadinen', label: 'Package Grenadinen' },
          ],
        },
        {
          id: 'balearen', title: 'Segelurlaub auf den Balearen',
          text: 'Mallorca, Menorca und der Nationalpark Cabrera: Mittelmeer-Flair in kurzer Flugdistanz. Reisen stellen wir individuell für dich zusammen.',
          link: [
            { to: '/destinationen/balearen', label: 'Revier Balearen' },
            { to: '/toernberichte/mallorca-menorca-cabrera', label: 'Törnbericht Balearen' },
          ],
        },
        {
          id: 'kanaren', title: 'Segelurlaub auf den Kanaren',
          text: 'Teneriffa, La Graciosa und die Nachbarinseln: Segeln mit Atlantik-Gefühl, das ganze Jahr über. Auf Anfrage.',
          link: [{ to: '/destinationen/kanaren', label: 'Revier Kanaren' }],
        },
        {
          id: 'seychellen', title: 'Segelurlaub auf den Seychellen',
          text: 'Granitfelsen, weiße Strände und tropisches Wasser: ein Revier für besondere Reisen. Termine und Routen auf Anfrage.',
          link: [{ to: '/destinationen/seychellen', label: 'Revier Seychellen' }],
        },
        {
          id: 'thailand', title: 'Segelurlaub in Thailand',
          text: 'Phuket und Koh Chang: Segeln in der Andamanensee und im Golf von Thailand, zum Beispiel beim Mitsegeln auf einem Katamaran mit Skipper.',
          link: [
            { to: '/destinationen/thailand', label: 'Revier Thailand' },
            { to: '/kabinen/phuket', label: 'Mitsegeln ab Phuket' },
          ],
        },
      ],
    },
    boat: {
      h: 'Segelyacht oder Katamaran?',
      intro: 'Beide Schiffstypen eignen sich für einen Segelurlaub mit Skipper. Entscheidend sind Platzbedarf, Segelgefühl und Budget.',
      cards: [
        {
          title: 'Segelyacht (Monohull)',
          text: 'Das klassische Segelgefühl: ein schlankes Schiff, das sich beim Segeln leicht zur Seite neigt. Die Wohnbereiche sind kompakter, dafür ist der Charterpreis meist niedriger. Eine gute Wahl für Paare, Freunde und kleinere Gruppen.',
          img: '/images/yachten/Dufour_41_Performance.jpg',
          pos: '50% 62%',
          alt: 'Segelyacht (Monohull) vor Anker in einer türkisfarbenen Bucht',
        },
        {
          title: 'Segel-Katamaran',
          text: 'Mehr Platz und mehr Ruhe im Seegang: ein großes Cockpit, breites Vordeck und Kabinen mit eigenem Bad pro Rumpf. Dafür liegt der Preis meist höher; bei unseren Packages gilt für Katamarane eine Mindestteilnehmerzahl von 6 Personen.',
          img: '/images/yachten/katamaran.jpg',
          pos: '50% 50%',
          alt: 'Segel-Katamaran mit großem Cockpit für den Segelurlaub mit Familie oder Freunden',
        },
      ],
      links: [
        { to: '/yachten', label: 'Unsere Yachten' },
        { to: '/yachtmodelle', label: 'Alle Yachtmodelle' },
      ],
    },
    jeder: {
      h: 'Segelurlaub für jeden',
      intro: 'Für jede Reisegruppe gibt es den passenden Törn:',
      cards: [
        { title: 'Für Einsteiger', text: 'Segelurlaub ohne Vorkenntnisse – entspannt und sicher.', link: [{ to: '/toerns/einsteiger', label: 'Einsteiger-Törns' }], img: '/images/toerns/card-einsteiger.webp', alt: 'Segelurlaub für Einsteiger an Bord einer Yacht' },
        { title: 'Für Freunde', text: 'Gemeinsam segeln, baden und feiern.', link: [{ to: '/toerns/freunde', label: 'Freunde-Törns' }], img: '/images/toerns/card-freunde.webp', alt: 'Segelurlaub mit Freunden auf dem Vordeck' },
        { title: 'Segelurlaub mit Familie', text: 'Ein Abenteuer, das Kinder staunen und Eltern durchatmen lässt.', link: [{ to: '/toerns/familien', label: 'Familien-Törns' }], img: '/images/toerns/card-familien.webp', alt: 'Segelurlaub mit Familie: Eltern und Kinder an Bord' },
        { title: 'Luxury', text: 'Yachtcharter der Extraklasse mit Crew.', link: [{ to: '/toerns/luxury', label: 'Luxury-Törns' }], img: '/images/toerns/card-luxury.webp', alt: 'Luxus-Yachtreise auf einer Motoryacht' },
        { title: 'Mitsegeln', text: 'Einzelne Koje oder Kabine buchen, ideal für Alleinreisende und Paare.', link: [{ to: '/kabinen', label: 'Törns zum Mitsegeln' }], img: '/images/kabinen/dubrovnik/doppelkabine.webp', alt: 'Doppelkabine auf einer Gemeinschaftsyacht für Kabinen-Angebote' },
        { title: 'Yoga-Retreat', text: 'Yoga und Segeln: Entspannung an Bord und an Land.', link: [{ to: '/yoga', label: 'Yoga-Törn' }], img: '/images/yoga/Rebecca_Yoga_Bucht.jpg', pos: '50% 46%', alt: 'Yoga-Übung über einer Bucht mit Booten beim Yoga-Segeltörn' },
        { title: 'SailAway', text: 'Die Partyflotte für junge Gruppen.', link: [{ to: '/sailaway', label: 'SailAway Partyflotte' }] },
      ] as (Card & { img?: string; alt?: string; pos?: string })[],
    },
    cost: {
      h: 'Was kostet ein Segelurlaub?',
      intro: 'Unsere Packages starten bei',
      introMid: 'pro Person. Der Basis-Preis umfasst die Yacht mit Übernachtung an Bord und den Skipper. Die Preise der einzelnen Reisen:',
      per: 'pro Person', from: 'ab', onReq: 'Preise je Woche und Yacht auf der Reiseseite', toOffer: 'Zum Angebot',
      note: 'Dazu kommen je nach Reise Endreinigung (ca. 20–40 € pro Person), Proviant, Sprit und Hafengebühren. Was genau enthalten ist, steht bei jedem Package; eine Aufstellung findest du in unseren',
      noteLink: 'häufigen Fragen', noteLinkTo: '/faq',
      noteEnd: '. Für Reisen ohne Package (z. B. Balearen, Kanaren, Seychellen) erstellen wir dir auf Anfrage ein Angebot.',
      portoHeli: 'Segeln ab Porto Heli',
    },
    day: {
      h: 'Ein Tag an Bord',
      intro: 'So kann ein Tag in deinem Segelurlaub aussehen – je nach Wetter und Wunsch passt der Skipper den Ablauf an.',
      steps: [
        { t: 'Morgens', x: 'Kaffee im Cockpit, ein erster Sprung ins Wasser. Beim Frühstück besprichst du mit dem Skipper die Etappe des Tages.' },
        { t: 'Vormittag', x: 'Leinen los. Wenn der Wind passt, werden die Segel gesetzt, sonst hilft der Motor. Du steuerst mit, döst im Netz oder schaust einfach zu.' },
        { t: 'Mittag', x: 'Der Anker fällt in einer ruhigen Bucht: schwimmen, schnorcheln, Snack an Bord, Pause im Schatten.' },
        { t: 'Nachmittag', x: 'Weiterfahrt zum nächsten Ziel oder mit dem Beiboot an Land – zu einem Strand, einer Altstadt oder einem Aussichtspunkt.' },
        { t: 'Abend', x: 'Im Hafen oder vor Anker: Abendessen in einer Konoba oder Taverne, oder Grillen an Bord. Der Skipper kennt die besten Adressen vor Ort.' },
      ],
    },
    faq: {
      h: 'Häufige Fragen zum Segelurlaub',
      all: 'Alle Fragen und Antworten ansehen »', allTo: '/faq',
      items: [
        { q: 'Wann ist die beste Reisezeit für einen Segelurlaub?', a: 'In Kroatien, Griechenland, der Türkei und auf den Balearen von April bzw. Mai bis Oktober, in der Karibik und in Thailand von November bis April, auf den Kanaren ganzjährig. Der Hochsommer ist am wärmsten, Frühjahr und Herbst sind ruhiger und milder.' },
        { q: 'Wie viele Personen können mitreisen?', a: 'Unsere Packages sind für Gruppen von etwa 4 bis 12 Personen ausgelegt; die Mindestteilnehmerzahl liegt bei 4 Personen, bei Katamaranen bei 6. Für Einzelreisende und Paare gibt es Kabinen-Angebote, bei denen du einen Platz auf einer Yacht buchst.' },
        { q: 'Brauche ich einen Segelschein oder Segelerfahrung?', a: 'Nein. Bei Reisen mit Skipper sind weder Vorkenntnisse noch ein Bootsführerschein nötig. Wer ohne Skipper segeln möchte, braucht in der Regel einen Bootsführerschein; dazu beraten wir dich gerne.' },
        { q: 'Was ist im Preis enthalten?', a: 'Im Basis-Preis sind die Yacht mit Übernachtung an Bord und der Skipper enthalten. Nicht enthalten sind unter anderem Endreinigung, Sprit, Hafengebühren, Proviant und die Anreise. Einiges davon lässt sich als Zusatzpaket buchen, zum Beispiel eine Spritpauschale oder das Comfort-Package.' },
        { q: 'Kann ich eine einzelne Kabine buchen?', a: 'Ja. In unseren Kabinen-Angeboten, zum Beispiel in Dubrovnik, auf den BVI oder in Thailand, buchst du eine Kabine auf einer Gemeinschaftsyacht.' },
        { q: 'Ist ein Segelurlaub für Kinder geeignet?', a: 'Ja, Kinder sind willkommen. Ein festes Mindestalter gibt es nicht; ob die Reise für dein Kind passt, entscheidet ihr als Eltern. Bei der Wahl von Route und Reisezeit für euren Segelurlaub mit Familie beraten wir euch persönlich.' },
        { q: 'Wann sollte ich einen Segelurlaub buchen?', a: 'Je früher, desto größer die Auswahl an Yachten und Wunschterminen, vor allem für den Sommer und die Ferienzeiten. Eine Anfrage ist unverbindlich; auf ein individuelles Angebot hast du sieben Tage Zeit für die Reservierung.' },
        { q: 'Wie lange dauert ein Segelurlaub?', a: 'Typisch ist eine Woche (7 Tage); je nach Package sind auch 10 oder 14 Tage möglich.' },
      ],
    },
    teaser: { more: 'Mehr erfahren', pk: 'Zum Angebot' },
    reportText: 'Ein Törnbericht aus der Karibik:', reportLabel: 'Segelurlaub in der Karibik – A Taste of Paradise',
    reportTo: '/toernberichte/segelurlaub-in-der-karibik-a-taste-of-paradise',
  },
  en: {
    home: 'Home', crumb: 'Sailing holiday',
    seoTitle: 'Sailing Holiday with Skipper – Croatia, Greece & Caribbean',
    seoDesc:
      'Sailing holiday with skipper: Croatia, Greece, Caribbean & Seychelles. No experience needed, personal advice, over 10 years of experience. Enquire now.',
    h1: 'Sailing Holiday – Your Holiday on the Sea',
    heroAlt: 'Sailing holiday: a woman on the foredeck of a sailing yacht looks across the blue sea towards a coastline',
    intro:
      'A sailing holiday means a different bay every day and a new harbour every evening – with your skipper taking you there safely. No experience needed, no daily packing, personal advice from our team.',
    btnPk: 'View cruises', btnReq: 'Get a quote',
    what: {
      h: 'What is a sailing holiday?',
      p: [
        'A sailing holiday is a trip on a yacht: you live on board, and the yacht takes you from bay to bay and harbour to harbour. Instead of a hotel room you have your own cabin, and instead of packing your suitcase every day you get a new view. Sailing usually fills only part of the day – in between you swim, snorkel, have lunch in a taverna and stroll through the harbour town in the evening.',
        'You do not need to be able to sail or hold a licence. On our trips an experienced skipper and a comfortable yacht are part of the package; whether you lend a hand or simply enjoy the view is up to you. If it is your first time on board, you will find everything you need in our guide to a',
      ],
      linkLabel: 'sailing holiday for beginners', linkTo: '/en/cruises/for-beginners',
      after: '. If you already have experience, you are of course welcome to take the helm.',
      img: '/images/packages/dalmatien/gallery/dalmatien-galerie-800.webp',
      imgAlt: 'Sailing holiday on a yacht off a Dalmatian island',
    },
    how: {
      h: 'Sailing holiday with skipper or on your own?',
      intro: 'There are three ways to organise a sailing holiday. Which one suits you depends on your experience and your group.',
      cards: [
        {
          title: 'With skipper',
          text: 'The skipper takes care of navigation, safety and mooring. You need no experience and no licence. Our cruises are booked with a skipper – for most guests the most relaxed option.',
          link: [{ to: '/en/charter/crew-charter', label: 'Skipper and board service' }],
        },
        {
          title: 'Sail yourself (bareboat)',
          text: 'You charter the yacht without a skipper and run it yourself. This usually requires a boating licence and sailing experience. We advise you on yacht, area and dates.',
          link: [{ to: '/en/charter/yacht-charter', label: 'Request a yacht charter' }],
        },
        {
          title: 'With crew',
          text: 'In addition to the skipper, board service looks after meals and cleanliness on board. You lean back and enjoy – this can be added to your booking.',
          link: [{ to: '/en/charter/crew-charter', label: 'Crew and board service' }],
        },
      ] as Card[],
    },
    reviere: {
      h: 'The best destinations for your sailing holiday',
      intro: 'Short hops in Croatia, island-hopping in Greece, bays in Turkey or the Caribbean in winter: here are our sailing areas at a glance.',
      season: 'Best time to travel',
      cards: [
        {
          id: 'kroatien', title: 'Sailing holiday in Croatia',
          text: 'Dalmatia with Hvar, Vis and Korčula, the Kornati islands, or Istria and the Kvarner Gulf: short distances, plenty of bays and good konobas – ideal for a first sailing holiday.',
          link: [
            { to: '/en/destinations/croatia', label: 'Croatia' },
            { to: '/en/cruises/dalmatia-croatia', label: 'Dalmatia cruise' },
            { to: '/en/cruises/kornati-croatia', label: 'Kornati cruise' },
          ],
        },
        {
          id: 'griechenland', title: 'Sailing holiday in Greece',
          text: 'Four routes in the Aegean and the Ionian Sea. New for 2027: the catamaran cruise from Porto Heli on the Peloponnese with Nafplio, Leonidio, Kyparissi and Monemvasia.',
          link: [
            { to: '/en/destinations/greece', label: 'Greece' },
            { to: '/en/cruises/greece', label: 'Greece cruise' },
            { to: '/en/cruises/porto-heli', label: 'Sailing from Porto Heli' },
          ],
        },
        {
          id: 'tuerkei', title: 'Sailing holiday in Turkey',
          text: 'From Bodrum, Marmaris or Göcek: pine-fringed bays, ancient sites right on the shore and evenings at the restaurant jetty. A long season, and often cheaper than Croatia or Greece.',
          link: [{ to: '/en/destinations/turkey', label: 'Turkey' }],
        },
        {
          id: 'karibik-bvi', title: 'Sailing holiday in the British Virgin Islands (BVI)',
          text: 'Islands, anchorages and beach bars lie close together in the Caribbean. Winter sun while it is grey at home: the BVI are a sailing classic.',
          link: [
            { to: '/en/destinations/caribbean-british-virgin-islands', label: 'British Virgin Islands' },
            { to: '/en/cruises/caribbean-bvi', label: 'BVI cruise' },
          ],
        },
        {
          id: 'karibik-windward-islands', title: 'Sailing holiday in the Grenadines',
          text: 'Grenada, St Vincent and the Grenadines: small islands, turquoise water and plenty of room to anchor.',
          link: [
            { to: '/en/destinations/caribbean-windward-islands', label: 'Windward Islands' },
            { to: '/en/cruises/caribbean-grenadines', label: 'Grenadines cruise' },
          ],
        },
        {
          id: 'balearen', title: 'Sailing holiday in the Balearic Islands',
          text: 'Mallorca, Menorca and Cabrera National Park: Mediterranean flair a short flight away. We put trips together individually for you.',
          link: [
            { to: '/en/destinations/balearic-islands', label: 'Balearic Islands' },
            { to: '/en/trip-reports/mallorca-menorca-cabrera', label: 'Trip report Balearics' },
          ],
        },
        {
          id: 'kanaren', title: 'Sailing holiday in the Canary Islands',
          text: 'Tenerife, La Graciosa and neighbouring islands: Atlantic sailing, all year round. On request.',
          link: [{ to: '/en/destinations/canaries', label: 'Canary Islands' }],
        },
        {
          id: 'seychellen', title: 'Sailing holiday in the Seychelles',
          text: 'Granite rocks, white beaches and tropical water: a destination for special trips. Dates and routes on request.',
          link: [{ to: '/en/destinations/seychelles', label: 'Seychelles' }],
        },
        {
          id: 'thailand', title: 'Sailing holiday in Thailand',
          text: 'Phuket and Koh Chang: sailing in the Andaman Sea and the Gulf of Thailand, for example by the cabin on a skippered catamaran.',
          link: [
            { to: '/en/destinations/thailand', label: 'Thailand' },
            { to: '/en/cabin-offers/phuket', label: 'Cabin charter from Phuket' },
          ],
        },
      ],
    },
    boat: {
      h: 'Sailing yacht or catamaran?',
      intro: 'Both boat types work well for a sailing holiday with skipper. What matters is space, sailing feel and budget.',
      cards: [
        {
          title: 'Sailing yacht (monohull)',
          text: 'The classic sailing feel: a slim boat that heels slightly under sail. Living areas are more compact, but the charter price is usually lower. A good choice for couples, friends and smaller groups.',
          img: '/images/yachten/Dufour_41_Performance.jpg',
          pos: '50% 62%',
          alt: 'Sailing yacht (monohull) at anchor in a turquoise bay',
        },
        {
          title: 'Sailing catamaran',
          text: 'More space and a steadier ride: a large cockpit, a wide foredeck and cabins with their own bathroom in each hull. The price is usually higher; on our cruises catamarans need a minimum of 6 guests.',
          img: '/images/yachten/katamaran.jpg',
          pos: '50% 50%',
          alt: 'Sailing catamaran with a large cockpit for a sailing holiday with family or friends',
        },
      ],
      links: [
        { to: '/en/yachts', label: 'Our yachts' },
        { to: '/en/yacht-models', label: 'All yacht models' },
      ],
    },
    jeder: {
      h: 'A sailing holiday for everyone',
      intro: 'There is a suitable cruise for every group:',
      cards: [
        { title: 'For beginners', text: 'Sailing holiday without experience – relaxed and safe.', link: [{ to: '/en/cruises/for-beginners', label: 'Cruises for beginners' }], img: '/images/toerns/card-einsteiger.webp', alt: 'Sailing holiday for beginners on board a yacht' },
        { title: 'For friends', text: 'Sail, swim and celebrate together.', link: [{ to: '/en/cruises/for-friends', label: 'Cruises for friends' }], img: '/images/toerns/card-freunde.webp', alt: 'Sailing holiday with friends on the foredeck' },
        { title: 'Sailing holiday with family', text: 'An adventure that amazes the kids and lets parents breathe out.', link: [{ to: '/en/cruises/for-families', label: 'Family cruises' }], img: '/images/toerns/card-familien.webp', alt: 'Sailing holiday with family: parents and children on board' },
        { title: 'Luxury', text: 'Premium yacht charter with crew.', link: [{ to: '/en/cruises/luxury', label: 'Luxury cruises' }], img: '/images/toerns/card-luxury.webp', alt: 'Luxury yacht trip on a motor yacht' },
        { title: 'Cabin charter', text: 'Book a single berth or cabin, ideal for solo travelers and couples.', link: [{ to: '/en/cabin-offers', label: 'Cabin charter trips' }], img: '/images/kabinen/dubrovnik/doppelkabine.webp', alt: 'Double cabin on a shared yacht for single cabin bookings' },
        { title: 'Yoga retreat', text: 'Yoga and sailing: relaxation on board and ashore.', link: [{ to: '/en/yoga', label: 'Yoga cruise' }], img: '/images/yoga/Rebecca_Yoga_Bucht.jpg', pos: '50% 46%', alt: 'Yoga pose above a bay with small boats on a yoga sailing cruise' },
      ] as (Card & { img?: string; alt?: string; pos?: string })[],
    },
    cost: {
      h: 'How much does a sailing holiday cost?',
      intro: 'Our cruises start at',
      introMid: 'per person. The base price covers the yacht with accommodation on board and the skipper. Prices of the individual trips:',
      per: 'per person', from: 'from', onReq: 'Weekly prices per yacht on the cruise page', toOffer: 'View cruise',
      note: 'Depending on the trip, final cleaning (approx. €20–40 per person), provisions, fuel and port fees come on top. What exactly is included is listed with each cruise; an overview is in our',
      noteLink: 'FAQ', noteLinkTo: '/en/faq',
      noteEnd: '. For trips without a package (e.g. Balearics, Canaries, Seychelles) we prepare a quote on request.',
      portoHeli: 'Sailing from Porto Heli',
    },
    day: {
      h: 'A day on board',
      intro: 'This is what a day on your sailing holiday can look like – the skipper adapts the plan to weather and wishes.',
      steps: [
        { t: 'Morning', x: 'Coffee in the cockpit and a first dip in the sea. Over breakfast you discuss the day’s leg with the skipper.' },
        { t: 'Late morning', x: 'Lines off. If the wind is right the sails go up, otherwise the engine helps. Take the helm, doze on the net or just watch.' },
        { t: 'Midday', x: 'The anchor drops in a quiet bay: swimming, snorkelling, a snack on board and a break in the shade.' },
        { t: 'Afternoon', x: 'On to the next stop, or ashore by dinghy – to a beach, an old town or a viewpoint.' },
        { t: 'Evening', x: 'In harbour or at anchor: dinner in a konoba or taverna, or a barbecue on board. The skipper knows the best places locally.' },
      ],
    },
    faq: {
      h: 'Frequently asked questions about sailing holidays',
      all: 'See all questions and answers »', allTo: '/en/faq',
      items: [
        { q: 'When is the best time for a sailing holiday?', a: 'In Croatia, Greece, Turkey and the Balearics from April or May to October, in the Caribbean and Thailand from November to April, and year-round in the Canary Islands. High summer is the warmest; spring and autumn are quieter and milder.' },
        { q: 'How many people can join?', a: 'Our cruises are designed for groups of roughly 4 to 12 people; the minimum is 4 guests, or 6 on catamarans. For solo travellers and couples there are cabin offers where you book a place on a yacht.' },
        { q: 'Do I need a sailing licence or experience?', a: 'No. On trips with a skipper you need neither experience nor a boating licence. If you want to sail without a skipper you usually need a boating licence; we are happy to advise you.' },
        { q: 'What is included in the price?', a: 'The base price covers the yacht with accommodation on board and the skipper. Not included are, among other things, final cleaning, fuel, port fees, provisions and travel to the departure port. Some of these can be added as extra packages, for example a fuel flat rate or the Comfort package.' },
        { q: 'Can I book a single cabin?', a: 'Yes. With our cabin offers, for example in Dubrovnik, the BVI or Thailand, you book a cabin on a shared yacht.' },
        { q: 'Is a sailing holiday suitable for children?', a: 'Yes, children are welcome. There is no fixed minimum age; as parents you decide whether the trip suits your child. We advise you personally on route and travel time for your sailing holiday with family.' },
        { q: 'When should I book a sailing holiday?', a: 'The earlier you book, the bigger the choice of yachts and preferred dates, especially for summer and school holidays. An enquiry is non-binding; after receiving an individual quote you have seven days to reserve.' },
        { q: 'How long does a sailing holiday last?', a: 'One week (7 days) is typical; depending on the cruise, 10 or 14 days are also possible.' },
      ],
    },
    teaser: { more: 'Learn more', pk: 'View cruise' },
    reportText: 'A trip report from the Caribbean:', reportLabel: 'Caribbean – A Taste of Paradise',
    reportTo: '/en/trip-reports/caribbean-a-taste-of-paradise',
  },
}

const h2: CSSProperties = { fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', color: 'var(--navy)', marginBottom: '1.1rem', lineHeight: 1.3 }
const lead: CSSProperties = { color: 'var(--gray)', fontSize: '0.97rem', lineHeight: 1.85, marginBottom: '1.5rem', maxWidth: '760px' }
const pStyle: CSSProperties = { color: 'var(--gray)', fontSize: '0.97rem', lineHeight: 1.85, marginBottom: '0.9rem' }
const card: CSSProperties = { background: '#fff', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 14px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }
const h3: CSSProperties = { fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '0.5rem', lineHeight: 1.35 }
const small: CSSProperties = { color: '#555', fontSize: '0.88rem', lineHeight: 1.65 }
const linkStyle: CSSProperties = { color: 'var(--blue)', fontWeight: 700, fontSize: '0.85rem' }

function LinkRow({ links }: { links?: { to: string; label: string }[] }) {
  if (!links?.length) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem 1.1rem', marginTop: '0.75rem' }}>
      {links.map(l => <Link key={l.to} to={l.to} style={linkStyle}>{l.label} →</Link>)}
    </div>
  )
}

export default function SegelurlaubPage() {
  const lang = useLang()
  const en = lang === 'en'
  const s = T[lang]
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${en ? '/sailing-holiday/' : '/segelurlaub/'}`

  const dests = en ? destinationsEn : destinations
  const pkgs = en ? packagesEn : packages
  const destOf = (id: string) => dests.find(d => d.id === id)
  const pkgHref = (id: string) => (en ? `/en/cruises/${enPkgPath[id] ?? id}` : `/packages/${id}`)
  const priced = pkgs
    .map(p => ({ id: p.id, title: p.title, price: Number(p.price), note: p.priceNote }))
    .filter(p => p.price > 0)
    .sort((a, b) => a.price - b.price)
  const minPrice = Math.min(...priced.map(p => p.price))

  const schema: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: s.home, item: `${base}/` },
        { '@type': 'ListItem', position: 2, name: s.crumb, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: s.seoTitle,
      description: s.seoDesc,
      url: pageUrl,
      inLanguage: en ? 'en' : 'de',
      isPartOf: { '@type': 'WebSite', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/` },
      publisher: { '@type': 'TravelAgency', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/` },
      primaryImageOfPage: `${base}${OG_IMG}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: s.faq.items.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ]

  return (
    <main style={{ paddingTop: '72px' }}>
      {/* Title bewusst ohne Marken-Suffix: laut Briefing max. 60 Zeichen */}
      <SEO title={s.seoTitle} description={s.seoDesc} image={OG_IMG} schema={schema} brandSuffix={false} />

      {/* 1. Hero */}
      <div style={{ position: 'relative', height: '460px', overflow: 'hidden' }}>
        <img
          src="/images/toerns/hero-toerns-1600.webp"
          srcSet={HERO_SET}
          sizes="100vw"
          alt={s.heroAlt}
          fetchPriority="high"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(15,35,56,0.88) 0%, rgba(15,35,56,0.45) 60%, transparent 100%)' }} />
        <div className="container" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem', fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)' }}>
            <Link to={en ? '/en' : '/'} style={{ color: 'rgba(255,255,255,0.6)' }}>{s.home}</Link>
            <span>›</span>
            <span style={{ color: '#fff' }}>{s.crumb}</span>
          </nav>
          <h1 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#fff', marginBottom: '1rem', maxWidth: '680px', lineHeight: 1.25 }}>
            {s.h1}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.02rem', lineHeight: 1.7, maxWidth: '620px', marginBottom: '1.5rem' }}>{s.intro}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
            <a href="#packages" className="btn btn-primary">{s.btnPk}</a>
            <a href="#kontakt" className="btn btn-outline">{s.btnReq}</a>
          </div>
        </div>
      </div>

      {/* 2. Was ist ein Segelurlaub? */}
      <section className="section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="content-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div>
              <h2 style={h2}>{s.what.h}</h2>
              <p style={pStyle}>{s.what.p[0]}</p>
              <p style={pStyle}>
                {s.what.p[1]} <Link to={s.what.linkTo} style={{ color: 'var(--blue)', fontWeight: 700 }}>{s.what.linkLabel}</Link>{s.what.after}
              </p>
            </div>
            <div style={{ borderRadius: '4px', overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}>
              <img src={s.what.img} alt={s.what.imgAlt} loading="lazy" decoding="async" style={{ width: '100%', height: '380px', objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Skipper / Bareboat / Crew */}
      <section className="section" style={{ background: 'var(--gray-light)' }}>
        <div className="container">
          <h2 style={h2}>{s.how.h}</h2>
          <p style={lead}>{s.how.intro}</p>
          <div className="sg-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
            {s.how.cards.map(c => (
              <div key={c.title} style={{ ...card, padding: '1.5rem' }}>
                <h3 style={h3}>{c.title}</h3>
                <p style={{ ...small, flex: 1 }}>{c.text}</p>
                <LinkRow links={c.link} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Reviere */}
      <section className="section" style={{ background: '#fff' }}>
        <div className="container">
          <h2 style={h2}>{s.reviere.h}</h2>
          <p style={lead}>{s.reviere.intro}</p>
          <div className="sg-grid2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
            {s.reviere.cards.map(c => {
              const d = destOf(c.id)
              return (
                <div key={c.id} style={card}>
                  {d && (
                    <div style={{ height: '190px', overflow: 'hidden' }}>
                      <img
                        src={d.headerWebp ?? d.headerImg}
                        alt={c.title}
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                  <div style={{ padding: '1.35rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={h3}>{c.title}</h3>
                    <p style={{ ...small, flex: 1 }}>{c.text}</p>
                    {d && (
                      <p style={{ ...small, marginTop: '0.6rem', color: 'var(--navy)' }}>
                        <strong>{s.reviere.season}:</strong> {d.bestTime}
                      </p>
                    )}
                    <LinkRow links={c.link} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. Segelyacht oder Katamaran */}
      <section className="section" style={{ background: 'var(--gray-light)' }}>
        <div className="container">
          <h2 style={h2}>{s.boat.h}</h2>
          <p style={lead}>{s.boat.intro}</p>
          <div className="sg-grid2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '1.25rem' }}>
            {s.boat.cards.map(c => (
              <div key={c.title} style={card}>
                <div style={{ height: '220px', overflow: 'hidden' }}>
                  <img src={c.img} alt={c.alt} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos }} />
                </div>
                <div style={{ padding: '1.35rem' }}>
                  <h3 style={h3}>{c.title}</h3>
                  <p style={small}>{c.text}</p>
                </div>
              </div>
            ))}
          </div>
          <LinkRow links={s.boat.links} />
        </div>
      </section>

      {/* 6. Segelurlaub fuer jeden */}
      <section className="section" style={{ background: '#fff' }}>
        <div className="container">
          <h2 style={h2}>{s.jeder.h}</h2>
          <p style={lead}>{s.jeder.intro}</p>
          <div className="sg-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
            {s.jeder.cards.map(c => (
              <div key={c.title} style={card}>
                {c.img && (
                  <div style={{ height: '150px', overflow: 'hidden' }}>
                    <img src={c.img} alt={c.alt ?? ''} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos }} />
                  </div>
                )}
                <div style={{ padding: '1.2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={h3}>{c.title}</h3>
                  <p style={{ ...small, flex: 1 }}>{c.text}</p>
                  <LinkRow links={c.link} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Kosten (nur Preise aus den bestehenden Packages) */}
      <section id="packages" className="section" style={{ background: 'var(--gray-light)', scrollMarginTop: '80px' }}>
        <div className="container">
          <h2 style={h2}>{s.cost.h}</h2>
          <p style={lead}>
            {s.cost.intro} <strong>€ {minPrice},-</strong> {s.cost.introMid}
          </p>
          <div className="sg-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
            {priced.map(p => (
              <div key={p.id} style={{ ...card, padding: '1.25rem' }}>
                <h3 style={{ ...h3, fontSize: '0.95rem' }}>{p.title}</h3>
                <p style={{ color: 'var(--blue)', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.1rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>{s.cost.from} </span>€ {p.price},-
                </p>
                <p style={{ ...small, fontSize: '0.78rem', marginBottom: '0.9rem', flex: 1 }}>{s.cost.per}{p.note ? `, ${p.note}` : ''}</p>
                <Link to={pkgHref(p.id)} {...selectItemAttrs('segelurlaub_packages', p.id, p.title, pkgCategory(p.id))} className="btn btn-primary" style={{ fontSize: '0.72rem', padding: '9px 16px', alignSelf: 'flex-start' }}>
                  {s.teaser.pk}
                </Link>
              </div>
            ))}
            <div style={{ ...card, padding: '1.25rem' }}>
              <h3 style={{ ...h3, fontSize: '0.95rem' }}>{s.cost.portoHeli}</h3>
              <p style={{ ...small, flex: 1, marginBottom: '0.9rem' }}>{s.cost.onReq}</p>
              <Link to={en ? '/en/cruises/porto-heli' : '/toerns/porto-heli'} className="btn btn-primary" style={{ fontSize: '0.72rem', padding: '9px 16px', alignSelf: 'flex-start' }}>
                {s.teaser.pk}
              </Link>
            </div>
          </div>
          <p style={{ ...lead, fontSize: '0.9rem' }}>
            {s.cost.note} <Link to={s.cost.noteLinkTo} style={{ color: 'var(--blue)', fontWeight: 700 }}>{s.cost.noteLink}</Link>{s.cost.noteEnd}
          </p>
        </div>
      </section>

      {/* 8. Ein Tag an Bord */}
      <section className="section" style={{ background: '#fff' }}>
        <div className="container" style={{ maxWidth: '860px' }}>
          <h2 style={h2}>{s.day.h}</h2>
          <p style={lead}>{s.day.intro}</p>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {s.day.steps.map(st => (
              <li key={st.t} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '1rem', alignItems: 'start' }}>
                <strong style={{ color: 'var(--blue)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{st.t}</strong>
                <span style={{ color: 'var(--gray)', fontSize: '0.95rem', lineHeight: 1.7 }}>{st.x}</span>
              </li>
            ))}
          </ol>
          <p style={{ ...pStyle, marginTop: '1.5rem' }}>
            {s.reportText} <Link to={s.reportTo} style={{ color: 'var(--blue)', fontWeight: 700 }}>{s.reportLabel}</Link>
          </p>
        </div>
      </section>

      {/* 9. Bewertungen */}
      <Bewertungen />

      {/* 10. FAQ */}
      <section className="section" style={{ background: 'var(--gray-light)' }}>
        <div className="container" style={{ maxWidth: '760px' }}>
          <h2 style={h2}>{s.faq.h}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            {s.faq.items.map(f => (
              <div key={f.q} style={{ background: '#fff', borderRadius: '6px', padding: '1.25rem 1.5rem' }}>
                <h3 style={{ color: 'var(--navy)', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem', fontFamily: 'DM Sans, DM Sans Fallback, sans-serif' }}>{f.q}</h3>
                <p style={{ color: 'var(--gray)', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.a}</p>
              </div>
            ))}
          </div>
          <Link to={s.faq.allTo} style={{ color: 'var(--blue)', fontWeight: 700, fontSize: '0.9rem' }}>{s.faq.all}</Link>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .sg-grid3 { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 700px) {
          .sg-grid2, .sg-grid3 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  )
}
