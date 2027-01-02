/**
 * Destination "Tuerkei" (DE /destinationen/tuerkei, EN /en/destinations/turkey -> /destinations/turkey/)
 *
 * 1:1 aus dem Artefakt "Segelreise Tuerkei" (Stand 06.12.2026), im Stil der
 * Porto-Heli-Seite (Praefix tk-, Farben/Buttons aus index.css): Hero, Warum
 * Tuerkei + Reisedaten, Ausgangshaefen, Routen mit Revierkarte (Tabs), Erlebnisse,
 * Galerie mit Lightbox, Reisezeit, Anfrageformular, Anreise, FAQ.
 *
 * - Texte DE und EN stehen unten in TXT (EN ist eine eigene Fassung, kein Maschinen-Duplikat der URL).
 * - Revierkarte: src/data/tuerkei-karte.svg (inline, damit Hover/Klasseneffekte laufen); nur die
 *   deutschen Beschriftungen werden fuer EN ersetzt (siehe svgFor).
 * - Anfrage: sendForm('tuerkei-anfrage') -> Mail ans Team + Eingangsbestaetigung an den Gast
 *   (netlify/functions/contact.mjs); generate_lead/Meta-Lead kommen zentral aus sendForm.
 * - Es gibt keine Preise auf der Seite: Angebot auf Anfrage.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as KeyEvt, MouseEvent as MouseEvt, ReactNode } from 'react'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { Link } from '../router'
import { useLang, isEnHost, BASE_DE, BASE_EN, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'
import { svgRect } from '../lib/svgRect'
import mapSvg from '../data/tuerkei-karte.svg?raw'

type Lang = 'de' | 'en'
type RouteKey = 'bodrum' | 'marmaris' | 'gocek' | 'oneway'
// [Tag, Strecke, Ort, Text, Highlight(0/1), Stopp-ID in der Karte]
type Day = [string, string, string, string, 0 | 1, string?]
type Route = {
  tab: string; sub: string; title: string; sm: string; img: string; alt: string; ow?: boolean
  intro: string; days: Day[]; tip: [string, string, string]
}
type Base = { id: RouteKey; name: string; tag: string; img: string; alt: string; air: string; best: string; hi: string; text: string }

const IMG = '/images/destinationen/tuerkei'
const WA = 'https://wa.me/436602652481'

const ORDER: RouteKey[] = ['bodrum', 'marmaris', 'gocek', 'oneway']
// Reihenfolge der Chips "Ausgangshafen" (Index) <-> Route
const BASE_IDX: Record<RouteKey, number> = { bodrum: 0, marmaris: 1, gocek: 2, oneway: 3 }

// Gleiche Namen auf beiden Seiten (Orte), nur Wochentage/Strecken/Texte unterscheiden sich
const GALLERY: [string, 0 | 1][] = [
  ['bucht-steg', 1], ['goecek', 0], ['marmaris-altstadt', 0], ['bucht-panorama', 1], ['nacht-steg', 0], ['theater', 0],
  ['saeulen', 0], ['bucht-baum', 1], ['steilkueste', 0], ['marmaris-marina', 0], ['nacht-marina', 1], ['nacht-bucht', 0], ['inseln-luft', 0],
]
// Monat, Luft, Wasser, Top
const CLIMATE: [number, number, 0 | 1][] = [[21, 17, 0], [25, 19, 1], [30, 22, 1], [33, 24, 0], [33, 26, 0], [30, 25, 1], [25, 23, 0]]
const WHY_ICONS = [
  <path key="a" d="M3 12c3-3 6-3 9 0s6 3 9 0M3 17c3-3 6-3 9 0s6 3 9 0" />,
  <path key="b" d="M4 21h16M5 21V10M19 21V10M9 21V10M15 21V10M3 10l9-6 9 6z" />,
  <path key="c" d="M4 11h16M6 11V7a6 6 0 0 1 12 0v4M5 11l1 9h12l1-9" />,
  <g key="d"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g>,
]

// ───────────────────────────── Texte ─────────────────────────────
const DE = {
  seoTitle: 'Segelreise Türkei: Segeln ab Bodrum, Marmaris & Göcek | Yacht-Urlaub',
  seoDesc: 'Segelreise Türkei mit Skipper: Yachtreisen ab Bodrum, Marmaris und Göcek/Fethiye. Golf von Gökova, Bozburun, 12 Inseln, Knidos und Dalyan. Katamaran oder Segelyacht. Angebot in 24 Std.',
  crumbDest: 'Destinationen', crumbHere: 'Türkei', destPath: '/destinationen',
  badge: 'Saison April bis Oktober', eyebrow: 'Türkische Ägäis · Lykische Küste',
  h1: 'Segelreise Türkei: Segeln von Bodrum bis Göcek',
  lead: 'Pinienwälder bis ans Wasser, Buchten wie gemalt und Abende am Restaurant-Steg. Deine Yachtreise mit Skipper ab Bodrum, Marmaris oder Göcek, auf Katamaran oder Segelyacht.',
  ctaOffer: 'Angebot in 24 Std. →', ctaRoutes: 'Routen ansehen',
  heroAlt: 'Segelyachten vor Anker in einer türkisblauen Bucht der türkischen Küste',
  whyKick: 'Warum Türkei', whyH2: 'Segelurlaub in der Türkei: Buchten, Antike und Gastfreundschaft',
  whyIntro: 'Die Küste zwischen Bodrum und Kekova ist eines der schönsten Segelreviere im Mittelmeer. Hunderte Buchten, glasklares Wasser und antike Städte direkt am Ufer. Dazu eine Gastfreundschaft, die du in jedem Hafen spürst, und Preise, die oft unter denen in Kroatien oder Griechenland liegen.',
  why: [
    ['Geschützte Buchten, kurze Wege', 'Tagesetappen meist zwischen 8 und 25 Seemeilen. Viel Zeit zum Baden, Schnorcheln und Ankommen.'],
    ['Antike direkt an der Bucht', 'Knidos, Kaunos, Loryma und die lykischen Felsengräber: Du ankerst dort, wo andere mit dem Reisebus hinfahren.'],
    ['Abends am Restaurant-Steg', 'Viele Buchtrestaurants haben eigene Stege. Wer dort isst, liegt meist kostenlos, mit frischem Fisch und Mezze vor der Badeleiter.'],
    ['Lange Saison', 'Selbst im Oktober hat das Meer noch rund 23\u00a0°C. Du badest und segelst hier, wenn die Saison anderswo am Mittelmeer schon ausklingt.'],
  ],
  answer: '**Kurz gesagt:** Die drei wichtigsten Ausgangshäfen für eine Segelreise in der Türkei sind **Bodrum** (Golf von Gökova und Knidos), **Marmaris** (Bozburun-Halbinsel und Hisarönü-Golf) und **Göcek/Fethiye** (12 Inseln und Lykische Küste). Angereist wird über die Flughäfen Bodrum-Milas oder Dalaman, eine Woche Törn mit Skipper ist ohne Segelschein möglich.',
  sideH: 'Reisedaten Türkei', sideBtn: 'Angebot anfragen →',
  side: [
    ['Häfen', 'Bodrum, Marmaris, Göcek, Fethiye'], ['Wechseltag', 'meist Samstag'], ['Dauer', 'ab 7 Nächten'], ['Einweg', 'eingeschränkt, mit Aufpreis'],
    ['Saison', 'April bis Oktober'], ['Wasser', 'bis ca. 26 °C im August'], ['Yachten', 'Katamaran, Segelyacht, Motoryacht'],
    ['Skipper', 'buchbar, auf Wunsch mit Hostess'], ['Flughäfen', 'Bodrum-Milas (BJV), Dalaman (DLM)'],
  ],
  basesKick: 'Die Ausgangshäfen', basesH2: 'Bodrum, Marmaris oder Göcek: Welcher Ausgangshafen passt zu dir?',
  basesIntro: 'Alle drei Häfen liegen an derselben Küste, fühlen sich aber ganz unterschiedlich an. Hier der schnelle Vergleich.',
  baseLabels: ['Flughafen', 'Ideal für', 'Highlights'], baseBtn: 'Route ansehen',
  routesKick: 'Routenvorschläge · je 7 Nächte', routesH2: 'Segeltörn Türkei: drei Rundtörns und eine Einweg-Option',
  routesIntro: 'Unsere Routenvorschläge sind ein Rahmen, kein Fahrplan. Dein Skipper passt die Etappen an Wind, Wetter und deine Wünsche an.',
  tabsLabel: 'Route wählen',
  mapTitle: 'Revierkarte Südwest-Türkei mit den Ausgangshäfen Bodrum, Marmaris und Göcek/Fethiye',
  mapOpen: 'Route anzeigen', legend: ['Ausgangshafen (anklicken für die Route)', 'Zwischenstopp', 'Gewählte Route', 'Einwegtörn', 'Verlängerung'],
  mapCap: 'Schematische Revierkarte, nicht zur Navigation. (GR) = griechische Inseln.',
  nights7: '7 Nächte', changeDay: 'Wechseltag Samstag', loop: 'Rundtörn', owFee: 'Aufpreis: Einweggebühr', owLimited: 'Nur eingeschränkt verfügbar',
  askRoute: 'Diese Route anfragen',
  bases: [
    { id: 'bodrum', name: 'Bodrum', tag: 'Lebendig & segelstark', img: 'bucht-panorama-s', alt: 'Weite Bucht mit Pinienwäldern und Bergen',
      air: 'Bodrum-Milas, ca. 45 Min.', best: 'Paare und Freunde, die gerne segeln und abends ausgehen', hi: 'Golf von Gökova, Kleopatra-Insel, Knidos',
      text: 'Weiße Häuser, Kreuzritterburg und Szene-Marinas, dazu der ursprüngliche Golf von Gökova direkt vor der Tür.' },
    { id: 'marmaris', name: 'Marmaris', tag: 'Ursprünglich & vielseitig', img: 'marmaris-marina-s', alt: 'Marina und Altstadt von Marmaris aus der Luft',
      air: 'Dalaman, ca. 1,5 Std.', best: 'Entdecker, die Fischerdörfer und einsame Buchten suchen', hi: 'Bozburun, Selimiye, Bozukkale',
      text: 'Große, gut ausgestattete Marina und gleich nebenan die Bozburun-Halbinsel: Bootsbauerdörfer, Felsenbuchten, kaum Trubel.' },
    { id: 'gocek', name: 'Göcek & Fethiye', tag: 'Geschützt & grün', img: 'goecek-s', alt: 'Göcek mit seinen Marinas und Inseln aus der Luft',
      air: 'Dalaman, ca. 20 Min.', best: 'Familien, Einsteiger und Genießer', hi: '12 Inseln, Butterfly Valley, Dalyan',
      text: 'Das geschützteste Revier der Türkei: bewaldete Inseln, ruhiges Wasser und kurze Wege, perfekt für einen entspannten ersten Törn.' },
  ] as Base[],
  routes: {
    bodrum: { tab: 'Ab Bodrum', sub: 'Gökova & Knidos', title: 'Bodrum – Golf von Gökova – Knidos – Bodrum', sm: 'ca. 110 sm', img: 'bucht-panorama', alt: 'Bucht mit Pinienwäldern an der türkischen Ägäis',
      intro: 'Die Route für alle, die gerne segeln: hinein in den grünen Golf von Gökova, über die Kleopatra-Insel bis zur antiken Stadt Knidos an der Spitze der Datça-Halbinsel.',
      days: [
        ['Samstag', 'Anreise', 'Bodrum', 'Check-in am Nachmittag in der Marina. Bummel unter der Kreuzritterburg St. Peter und erstes Abendessen an der Uferpromenade.', 0, 'bodrum'],
        ['Sonntag', 'ca. 20 sm', 'Orak Adası & Çökertme', 'Erster Badestopp vor Orak Adası, wo das Wasser karibisch türkis leuchtet. Abends legst du am Steg eines Restaurants in Çökertme an.', 0, 'cokertme'],
        ['Montag', 'ca. 23 sm', 'Sedir Adası & Karacasöğüt', 'Die Kleopatra-Insel mit ihrem berühmten hellen Sandstrand, der unter Schutz steht. Übernachtung in der grünen, geschützten Bucht von Karacasöğüt.', 1, 'sedir'],
        ['Dienstag', 'ca. 12 sm', 'İngiliz Limanı & Yedi Adalar', 'Ein kurzer Tag im Süden des Golfs: Badestopp im English Harbour, abends Ankern zwischen den kleinen Felseninseln von Yedi Adalar, den „Sieben Inseln“.', 0, 'yedi'],
        ['Mittwoch', 'ca. 20 sm', 'Mersincik', 'Entlang der Nordküste der Datça-Halbinsel in eine stille Bucht mit kristallklarem Wasser, ideal zum Schnorcheln und Paddeln.', 0, 'mersincik'],
        ['Donnerstag', 'ca. 12 sm', 'Knidos', 'Ankern im antiken Hafen von Knidos. Nachmittags durch Theater und Tempelruinen, abends Sonnenuntergang über der Ägäis.', 1, 'knidos'],
        ['Freitag', 'ca. 22 sm', 'Bodrum', 'Mit dem Nachmittagswind zurück nach Bodrum. Letzter Abend in der Altstadt oder an der Marina.', 0, 'bodrum'],
        ['Samstag', 'Abreise', 'Bodrum', 'Check-out am Vormittag, Transfer zum Flughafen Bodrum-Milas.', 0],
      ],
      tip: ['Variante', 'Datça & Palamutbükü', 'Statt in den Golf von Gökova geht es an die Südküste der Datça-Halbinsel: Alt-Datça mit seinen Steinhäusern und Palamutbükü mit Fischrestaurants direkt am Strand.'] },
    marmaris: { tab: 'Ab Marmaris', sub: 'Bozburun-Halbinsel', title: 'Marmaris – Bozburun – Selimiye – Marmaris', sm: 'ca. 90 sm', img: 'marmaris-altstadt', alt: 'Altstadt von Marmaris mit Burg und Yachthafen',
      intro: 'Rund um die Bozburun-Halbinsel: Fischerdörfer, Felsenbuchten und kleine Häfen abseits des Trubels.',
      days: [
        ['Samstag', 'Anreise', 'Marmaris', 'Check-in in der Marina. Abends durch die Altstadtgassen unterhalb der Burg und über den Basar.', 0, 'marmaris'],
        ['Sonntag', 'ca. 12 sm', 'Kumlubük', 'Raus aus der Bucht von Marmaris, vorbei an Turunç. Kumlubük empfängt dich mit Sandstrand, Pinien und Restaurant-Stegen.', 0, 'kumlubuk'],
        ['Montag', 'ca. 16 sm', 'Bozukkale', 'Rund um die Südspitze der Halbinsel. Über der Ankerbucht stehen die Mauern der antiken Festung Loryma, unten warten Fischtavernen mit eigenem Steg.', 0, 'bozukkale'],
        ['Dienstag', 'ca. 12 sm', 'Bozburun', 'Ein ursprüngliches Fischerdorf: kleiner Hafen, ehrliche Lokantas und Tavernen direkt am Wasser.', 0, 'bozburun'],
        ['Mittwoch', 'ca. 8 sm', 'Selimiye', 'Für viele das schönste Dorf der Küste. Restaurants direkt am Wasser, Bougainvillea an den Hauswänden und Blick über den Hisarönü-Golf.', 1, 'selimiye'],
        ['Donnerstag', 'ca. 28 sm', 'Çiftlik', 'Die längste Etappe der Woche, ideal zum Segeln. Badestopp in der Serçe-Bucht, abends Ankern vor dem langen Strand von Çiftlik.', 0, 'ciftlik'],
        ['Freitag', 'ca. 10 sm', 'Marmaris', 'Vormittags ein letzter Badestopp, nachmittags zurück in die Marina.', 0, 'marmaris'],
        ['Samstag', 'Abreise', 'Marmaris', 'Check-out am Vormittag, Transfer zum Flughafen Dalaman.', 0],
      ],
      tip: ['Variante', 'Orhaniye & Datça', 'Weiter in den Hisarönü-Golf nach Orhaniye mit der Sandbank Kız Kumu, auf der du scheinbar übers Wasser läufst, und hinüber nach Datça.'] },
    gocek: { tab: 'Ab Göcek / Fethiye', sub: '12 Inseln & Lykien', title: 'Göcek – 12 Inseln – Butterfly Valley – Dalyan – Göcek', sm: 'ca. 95 sm', img: 'goecek', alt: 'Göcek mit Marinas und bewaldeter Halbinsel aus der Luft',
      intro: 'Das entspannteste Revier der Türkei: kurze Etappen durch die 12 Inseln, dazu Butterfly Valley, Fethiye und ein Flussausflug nach Dalyan.',
      days: [
        ['Samstag', 'Anreise', 'Göcek', 'Check-in in einer der Marinas. Abends an der Promenade mit Cafés, Boutiquen und Restaurants am Wasser.', 0, 'gocek'],
        ['Sonntag', 'ca. 8 sm', 'Tersane & Kapı Creek', 'Durch die Inselwelt der 12 Inseln. Badestopp vor Tersane mit den Resten einer alten Werft, abends Festmachen im kleinen Fjord.', 0, 'tersane'],
        ['Montag', 'ca. 6 sm', 'Wall Bay & Kleopatras Bad', 'Schnorcheln über antiken Mauern im Wasser, Landleine an die Pinien. Morgens bringt ein Versorgungsboot frisches Brot direkt an Bord.', 0, 'wall'],
        ['Dienstag', 'ca. 20 sm', 'Gemiler & Butterfly Valley', 'Byzantinische Kirchenruinen auf der Insel Gemiler, dann Ankern vor dem Schmetterlingstal mit Wasserfall, das nur vom Wasser aus erreichbar ist. Ölüdeniz liegt gleich nebenan.', 1, 'butterfly'],
        ['Mittwoch', 'ca. 12 sm', 'Fethiye', 'Lykische Felsengräber über der Stadt und der Fischmarkt, auf dem du deinen Fisch kaufst und gleich nebenan grillen lässt.', 0, 'fethiye'],
        ['Donnerstag', 'ca. 28 sm', 'Ekincik & Dalyan', 'Mit dem Flussboot den Dalyan hinauf: Felsengräber von Kaunos, Schilfkanäle und der Iztuzu-Strand, an dem Meeresschildkröten ihre Eier ablegen.', 1, 'ekincik'],
        ['Freitag', 'ca. 22 sm', 'Sarsala & Göcek', 'Letzter Badetag in der Sarsala-Bucht, am Nachmittag zurück nach Göcek.', 0, 'sarsala'],
        ['Samstag', 'Abreise', 'Göcek', 'Check-out am Vormittag, in rund 20 Minuten am Flughafen Dalaman.', 0],
      ],
      tip: ['Verlängerung', 'Kaş & Kekova', 'Mit 10 bis 14 Nächten weiter entlang der Lykischen Küste nach Kalkan, Kaş und Kekova mit der versunkenen Stadt. In der Karte gestrichelt nach Südosten angedeutet.'] },
    oneway: { tab: 'Einweg', sub: 'Bodrum → Göcek · Aufpreis', title: 'Einwegtörn Bodrum – Knidos – Bozburun – Göcek', sm: 'ca. 125 sm', img: 'steilkueste', alt: 'Steilküste mit Pinienwäldern am Meer', ow: true,
      intro: 'Zwei Reviere in einer Woche: von der Ägäis bis an die Lykische Küste. Einwegtörns sind nur eingeschränkt möglich, mit wenigen Yachten und immer gegen Aufpreis (Einweggebühr). Auch in Gegenrichtung buchbar, sofern verfügbar.',
      days: [
        ['Samstag', 'Anreise', 'Bodrum', 'Check-in in Bodrum, Abendessen unter der Burg.', 0, 'bodrum'],
        ['Sonntag', 'ca. 22 sm', 'Knidos', 'Nach Süden bis zur Spitze der Datça-Halbinsel, Ankern im antiken Hafen.', 1, 'knidos'],
        ['Montag', 'ca. 14 sm', 'Datça', 'Steinhäuser in Alt-Datça, Mandel- und Olivenhaine, entspannte Hafenpromenade.', 0, 'datca'],
        ['Dienstag', 'ca. 18 sm', 'Bozburun', 'Über den Hisarönü-Golf in das ursprüngliche Fischerdorf.', 0, 'bozburun'],
        ['Mittwoch', 'ca. 22 sm', 'Kumlubük', 'Um die Südspitze der Bozburun-Halbinsel, Badestopp bei Bozukkale.', 0, 'kumlubuk'],
        ['Donnerstag', 'ca. 25 sm', 'Ekincik & Dalyan', 'Flussfahrt zu den Felsengräbern von Kaunos und zum Schildkrötenstrand.', 1, 'ekincik'],
        ['Freitag', 'ca. 25 sm', 'Göcek', 'Durch den Golf von Fethiye nach Göcek, Badestopp in den 12 Inseln.', 0, 'gocek'],
        ['Samstag', 'Abreise', 'Göcek', 'Check-out, Rückflug ab Dalaman.', 0],
      ],
      tip: ['Gut zu wissen', 'Aufpreis & Verfügbarkeit', 'Einwegtörns kosten immer einen Aufpreis (Einweggebühr) und sind nur mit ausgewählten Yachten möglich. Anreise nach Bodrum-Milas, Rückflug ab Dalaman. Wir prüfen Verfügbarkeit und Aufpreis für deinen Termin.'] },
  } as Record<RouteKey, Route>,
  expKick: 'Erlebnisse an Bord und an Land', expH2: 'Was eine Segelwoche in der Türkei besonders macht',
  expIntro: 'Es sind die kleinen Momente: das Brotboot am Morgen, der Sprung ins Wasser vor dem Frühstück, der Abend unter einem Himmel voller Sterne.',
  tiles: [
    ['nacht-steg-s', 'Yachten am beleuchteten Steg unter Sternenhimmel', 'Abends am Restaurant-Steg', 'Festmachen, duschen, Tisch am Wasser. Fisch vom Tag, Mezze und Rakı, die Yacht liegt zwei Schritte entfernt.'],
    ['theater-s', 'Antikes Theater an der türkischen Ägäisküste', 'Antike zum Anfassen', 'Theater, Tempel und Felsengräber, oft nur einen Dinghy-Ausflug von der Ankerbucht entfernt.'],
    ['inseln-luft', 'Inseln und türkisfarbenes Flachwasser aus der Luft', 'Wasser wie im Aquarium', 'Sicht bis zum Grund, Felsen, Seegraswiesen und Fischschwärme. Schnorchel einpacken, der Rest kommt von allein.'],
    ['nacht-bucht-s', 'Segelyachten in einer stillen Bucht bei Nacht', 'Nächte vor Anker', 'Kein Licht, kein Lärm, nur Zikaden und Sterne. Mit Landleine an die Pinien, so liegt man in den türkischen Buchten.'],
    ['nacht-marina-s', 'Beleuchtete Marina mit Yachten am Abend', 'Marinas mit Komfort', 'Moderne Häfen mit Duschen, Restaurants und oft einem Pool. Ideal für den ersten und den letzten Abend.'],
    ['bucht-baum-s', 'Ankerbucht mit Restaurant-Steg und Bergen', 'Herzliche Gastfreundschaft', 'Frisches Brot vom Versorgungsboot, ein Çay beim Hafenmeister, Eis aus dem Dinghy: Türkei ist Service mit Herz.'],
  ],
  galKick: 'Eindrücke', galH2: 'Bilder von der türkischen Küste', galIntro: 'Klick auf ein Bild, um es groß zu sehen.',
  gal: ['Yachten vor Anker in einer tiefblauen Bucht', 'Göcek mit Marinas und Inseln', 'Altstadt und Hafen von Marmaris', 'Weite Bucht mit Pinienwäldern',
    'Yachten am Steg unter Sternenhimmel', 'Antikes Theater', 'Ionische Säulen einer antiken Stätte', 'Ankerbucht mit Restaurant-Steg', 'Steilküste mit Pinienwäldern',
    'Marina Marmaris aus der Luft', 'Marina bei Nacht', 'Bucht bei Nacht', 'Inseln und Flachwasser aus der Luft'],
  galOpen: 'Bild vergrößern', lbClose: 'Schließen', lbPrev: 'Vorheriges Bild', lbNext: 'Nächstes Bild', lbLabel: 'Bildansicht',
  climKick: 'Beste Reisezeit', climH2: 'Wann ist die beste Zeit zum Segeln in der Türkei?',
  climIntro: '**Mai, Juni und September** sind für die meisten Gäste ideal: warmes Wasser, angenehme Temperaturen und ruhige Buchten. Im Juli und August ist es heiß, dann weht rund um Bodrum nachmittags oft ein kräftiger Meltemi. Im Golf von Fethiye bleibt es geschützter. Unser Tipp ist der **Oktober**: Das Meer hat noch rund 23 °C, und in den Buchten ist viel Platz.',
  climHead: ['Monat', 'Luft (Tag)', 'Wasser', 'So fühlt es sich an'],
  climate: [
    ['April', 'Frühling, alles blüht, Buchten fast leer. Wasser noch frisch.'],
    ['Mai', 'Angenehm warm, ruhige Häfen, ideal zum Wandern an Land.'],
    ['Juni', 'Sommer beginnt, Wasser schon schön warm, lange Abende.'],
    ['Juli', 'Hochsommer und Ferienzeit. Bei Bodrum nachmittags oft kräftiger Wind.'],
    ['August', 'Wärmstes Wasser des Jahres, belebte Buchten, Meltemi im Westen.'],
    ['September', 'Für viele der schönste Monat: warmes Meer, ruhiger, mildes Licht.'],
    ['Oktober', 'Unser Tipp: weiterhin Badewetter, warmes Meer und ruhige Buchten.'],
  ],
  climNote: 'Gerundete Durchschnittswerte für die Region Bodrum bis Fethiye. Das tatsächliche Wetter kann abweichen.',
  reqKick: 'Unverbindliche Anfrage', reqH2: 'Deine Segelreise in der Türkei: Angebot in 24 Stunden',
  reqIntro: 'Sag uns, wann und mit wem du segeln möchtest. Wir schicken dir passende Yachten mit Endpreis, inklusive Skipper, wenn gewünscht.',
  step: ['1 · Ausgangshafen', '2 · Yacht & Crew', '3 · Termin & Gäste', '4 · Deine Daten'],
  opts: {
    base: ['Bodrum', 'Marmaris', 'Göcek / Fethiye', 'Einweg', 'Bitte beraten'],
    type: ['Katamaran', 'Segelyacht', 'Motoryacht', 'Offen'],
    crew: ['Mit Skipper', 'Skipper + Hostess', 'Ohne Skipper (mit Schein)'],
    dur: ['7 Nächte', '10 Nächte', '14 Nächte', 'Flexibel'],
  },
  owHintB: 'Einweg Bodrum ↔ Göcek:', owHint: ' nur eingeschränkt verfügbar und immer mit Aufpreis (Einweggebühr). Wir nennen dir den genauen Betrag im Angebot.',
  fArr: 'Anreise ab', fDur: 'Dauer', fAd: 'Erwachsene', fCh: 'Kinder', fName: 'Vor- und Nachname', fMail: 'E-Mail', fTel: 'Telefon',
  fMsg: 'Wünsche (optional)', fMsgPh: 'z. B. Klimaanlage, Kinder an Bord, Geburtstag, Lieblingsbucht …',
  sumH: 'Deine Anfrage', sumKeys: ['Hafen', 'Yacht', 'Crew', 'Anreise', 'Dauer', 'Gäste'], sumOw: 'Einweg (mit Aufpreis)', sumOpen: 'noch offen',
  sumAd: 'Erw.', sumCh: 'Kinder',
  sumList: ['Kostenlos und unverbindlich', 'Persönliche Beratung durch unser Team', 'Endpreis inklusive aller Nebenkosten'],
  agbA: 'Ich akzeptiere die', agbLink: 'Datenschutzbestimmungen', agbPath: '/datenschutz',
  submit: 'Angebot anfordern', sending: 'Wird gesendet …', note24: 'Antwort innerhalb von 24 Stunden.',
  errFields: 'Bitte prüf die markierten Felder.', errAgb: 'Bitte bestätige die Datenschutzbestimmungen.', errSend: 'Das Senden hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib uns per WhatsApp.',
  doneH: (n: string) => `Danke, ${n}! Deine Anfrage ist bei uns angekommen.`,
  doneP: (b: string) => `Wir melden uns innerhalb von 24 Stunden mit passenden Yachten und Endpreisen für ${b}. Eine Bestätigung ist an deine E-Mail-Adresse unterwegs.`,
  doneNew: 'Weitere Anfrage', waBtn: 'WhatsApp',
  doneWhat: ['Bodrum', 'Marmaris', 'Göcek / Fethiye', 'den Einwegtörn', 'Deine Segelreise in der Türkei'],
  waText: 'Hallo, ich interessiere mich für eine Segelreise in der Türkei.',
  travKick: 'Anreise', travH2: 'Anreise zu deiner Segelreise in der Türkei',
  travIntro: 'In der Saison gibt es Direktflüge aus Deutschland, Österreich und der Schweiz nach Bodrum und Dalaman. Den Transfer zur Yacht organisieren wir gerne für dich.',
  changeRoute: 'Route ändern',
  air: {
    bodrum: { bjv: 'Passt zu deiner Route', note: 'Für die Route **ab Bodrum** fliegst du am besten nach **Bodrum-Milas**.' },
    marmaris: { dlm: 'Passt zu deiner Route', note: 'Für die Route **ab Marmaris** fliegst du am besten nach **Dalaman**.' },
    gocek: { dlm: 'Passt zu deiner Route', note: 'Für die Route **ab Göcek** fliegst du am besten nach **Dalaman**, nur rund 20 Minuten von der Marina.' },
    oneway: { bjv: 'Anreise', dlm: 'Rückflug', note: 'Beim **Einwegtörn** landest du in **Bodrum-Milas** und fliegst ab **Dalaman** zurück.' },
  } as Record<RouteKey, { bjv?: string; dlm?: string; note: string }>,
  trav: [
    ['dlm', 'Flughafen Dalaman (DLM)', 'Für Göcek, Fethiye und Marmaris. Nach Göcek sind es nur rund 20 Minuten, nach Fethiye ca. 45 Minuten, nach Marmaris ca. 1,5 Stunden.', 'Privat-Transfer buchen wir gerne dazu.'],
    ['bjv', 'Flughafen Bodrum-Milas (BJV)', 'Für Törns ab Bodrum. Bis zu den Marinas auf der Bodrum-Halbinsel sind es ca. 40 bis 50 Minuten.', 'Auch Start- oder Zielflughafen eines Einwegtörns.'],
  ],
  local: ['Vor Ort', 'Bezahlt wird in Türkischen Lira, Kreditkarten sind in Marinas und Restaurants weit verbreitet. Die Türkei liegt das ganze Jahr in der Zeitzone UTC+3.', 'Steckdosen wie in Mitteleuropa (Typ C/F).'],
  faqH: 'Häufige Fragen zum Segeln in der Türkei',
  faq: [
    ['Brauche ich für eine Segelreise in der Türkei einen Segelschein?', 'Nein, wenn du mit Skipper reist. Der Skipper übernimmt die Verantwortung für die Yacht, du genießt Buchten, Baden und Landgänge. Wer selbst skippern möchte, braucht einen gültigen Bootsführerschein für das Meer und ein Funkzeugnis. Wir prüfen gerne, ob dein Schein anerkannt wird.'],
    ['Welches Revier in der Türkei ist das beste für Einsteiger und Familien?', 'Göcek und Fethiye. Die 12 Inseln im Golf von Fethiye liegen geschützt, die Tagesetappen sind kurz und fast jede Bucht hat einen Restaurant-Steg. Der Flughafen Dalaman ist nur rund 20 Autominuten von Göcek entfernt.'],
    ['Wann ist die beste Reisezeit zum Segeln in der Türkei?', 'Die Saison läuft von April bis Oktober. Mai, Juni und September sind ideal: warmes Wasser, angenehme Temperaturen und ruhigere Buchten. Juli und August sind am heißesten, dann weht rund um Bodrum nachmittags oft ein kräftiger Meltemi, im Golf von Fethiye ist es deutlich geschützter. Auch der Oktober lohnt sich: Das Meer hat dann noch rund 23 °C.'],
    ['Bodrum, Marmaris oder Göcek: Welcher Ausgangshafen passt zu mir?', 'Bodrum verbindet Szene-Marinas mit dem ursprünglichen Golf von Gökova und der antiken Stadt Knidos, ideal für alle, die gerne segeln. Marmaris ist der Ausgangspunkt für die Bozburun-Halbinsel mit ihren Fischerdörfern und einsamen Buchten. Göcek und Fethiye bieten das geschützteste Revier mit den 12 Inseln, Butterfly Valley und dem Dalyan-Fluss.'],
    ['Kann ich von der Türkei aus zu den griechischen Inseln segeln?', 'Nein. Unsere Törns in der Türkei bleiben in türkischen Gewässern. Inseln wie Kos, Symi oder Rhodos siehst du zwar am Horizont, Abstecher dorthin bieten wir grundsätzlich nicht an. Die türkische Küste hat genug Buchten für mehrere Wochen.'],
    ['Sind Einwegtörns zwischen Bodrum und Göcek möglich?', 'Nur eingeschränkt. Einwegtörns sind mit wenigen ausgewählten Yachten möglich und immer mit einem Aufpreis (Einweggebühr) verbunden. Wir prüfen Verfügbarkeit und Aufpreis für deinen Termin und nennen dir den genauen Betrag im Angebot.'],
    ['Katamaran oder Segelyacht: Was passt besser?', 'Der Katamaran bietet viel Platz, kaum Schräglage und große Liegeflächen und ist ideal für Familien und Freundesgruppen. Die Segelyacht ist günstiger und bietet echtes Segelgefühl, perfekt für Paare und kleinere Crews. Mit Skipper ist beides ohne Segelschein möglich.'],
    ['Was kostet eine Segelreise in der Türkei?', 'Das hängt von Yacht, Größe, Termin und Skipper ab. Die Türkei ist im Mittelmeer-Vergleich oft günstiger, auch Marinas und Restaurants sind preiswerter als in Kroatien oder Griechenland. Du bekommst von uns innerhalb von 24 Stunden ein konkretes Angebot mit Endpreis.'],
    ['Welcher Wechseltag gilt in der Türkei?', 'Meist Samstag, bei manchen Yachten auch Freitag oder Sonntag. Check-in ist in der Regel am Nachmittag, Check-out am Vormittag. Wir richten Termin und Anreise nach deinen Flügen.'],
    ['Brauche ich für die Türkei ein Visum?', 'Für touristische Aufenthalte benötigen Staatsangehörige aus Deutschland, Österreich und der Schweiz in der Regel kein Visum. Bitte prüf vor der Reise die aktuellen Einreisebestimmungen, zum Beispiel beim Auswärtigen Amt, und ob dein Ausweisdokument noch gültig ist.'],
  ],
  ctaKick: 'Persönliche Beratung', ctaH2: 'Noch unsicher, welches Revier passt?',
  ctaText: 'Wir kennen alle drei Ausgangshäfen aus eigener Erfahrung und sagen dir ehrlich, welche Route zu deiner Crew passt. Ruf an oder schreib uns.',
  ctaBtn: 'Angebot anfragen →', ctaWa: 'WhatsApp +43 660 2652481', ctaPhone: 'Telefon +43 1 997 15 82 · Mo–Fr 10–19 Uhr',
  credits: 'Fotos: Yacht-Urlaub. Revierkarte schematisch, nicht zur Navigation.',
  dateLoc: 'de-DE', navKm: 'sm',
  tdSchemaName: 'Segelreise Türkei – Bodrum, Marmaris, Göcek & Fethiye',
  tdSchemaDesc: 'Segeln an der türkischen Ägäis- und Lykischen Küste: Routenvorschläge ab Bodrum, Marmaris und Göcek/Fethiye mit Skipper.',
  tdTourist: ['Segelurlaub', 'Familienurlaub', 'Gruppenreise'],
  attractions: ['Golf von Gökova', 'Knidos', 'Bozburun-Halbinsel', 'Selimiye', '12 Inseln von Göcek', 'Butterfly Valley', 'Dalyan und Kaunos', 'Kekova'],
  breadAll: 'Destinationen',
}

const EN: typeof DE = {
  seoTitle: 'Sailing Holiday Turkey: Sail from Bodrum, Marmaris & Göcek | Yacht-Holiday',
  seoDesc: 'Sailing holiday in Turkey with skipper: cruises from Bodrum, Marmaris and Göcek/Fethiye. Gulf of Gökova, 12 Islands, Knidos, Dalyan. Catamaran or yacht. Quote in 24 h.',
  crumbDest: 'Destinations', crumbHere: 'Turkey', destPath: '/en/destinations',
  badge: 'Season April to October', eyebrow: 'Turkish Aegean · Lycian Coast',
  h1: 'Sailing Holiday Turkey: Sail from Bodrum to Göcek',
  lead: 'Pine forests down to the water, bays like a painting and evenings at the restaurant jetty. Your yacht cruise with skipper from Bodrum, Marmaris or Göcek, on a catamaran or sailing yacht.',
  ctaOffer: 'Quote within 24 h →', ctaRoutes: 'View routes',
  heroAlt: 'Sailing yachts at anchor in a turquoise bay on the Turkish coast',
  whyKick: 'Why Turkey', whyH2: 'Sailing holiday in Turkey: bays, antiquity and hospitality',
  whyIntro: 'The coast between Bodrum and Kekova is one of the most beautiful sailing areas in the Mediterranean. Hundreds of bays, crystal-clear water and ancient cities right on the shore. Add the hospitality you feel in every harbour, and prices that are often lower than in Croatia or Greece.',
  why: [
    ['Sheltered bays, short hops', 'Daily legs mostly between 8 and 25 nautical miles. Plenty of time for swimming, snorkelling and arriving.'],
    ['Antiquity right at the bay', 'Knidos, Kaunos, Loryma and the Lycian rock tombs: you anchor where others arrive by coach.'],
    ['Evenings at the restaurant jetty', 'Many bay restaurants have their own jetties. If you dine there, you usually moor for free, with fresh fish and meze right by your bathing ladder.'],
    ['A long season', 'Even in October the sea is still around 73 °F (23 °C). You swim and sail here while the season is winding down elsewhere in the Mediterranean.'],
  ],
  answer: '**In short:** The three most important departure ports for a sailing holiday in Turkey are **Bodrum** (Gulf of Gökova and Knidos), **Marmaris** (Bozburun Peninsula and Hisarönü Gulf) and **Göcek/Fethiye** (12 Islands and the Lycian Coast). You fly into Bodrum-Milas or Dalaman, and a week with skipper needs no sailing licence.',
  sideH: 'Travel facts Turkey', sideBtn: 'Request a quote →',
  side: [
    ['Ports', 'Bodrum, Marmaris, Göcek, Fethiye'], ['Changeover day', 'usually Saturday'], ['Duration', 'from 7 nights'], ['One-way', 'limited, with surcharge'],
    ['Season', 'April to October'], ['Water', 'up to approx. 79 °F (26 °C) in August'], ['Yachts', 'Catamaran, sailing yacht, motor yacht'],
    ['Skipper', 'bookable, with hostess on request'], ['Airports', 'Bodrum-Milas (BJV), Dalaman (DLM)'],
  ],
  basesKick: 'The departure ports', basesH2: 'Bodrum, Marmaris or Göcek: which departure port suits you?',
  basesIntro: 'All three ports are on the same coast but feel very different. Here is the quick comparison.',
  baseLabels: ['Airport', 'Ideal for', 'Highlights'], baseBtn: 'View route',
  routesKick: 'Route suggestions · 7 nights each', routesH2: 'Sailing cruise Turkey: three round trips and a one-way option',
  routesIntro: 'Our route suggestions are a framework, not a timetable. Your skipper adapts the legs to wind, weather and your wishes.',
  tabsLabel: 'Choose a route',
  mapTitle: 'Map of the south-west Turkish sailing area with the departure ports Bodrum, Marmaris and Göcek/Fethiye',
  mapOpen: 'show route', legend: ['Departure port (click for the route)', 'Stopover', 'Selected route', 'One-way cruise', 'Extension'],
  mapCap: 'Schematic map, not for navigation. (GR) = Greek islands.',
  nights7: '7 nights', changeDay: 'Changeover Saturday', loop: 'Round trip', owFee: 'Surcharge: one-way fee', owLimited: 'Limited availability only',
  askRoute: 'Request this route',
  bases: [
    { id: 'bodrum', name: 'Bodrum', tag: 'Lively & great for sailing', img: 'bucht-panorama-s', alt: 'Wide bay with pine forests and mountains',
      air: 'Bodrum-Milas, approx. 45 min', best: 'Couples and friends who love sailing and going out in the evening', hi: 'Gulf of Gökova, Cleopatra Island, Knidos',
      text: 'White houses, a crusader castle and trendy marinas, with the unspoilt Gulf of Gökova right on the doorstep.' },
    { id: 'marmaris', name: 'Marmaris', tag: 'Authentic & varied', img: 'marmaris-marina-s', alt: 'Marina and old town of Marmaris from the air',
      air: 'Dalaman, approx. 1.5 h', best: 'Explorers looking for fishing villages and secluded bays', hi: 'Bozburun, Selimiye, Bozukkale',
      text: 'A large, well-equipped marina and, right next door, the Bozburun Peninsula: boat-building villages, rocky bays and hardly any crowds.' },
    { id: 'gocek', name: 'Göcek & Fethiye', tag: 'Sheltered & green', img: 'goecek-s', alt: 'Göcek with its marinas and islands from the air',
      air: 'Dalaman, approx. 20 min', best: 'Families, beginners and those who like to enjoy', hi: '12 Islands, Butterfly Valley, Dalyan',
      text: 'The most sheltered sailing area in Turkey: wooded islands, calm water and short distances, perfect for a relaxed first cruise.' },
  ] as Base[],
  routes: {
    bodrum: { tab: 'From Bodrum', sub: 'Gökova & Knidos', title: 'Bodrum – Gulf of Gökova – Knidos – Bodrum', sm: 'approx. 110 nm', img: 'bucht-panorama', alt: 'Bay with pine forests on the Turkish Aegean',
      intro: 'The route for everyone who loves sailing: into the green Gulf of Gökova, past Cleopatra Island and on to the ancient city of Knidos at the tip of the Datça Peninsula.',
      days: [
        ['Saturday', 'Arrival', 'Bodrum', 'Check-in in the afternoon at the marina. A stroll beneath the crusader castle of St Peter and your first dinner on the waterfront promenade.', 0, 'bodrum'],
        ['Sunday', 'approx. 20 nm', 'Orak Adası & Çökertme', 'First swim stop at Orak Adası, where the water glows Caribbean turquoise. In the evening you moor at a restaurant jetty in Çökertme.', 0, 'cokertme'],
        ['Monday', 'approx. 23 nm', 'Sedir Adası & Karacasöğüt', 'Cleopatra Island with its famous pale sandy beach, which is protected. Overnight in the green, sheltered bay of Karacasöğüt.', 1, 'sedir'],
        ['Tuesday', 'approx. 12 nm', 'İngiliz Limanı & Yedi Adalar', 'A short day in the south of the gulf: swim stop in English Harbour, anchoring in the evening among the small rocky islands of Yedi Adalar, the “Seven Islands”.', 0, 'yedi'],
        ['Wednesday', 'approx. 20 nm', 'Mersincik', 'Along the north coast of the Datça Peninsula into a quiet bay with crystal-clear water, ideal for snorkelling and paddling.', 0, 'mersincik'],
        ['Thursday', 'approx. 12 nm', 'Knidos', 'Anchoring in the ancient harbour of Knidos. In the afternoon a walk through the theatre and temple ruins, in the evening the sun sets over the Aegean.', 1, 'knidos'],
        ['Friday', 'approx. 22 nm', 'Bodrum', 'Back to Bodrum on the afternoon breeze. Last evening in the old town or at the marina.', 0, 'bodrum'],
        ['Saturday', 'Departure', 'Bodrum', 'Check-out in the morning, transfer to Bodrum-Milas airport.', 0],
      ],
      tip: ['Variation', 'Datça & Palamutbükü', 'Instead of the Gulf of Gökova you head for the south coast of the Datça Peninsula: Old Datça with its stone houses and Palamutbükü with fish restaurants right on the beach.'] },
    marmaris: { tab: 'From Marmaris', sub: 'Bozburun Peninsula', title: 'Marmaris – Bozburun – Selimiye – Marmaris', sm: 'approx. 90 nm', img: 'marmaris-altstadt', alt: 'Old town of Marmaris with castle and marina',
      intro: 'Around the Bozburun Peninsula: fishing villages, rocky bays and small harbours away from the crowds.',
      days: [
        ['Saturday', 'Arrival', 'Marmaris', 'Check-in at the marina. In the evening through the old-town lanes below the castle and across the bazaar.', 0, 'marmaris'],
        ['Sunday', 'approx. 12 nm', 'Kumlubük', 'Out of the bay of Marmaris, past Turunç. Kumlubük welcomes you with a sandy beach, pines and restaurant jetties.', 0, 'kumlubuk'],
        ['Monday', 'approx. 16 nm', 'Bozukkale', 'Around the southern tip of the peninsula. The walls of the ancient fortress of Loryma stand above the anchorage, while fish tavernas with their own jetties wait below.', 0, 'bozukkale'],
        ['Tuesday', 'approx. 12 nm', 'Bozburun', 'An authentic fishing village: a small harbour, honest lokantas and tavernas right on the water.', 0, 'bozburun'],
        ['Wednesday', 'approx. 8 nm', 'Selimiye', 'For many the most beautiful village on the coast. Restaurants right on the water, bougainvillea on the house walls and a view across the Hisarönü Gulf.', 1, 'selimiye'],
        ['Thursday', 'approx. 28 nm', 'Çiftlik', 'The longest leg of the week, ideal for sailing. Swim stop in Serçe Bay, anchoring in the evening off the long beach of Çiftlik.', 0, 'ciftlik'],
        ['Friday', 'approx. 10 nm', 'Marmaris', 'One last swim stop in the morning, back into the marina in the afternoon.', 0, 'marmaris'],
        ['Saturday', 'Departure', 'Marmaris', 'Check-out in the morning, transfer to Dalaman airport.', 0],
      ],
      tip: ['Variation', 'Orhaniye & Datça', 'On into the Hisarönü Gulf to Orhaniye with the Kız Kumu sandbank, where you seem to walk on water, and across to Datça.'] },
    gocek: { tab: 'From Göcek / Fethiye', sub: '12 Islands & Lycia', title: 'Göcek – 12 Islands – Butterfly Valley – Dalyan – Göcek', sm: 'approx. 95 nm', img: 'goecek', alt: 'Göcek with marinas and wooded peninsula from the air',
      intro: 'The most relaxed sailing area in Turkey: short legs through the 12 Islands, plus Butterfly Valley, Fethiye and a river trip to Dalyan.',
      days: [
        ['Saturday', 'Arrival', 'Göcek', 'Check-in at one of the marinas. In the evening along the promenade with cafés, boutiques and waterfront restaurants.', 0, 'gocek'],
        ['Sunday', 'approx. 8 nm', 'Tersane & Kapı Creek', 'Through the island world of the 12 Islands. Swim stop at Tersane with the remains of an old shipyard, moor in the little fjord in the evening.', 0, 'tersane'],
        ['Monday', 'approx. 6 nm', 'Wall Bay & Cleopatra’s Bath', 'Snorkel over ancient walls under water, stern line to the pines. In the morning a supply boat brings fresh bread right to your yacht.', 0, 'wall'],
        ['Tuesday', 'approx. 20 nm', 'Gemiler & Butterfly Valley', 'Byzantine church ruins on Gemiler Island, then anchor off Butterfly Valley with its waterfall, reachable only from the water. Ölüdeniz is right next door.', 1, 'butterfly'],
        ['Wednesday', 'approx. 12 nm', 'Fethiye', 'Lycian rock tombs above the town and the fish market, where you buy your fish and have it grilled next door.', 0, 'fethiye'],
        ['Thursday', 'approx. 28 nm', 'Ekincik & Dalyan', 'Up the Dalyan river by boat: the rock tombs of Kaunos, reed channels and İztuzu Beach, where sea turtles lay their eggs.', 1, 'ekincik'],
        ['Friday', 'approx. 22 nm', 'Sarsala & Göcek', 'A last swimming day in Sarsala Bay, back to Göcek in the afternoon.', 0, 'sarsala'],
        ['Saturday', 'Departure', 'Göcek', 'Check-out in the morning, at Dalaman airport in about 20 minutes.', 0],
      ],
      tip: ['Extension', 'Kaş & Kekova', 'With 10 to 14 nights, continue along the Lycian Coast to Kalkan, Kaş and Kekova with its sunken city. Indicated on the map as a dashed line to the south-east.'] },
    oneway: { tab: 'One-way', sub: 'Bodrum → Göcek · surcharge', title: 'One-way cruise Bodrum – Knidos – Bozburun – Göcek', sm: 'approx. 125 nm', img: 'steilkueste', alt: 'Steep coast with pine forests by the sea', ow: true,
      intro: 'Two sailing areas in one week: from the Aegean to the Lycian Coast. One-way cruises are possible only to a limited extent, with a few yachts and always against a surcharge (one-way fee). Bookable in the opposite direction too, where available.',
      days: [
        ['Saturday', 'Arrival', 'Bodrum', 'Check-in in Bodrum, dinner beneath the castle.', 0, 'bodrum'],
        ['Sunday', 'approx. 22 nm', 'Knidos', 'South to the tip of the Datça Peninsula, anchoring in the ancient harbour.', 1, 'knidos'],
        ['Monday', 'approx. 14 nm', 'Datça', 'Stone houses in Old Datça, almond and olive groves, a relaxed harbour promenade.', 0, 'datca'],
        ['Tuesday', 'approx. 18 nm', 'Bozburun', 'Across the Hisarönü Gulf to the authentic fishing village.', 0, 'bozburun'],
        ['Wednesday', 'approx. 22 nm', 'Kumlubük', 'Around the southern tip of the Bozburun Peninsula, swim stop at Bozukkale.', 0, 'kumlubuk'],
        ['Thursday', 'approx. 25 nm', 'Ekincik & Dalyan', 'River trip to the rock tombs of Kaunos and the turtle beach.', 1, 'ekincik'],
        ['Friday', 'approx. 25 nm', 'Göcek', 'Through the Gulf of Fethiye to Göcek, swim stop in the 12 Islands.', 0, 'gocek'],
        ['Saturday', 'Departure', 'Göcek', 'Check-out, flight home from Dalaman.', 0],
      ],
      tip: ['Good to know', 'Surcharge & availability', 'One-way cruises always carry a surcharge (one-way fee) and are possible only with selected yachts. Arrive at Bodrum-Milas, fly home from Dalaman. We check availability and the surcharge for your dates.'] },
  } as Record<RouteKey, Route>,
  expKick: 'Experiences on board and ashore', expH2: 'What makes a sailing week in Turkey special',
  expIntro: 'It is the small moments: the bread boat in the morning, the jump into the water before breakfast, the evening under a sky full of stars.',
  tiles: [
    ['nacht-steg-s', 'Yachts at a lit jetty under a starry sky', 'Evenings at the restaurant jetty', 'Moor up, shower, a table by the water. Fish of the day, meze and rakı, with your yacht two steps away.'],
    ['theater-s', 'Ancient theatre on the Turkish Aegean coast', 'Antiquity within reach', 'Theatres, temples and rock tombs, often just a dinghy ride from the anchorage.'],
    ['inseln-luft', 'Islands and turquoise shallows from the air', 'Water like an aquarium', 'Visibility to the seabed, rocks, seagrass meadows and shoals of fish. Pack your snorkel, the rest comes by itself.'],
    ['nacht-bucht-s', 'Sailing yachts in a quiet bay at night', 'Nights at anchor', 'No lights, no noise, just cicadas and stars. With a stern line to the pines, this is how you lie in the Turkish bays.'],
    ['nacht-marina-s', 'Lit marina with yachts in the evening', 'Marinas with comfort', 'Modern harbours with showers, restaurants and often a pool. Ideal for the first and the last evening.'],
    ['bucht-baum-s', 'Anchorage with restaurant jetty and mountains', 'Warm hospitality', 'Fresh bread from the supply boat, a çay with the harbour master, ice cream from the dinghy: Turkey is service with heart.'],
  ],
  galKick: 'Impressions', galH2: 'Pictures of the Turkish coast', galIntro: 'Click a picture to see it full size.',
  gal: ['Yachts at anchor in a deep blue bay', 'Göcek with marinas and islands', 'Old town and harbour of Marmaris', 'Wide bay with pine forests',
    'Yachts at a jetty under a starry sky', 'Ancient theatre', 'Ionic columns of an ancient site', 'Anchorage with restaurant jetty', 'Steep coast with pine forests',
    'Marmaris marina from the air', 'Marina at night', 'Bay at night', 'Islands and shallows from the air'],
  galOpen: 'Enlarge picture', lbClose: 'Close', lbPrev: 'Previous picture', lbNext: 'Next picture', lbLabel: 'Picture view',
  climKick: 'Best time to travel', climH2: 'When is the best time to sail in Turkey?',
  climIntro: '**May, June and September** are ideal for most guests: warm water, pleasant temperatures and quiet bays. July and August are hot, and around Bodrum a strong meltemi often blows in the afternoon. The Gulf of Fethiye stays more sheltered. Our tip is **October**: the sea is still around 73 °F (23 °C), and there is plenty of room in the bays.',
  climHead: ['Month', 'Air (day)', 'Water', 'What it feels like'],
  climate: [
    ['April', 'Spring, everything in bloom, bays almost empty. Water still fresh.'],
    ['May', 'Pleasantly warm, quiet harbours, ideal for walks ashore.'],
    ['June', 'Summer begins, the water is already nicely warm, long evenings.'],
    ['July', 'High summer and holiday season. Often a strong wind near Bodrum in the afternoon.'],
    ['August', 'Warmest water of the year, busy bays, meltemi in the west.'],
    ['September', 'For many the best month: warm sea, calmer, soft light.'],
    ['October', 'Our tip: still swimming weather, a warm sea and quiet bays.'],
  ],
  climNote: 'Rounded averages for the region from Bodrum to Fethiye. Actual weather may differ.',
  reqKick: 'Non-binding enquiry', reqH2: 'Your sailing holiday in Turkey: a quote within 24 hours',
  reqIntro: 'Tell us when and with whom you would like to sail. We will send you suitable yachts with a final price, including a skipper if you wish.',
  step: ['1 · Departure port', '2 · Yacht & crew', '3 · Dates & guests', '4 · Your details'],
  opts: {
    base: ['Bodrum', 'Marmaris', 'Göcek / Fethiye', 'One-way', 'Advise me'],
    type: ['Catamaran', 'Sailing yacht', 'Motor yacht', 'Open'],
    crew: ['With skipper', 'Skipper + hostess', 'Without skipper (licence required)'],
    dur: ['7 nights', '10 nights', '14 nights', 'Flexible'],
  },
  owHintB: 'One-way Bodrum ↔ Göcek:', owHint: ' available only to a limited extent and always with a surcharge (one-way fee). We will give you the exact amount in your quote.',
  fArr: 'Arrival from', fDur: 'Duration', fAd: 'Adults', fCh: 'Children', fName: 'First and last name', fMail: 'E-mail', fTel: 'Phone',
  fMsg: 'Wishes (optional)', fMsgPh: 'e.g. air conditioning, children on board, birthday, favourite bay …',
  sumH: 'Your enquiry', sumKeys: ['Port', 'Yacht', 'Crew', 'Arrival', 'Duration', 'Guests'], sumOw: 'One-way (with surcharge)', sumOpen: 'still open',
  sumAd: 'adults', sumCh: 'children',
  sumList: ['Free and non-binding', 'Personal advice from our team', 'Final price including all extra costs'],
  agbA: 'I accept the', agbLink: 'privacy policy', agbPath: '/en/data-privacy',
  submit: 'Request a quote', sending: 'Sending …', note24: 'Reply within 24 hours.',
  errFields: 'Please check the marked fields.', errAgb: 'Please confirm the privacy policy.', errSend: 'Sending did not work, sorry. Please try again or write to us on WhatsApp.',
  doneH: (n: string) => `Thank you, ${n}! Your enquiry has reached us.`,
  doneP: (b: string) => `We will get back to you within 24 hours with suitable yachts and final prices for ${b}. A confirmation is on its way to your e-mail address.`,
  doneNew: 'Another enquiry', waBtn: 'WhatsApp',
  doneWhat: ['Bodrum', 'Marmaris', 'Göcek / Fethiye', 'the one-way cruise', 'your sailing holiday in Turkey'],
  waText: 'Hello, I am interested in a sailing holiday in Turkey.',
  travKick: 'Getting there', travH2: 'Getting to your sailing holiday in Turkey',
  travIntro: 'In season there are direct flights from Germany, Austria and Switzerland to Bodrum and Dalaman. We are happy to organise the transfer to your yacht.',
  changeRoute: 'Change route',
  air: {
    bodrum: { bjv: 'Fits your route', note: 'For the route **from Bodrum** it is best to fly to **Bodrum-Milas**.' },
    marmaris: { dlm: 'Fits your route', note: 'For the route **from Marmaris** it is best to fly to **Dalaman**.' },
    gocek: { dlm: 'Fits your route', note: 'For the route **from Göcek** it is best to fly to **Dalaman**, only about 20 minutes from the marina.' },
    oneway: { bjv: 'Arrival', dlm: 'Departure flight', note: 'On the **one-way cruise** you land at **Bodrum-Milas** and fly home from **Dalaman**.' },
  } as Record<RouteKey, { bjv?: string; dlm?: string; note: string }>,
  trav: [
    ['dlm', 'Dalaman Airport (DLM)', 'For Göcek, Fethiye and Marmaris. It is only about 20 minutes to Göcek, about 45 minutes to Fethiye and about 1.5 hours to Marmaris.', 'We are happy to book a private transfer for you.'],
    ['bjv', 'Bodrum-Milas Airport (BJV)', 'For cruises from Bodrum. It is about 40 to 50 minutes to the marinas on the Bodrum Peninsula.', 'Also the start or finish airport of a one-way cruise.'],
  ],
  local: ['On site', 'You pay in Turkish lira, and credit cards are widely accepted in marinas and restaurants. Turkey is on UTC+3 all year round.', 'Sockets as in Central Europe (type C/F).'],
  faqH: 'Frequently asked questions about sailing in Turkey',
  faq: [
    ['Do I need a sailing licence for a sailing holiday in Turkey?', 'No, if you travel with a skipper. The skipper is responsible for the yacht while you enjoy bays, swimming and trips ashore. If you want to skipper yourself, you need a valid sea-going boating licence and a radio certificate. We are happy to check whether your licence is recognised.'],
    ['Which sailing area in Turkey is best for beginners and families?', 'Göcek and Fethiye. The 12 Islands in the Gulf of Fethiye are sheltered, the daily legs are short and almost every bay has a restaurant jetty. Dalaman airport is only about 20 minutes by car from Göcek.'],
    ['When is the best time to sail in Turkey?', 'The season runs from April to October. May, June and September are ideal: warm water, pleasant temperatures and quieter bays. July and August are the hottest, when a strong meltemi often blows near Bodrum in the afternoon, while the Gulf of Fethiye is much more sheltered. October is well worth it too, with the sea still around 73 °F (23 °C).'],
    ['Bodrum, Marmaris or Göcek: which departure port suits me?', 'Bodrum combines trendy marinas with the unspoilt Gulf of Gökova and the ancient city of Knidos, ideal for anyone who loves sailing. Marmaris is the starting point for the Bozburun Peninsula with its fishing villages and secluded bays. Göcek and Fethiye offer the most sheltered sailing area with the 12 Islands, Butterfly Valley and the Dalyan river.'],
    ['Can I sail from Turkey to the Greek islands?', 'No. Our cruises in Turkey stay in Turkish waters. You can see islands such as Kos, Symi or Rhodes on the horizon, but as a rule we do not offer side trips there. The Turkish coast has enough bays for several weeks.'],
    ['Are one-way cruises between Bodrum and Göcek possible?', 'Only to a limited extent. One-way cruises are possible with a few selected yachts and always carry a surcharge (one-way fee). We check availability and the surcharge for your dates and give you the exact amount in your quote.'],
    ['Catamaran or sailing yacht: which suits better?', 'The catamaran offers plenty of space, hardly any heel and large lounging areas, and is ideal for families and groups of friends. The sailing yacht is cheaper and gives you real sailing feel, perfect for couples and smaller crews. With a skipper both are possible without a sailing licence.'],
    ['How much does a sailing holiday in Turkey cost?', 'That depends on the yacht, its size, the date and the skipper. Turkey is often cheaper than other Mediterranean destinations, and marinas and restaurants are less expensive than in Croatia or Greece. Within 24 hours you receive a concrete quote with a final price from us.'],
    ['Which changeover day applies in Turkey?', 'Usually Saturday, and Friday or Sunday on some yachts. Check-in is generally in the afternoon, check-out in the morning. We adapt the date and your travel to your flights.'],
    ['Do I need a visa for Turkey?', 'For tourist stays, nationals of Germany, Austria and Switzerland generally do not need a visa. Please check the current entry requirements before you travel, for example with your foreign ministry, and the validity of your ID document.'],
  ],
  ctaKick: 'Personal advice', ctaH2: 'Not sure which sailing area suits you?',
  ctaText: 'We know all three departure ports from first-hand experience and will tell you honestly which route suits your crew. Call us or write to us.',
  ctaBtn: 'Request a quote →', ctaWa: 'WhatsApp +43 660 2652481', ctaPhone: 'Phone +43 1 997 15 82 · Mon–Fri 10 am–7 pm CET',
  credits: 'Photos: Yacht-Holiday. Schematic map, not for navigation.',
  dateLoc: 'en-GB', navKm: 'nm',
  tdSchemaName: 'Sailing holiday Turkey – Bodrum, Marmaris, Göcek & Fethiye',
  tdSchemaDesc: 'Sailing on the Turkish Aegean and Lycian coast: route suggestions from Bodrum, Marmaris and Göcek/Fethiye with skipper.',
  tdTourist: ['Sailing holiday', 'Family holiday', 'Group travel'],
  attractions: ['Gulf of Gökova', 'Knidos', 'Bozburun Peninsula', 'Selimiye', '12 Islands of Göcek', 'Butterfly Valley', 'Dalyan and Kaunos', 'Kekova'],
  breadAll: 'Destinations',
}

const TXT: Record<Lang, typeof DE> = { de: DE, en: EN }

// Anker in der Karte: Klick zeigt die Route ab diesem Hafen (der Einwegtoern ist nur ueber den Tab waehlbar)
const BASE_NAMES: Record<string, string> = { bodrum: 'Bodrum', marmaris: 'Marmaris', gocek: 'Göcek' }

// Revierkarte: nur Beschriftungen, die im Deutschen stehen, fuer EN ersetzen (Ortsnamen sind tuerkisch)
function svgFor(lang: Lang, title: string, open: string): string {
  // Kein <title> im SVG: Crawler ohne JS (WhatsApp & Co.) sollen genau einen Seitentitel im HTML finden
  const base = mapSvg.replace(/<title id="mapT">[^<]*<\/title>/, '').replace('aria-labelledby="mapT"', `aria-label="${title}"`)
    .replace(/class="base" data-b="(\w+)"/g, (m, id: string) => `${m} role="button" tabindex="0" aria-label="${BASE_NAMES[id]}: ${open}"`)
  if (lang === 'de') return base
  return base
    .replace('>Ägäis<', '>Aegean Sea<').replace('>Golf von Gökova<', '>Gulf of Gökova<').replace('>Hisarönü-Golf<', '>Hisarönü Gulf<')
    .replace('>Golf von Fethiye<', '>Gulf of Fethiye<').replace('>Rhodos (GR)<', '>Rhodes (GR)<')
    .replace('>Flughafen Bodrum-Milas<', '>Bodrum-Milas Airport<').replace('>Flughafen Dalaman<', '>Dalaman Airport<')
    .replace('>O</text>', '>E</text>')
}

const rich = (s: string): ReactNode[] => s.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))

const MAPW = 1193

// ───────────────────────────── Seite ─────────────────────────────
export default function TuerkeiPage() {
  const lang = useLang() as Lang
  const t = TXT[lang]
  const en = lang === 'en'
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${withSlash(en ? '/destinations/turkey' : '/destinationen/tuerkei')}`
  const destUrl = `${base}${withSlash(en ? '/destinations' : '/destinationen')}`
  const svg = useMemo(() => svgFor(lang, t.mapTitle, t.mapOpen), [lang, t.mapTitle, t.mapOpen])
  // Gleiches Objekt bei jedem Rendern: sonst setzt React das innerHTML neu und die Karte verliert Zoom und Auswahl
  const mapHtml = useMemo(() => ({ __html: svg }), [svg])

  const [cur, setCur] = useState<RouteKey>('gocek')
  const [lb, setLb] = useState<number | null>(null)
  const mapBox = useRef<HTMLDivElement>(null)
  const orderRef = useRef<string[]>([])

  // Anfrage
  const [req, setReq] = useState({ base: 2, type: 0, crew: 0, dur: 0 })
  const [f, setF] = useState({ date: '', ad: '4', ch: '0', name: '', mail: '', tel: '', msg: '' })
  const [agb, setAgb] = useState(false)
  const [bad, setBad] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<null | { name: string; baseIdx: number }>(null)

  // Saisonfenster der Anfrage: laufende bzw. naechste Saison (April bis Oktober)
  const { dMin, dMax } = useMemo(() => {
    const now = new Date()
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const year = now.getMonth() <= 9 ? now.getFullYear() : now.getFullYear() + 1
    const start = `${year}-04-01`, today = iso(now)
    return { dMin: today > start ? today : start, dMax: `${year}-10-31` }
  }, [])

  // ── Revierkarte: Hervorhebung, Beschriftungen ohne Ueberlappung ──
  const fitLabels = () => {
    const svgEl = mapBox.current?.querySelector('svg')
    if (!svgEl) return
    const b = svgEl.getBoundingClientRect()
    svgEl.style.setProperty('--k', (MAPW / Math.max(1, svgEl.clientWidth) * (svgEl.clientWidth < 600 ? 0.72 : 1)).toFixed(4))
    svgEl.querySelector('pattern')?.setAttribute('patternTransform', `scale(${(MAPW / Math.max(1, svgEl.clientWidth)).toFixed(4)})`) // Wellen gleich gross wie auf den anderen Karten
    const placed: DOMRect[] = []
    const out = (r: DOMRect) => r.left < b.left + 2 || r.right > b.right - 2 || r.top < b.top + 2 || r.bottom > b.bottom - 2
    const hit = (r: DOMRect) => placed.some(q => r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom + 1 && r.bottom > q.top - 1)
    orderRef.current.forEach(id => { const c = svgEl.querySelector(`.st[data-s="${id}"] circle`); if (c) placed.push(svgRect(c)) })
    // Anker ueber die unsichtbare Klickflaeche (r 24) messen: das Symbol selbst ist beim Darueberfahren vergroessert
    svgEl.querySelectorAll('.base .z > circle').forEach(c => { const r = svgRect(c), i = r.width * 0.17; placed.push(new DOMRect(r.x + i, r.y + i, r.width - 2 * i, r.height - 2 * i)) })
    const POS: ([number, number, string] | null)[] = [null, [11, 5, 'start'], [-11, 5, 'end'], [0, -11, 'middle'], [0, 19, 'middle'], [9, -8, 'start'], [-9, -8, 'end']]
    const PB: typeof POS = [null, [19, 5, 'start'], [-19, 5, 'end'], [0, -20, 'middle'], [0, 32, 'middle'], [16, -14, 'start'], [-16, -14, 'end'], [16, 25, 'start'], [-16, 25, 'end'], [22, -24, 'start'], [0, -32, 'middle']] // um den Anker herum
    const PA: typeof POS = [null, [10, -15, 'end'], [10, -24, 'end'], [10, -30, 'end'], [14, 4, 'start'], [0, 24, 'middle']] // Flughafen-Name
    const place = (el: SVGElement) => {
      el.style.visibility = ''
      if (el.tagName === 'text') {
        if (!el.dataset.o) el.dataset.o = [el.getAttribute('x'), el.getAttribute('y'), el.getAttribute('text-anchor')].join('|')
        const o = el.dataset.o.split('|')
        for (const pos of el.closest('.bs') ? PB : el.closest('.air') ? PA : POS) {
          const [x, y, a] = pos || o
          el.setAttribute('x', String(x)); el.setAttribute('y', String(y)); el.setAttribute('text-anchor', String(a))
          const r = svgRect(el)
          if (!out(r) && !hit(r)) { placed.push(r); return }
        }
        el.setAttribute('x', o[0]); el.setAttribute('y', o[1]); el.setAttribute('text-anchor', o[2]); el.style.visibility = 'hidden'
        return
      }
      if (b.width < 600 && /^(Golf|Gulf|Hisarönü)/.test(el.textContent || '')) { el.style.visibility = 'hidden'; return }
      const r = svgRect(el)
      if (out(r) || hit(r)) el.style.visibility = 'hidden'; else placed.push(r)
    }
    // Erst das Flugzeug, dann der Name des Ausgangshafens der Route, dann weicht der Flughafen-Name aus
    const planes = [...svgEl.querySelectorAll('.air path')].map(svgRect)
    placed.push(...planes)
    const start = orderRef.current.slice(0, 1).map(id => svgEl.querySelector<SVGElement>(`.st.bs[data-s="${id}"] text`))[0]
    if (start) place(start)
    planes.forEach(q => placed.splice(placed.indexOf(q), 1)) // der eigene Name darf das Flugzeug beruehren
    svgEl.querySelectorAll<SVGElement>('.air text').forEach(place)
    placed.push(...planes)
    orderRef.current.forEach(id => { const tx = svgEl.querySelector<SVGElement>(`.st[data-s="${id}"] text`); if (tx && tx !== start) place(tx) })
    svgEl.querySelectorAll<SVGElement>('.lbl > g:not(.air)').forEach(place)
  }

  useEffect(() => {
    const svgEl = mapBox.current?.querySelector('svg')
    if (!svgEl) return
    svgEl.querySelectorAll('.rp').forEach(p => {
      p.classList.toggle('on', (p as SVGElement).dataset.r === cur)
      p.classList.toggle('ow', !!t.routes[cur].ow)
    })
    const all = svgEl.querySelectorAll('.rp')
    svgEl.querySelectorAll('.rp.on').forEach(p => all[all.length - 1].after(p)) // gewaehlte Route oben, unter den Symbolen
    const ids = new Set(t.routes[cur].days.map(d => d[5]).filter((x): x is string => !!x))
    const order = [...ids]
    if (cur === 'bodrum') ids.add('orak')
    if (cur === 'gocek') ['gemiler', 'kalkan', 'kas', 'kekova'].forEach(i => ids.add(i))
    if (cur === 'oneway') ids.add('bozukkale')
    orderRef.current = [...new Set([...order, ...ids, 'bodrum', 'marmaris', 'gocek'])]
    svgEl.querySelectorAll<SVGElement>('.st').forEach(s => s.classList.toggle('on', ids.has(s.dataset.s || '')))
    svgEl.querySelectorAll<SVGElement>('.base').forEach(b => b.classList.toggle('on', ids.has(b.dataset.b || '')))
    ;['bodrum', 'marmaris', 'gocek'].forEach(b => svgEl.querySelector(`.st[data-s="${b}"]`)?.classList.add('bs'))
    svgEl.querySelector('#ext')?.classList.toggle('on', cur === 'gocek')
    fitLabels()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, lang])

  useEffect(() => {
    const el = mapBox.current?.querySelector('svg')
    if (!el) return
    const ro = new ResizeObserver(() => fitLabels())
    ro.observe(el)
    return () => ro.disconnect()
  }, [lang])

  const hover = (e: MouseEvt) => {
    const svgEl = mapBox.current?.querySelector('svg')
    if (!svgEl) return
    const li = (e.target as HTMLElement).closest('li[data-s]') as HTMLElement | null
    svgEl.querySelectorAll('.st.hl').forEach(s => s.classList.remove('hl'))
    if (li?.dataset.s) svgEl.querySelector(`.st[data-s="${li.dataset.s}"]`)?.classList.add('hl')
  }

  const showRoute = (k: RouteKey, scroll = false) => {
    setCur(k)
    if (scroll) document.getElementById('routen')?.scrollIntoView()
  }
  const openBase = (g: Element | null) => {
    const k = (g as SVGElement | null)?.dataset.b as RouteKey | undefined
    if (k && k !== cur) showRoute(k)
  }
  const onMapClick = (e: MouseEvt) => {
    let best: Element | null = null, bd = 26
    mapBox.current?.querySelectorAll('.base').forEach(g => {
      const r = (g.querySelector('.anc') as Element).getBoundingClientRect()
      const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
      if (d < bd) { bd = d; best = g }
    })
    openBase(best || (e.target as Element).closest('.base'))
  }
  const onMapKey = (e: KeyEvt) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const g = (e.target as Element).closest('.base')
    if (g) { e.preventDefault(); openBase(g) }
  }
  const onTabKey = (e: KeyEvt) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = ORDER.indexOf(cur)
    const n = ORDER[(i + (e.key === 'ArrowRight' ? 1 : ORDER.length - 1)) % ORDER.length]
    setCur(n)
    requestAnimationFrame(() => document.getElementById(`tk-t-${n}`)?.focus())
  }
  const askRoute = (k: RouteKey) => setReq(q => ({ ...q, base: BASE_IDX[k] }))

  // Lightbox: Tastatur + Body-Scroll
  useEffect(() => {
    if (lb === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLb(null)
      if (e.key === 'ArrowRight') setLb(i => (i! + 1) % GALLERY.length)
      if (e.key === 'ArrowLeft') setLb(i => (i! - 1 + GALLERY.length) % GALLERY.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [lb])

  // Anreise: passender Flughafen zur Route
  const air = t.air[cur]

  const fmtDate = (d: string) => (d ? new Date(`${d}T12:00`).toLocaleDateString(t.dateLoc, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }) : t.sumOpen)
  const ad = +f.ad || 0, ch = +f.ch || 0
  const sumRows: [string, string][] = [
    [t.sumKeys[0], req.base === 3 ? t.sumOw : t.opts.base[req.base]],
    [t.sumKeys[1], t.opts.type[req.type]],
    [t.sumKeys[2], t.opts.crew[req.crew]],
    [t.sumKeys[3], fmtDate(f.date)],
    [t.sumKeys[4], t.opts.dur[req.dur]],
    [t.sumKeys[5], `${ad} ${t.sumAd}${ch ? `, ${ch} ${t.sumCh}` : ''}`],
  ]

  const submit = async () => {
    const badNow: string[] = []
    if (f.name.trim().length < 3) badNow.push('name')
    if (!/^\S+@\S+\.\S+$/.test(f.mail.trim())) badNow.push('mail')
    if (!f.date || f.date < dMin || f.date > dMax) badNow.push('date')
    if (!(+f.ad >= 1)) badNow.push('ad')
    setBad(badNow)
    if (badNow.length) { setErr(t.errFields); document.getElementById(`tk-f-${badNow[0]}`)?.focus(); return }
    if (!agb) { setErr(t.errAgb); return }
    setErr('')
    setSending(true)
    // Das Formular geht ans deutschsprachige Team: Werte immer deutsch, plus Sprache der Seite
    const ok = await sendForm('tuerkei-anfrage', {
      ausgangshafen: DE.opts.base[req.base],
      yachtTyp: DE.opts.type[req.type],
      crew: DE.opts.crew[req.crew],
      anreise: f.date,
      reisedauer: DE.opts.dur[req.dur],
      erwachsene: f.ad,
      kinder: f.ch || '0',
      name: f.name.trim(),
      email: f.mail.trim(),
      telefon: f.tel.trim(),
      nachricht: f.msg.trim(),
      sprache: lang,
    })
    setSending(false)
    if (ok) { setDone({ name: f.name.trim().split(' ')[0], baseIdx: req.base }); document.getElementById('anfrage')?.scrollIntoView() }
    else setErr(t.errSend)
  }

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: t.tdSchemaName,
      description: t.tdSchemaDesc,
      url: pageUrl,
      image: `${base}${IMG}/bucht-steg.jpg`,
      touristType: t.tdTourist,
      includesAttraction: t.attractions.map(name => ({ '@type': 'TouristAttraction', name })),
      provider: { '@type': 'TravelAgency', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/`, telephone: '+43 1 997 15 82', email: en ? 'office@yacht-holiday.net' : 'info@yacht-urlaub.net' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.breadAll, item: destUrl },
        { '@type': 'ListItem', position: 2, name: t.crumbHere, item: pageUrl },
      ],
    },
  ]

  const waHref = `${WA}?text=${encodeURIComponent(t.waText)}`
  const deg = (c: number) => (en ? `${Math.round(c * 1.8 + 32)} °F (${c} °C)` : `${c} °C`)
  const chipRow = (key: 'base' | 'type' | 'crew', list: string[], style?: CSSProperties) => (
    <div className="tk-chips" style={style}>
      {list.map((o, i) => (
        <button key={o} type="button" className="tk-chip" aria-pressed={req[key] === i} onClick={() => setReq(q => ({ ...q, [key]: i }))}>{o}</button>
      ))}
    </div>
  )

  return (
    <main className="tk" style={{ paddingTop: '72px' }}>
      <SEO title={t.seoTitle} description={t.seoDesc} image={`${IMG}/bucht-steg.jpg`} schema={schema} />

      {/* Hero */}
      <section className="tk-hero" id="top">
        <img className="tk-scene" src={`${IMG}/bucht-steg.jpg`} alt={t.heroAlt} fetchPriority="high" width={1600} height={888} />
        <div className="container tk-hero-in">
          <p className="tk-crumbs"><Link to={t.destPath}>{t.crumbDest}</Link> › {t.crumbHere}</p>
          <div className="tk-badges"><span className="tk-badge">{t.badge}</span></div>
          <p className="tk-eyebrow">{t.eyebrow}</p>
          <h1>{t.h1}</h1>
          <p className="tk-lead">{t.lead}</p>
          <div className="tk-ctas">
            <a className="btn btn-gold" href="#anfrage">{t.ctaOffer}</a>
            <a className="btn tk-ghost" href="#routen">{t.ctaRoutes}</a>
          </div>
        </div>
      </section>

      {/* Warum Tuerkei + Reisedaten */}
      <section className="tk-band">
        <div className="container tk-two">
          <div>
            <p className="tk-kick">{t.whyKick}</p>
            <h2>{t.whyH2}</h2>
            <p className="tk-intro">{t.whyIntro}</p>
            <div className="tk-why">
              {t.why.map(([h, p], i) => (
                <div key={h}><svg viewBox="0 0 24 24" aria-hidden="true">{WHY_ICONS[i]}</svg><span><b>{h}</b><p>{p}</p></span></div>
              ))}
            </div>
            <p className="tk-answer">{rich(t.answer)}</p>
          </div>
          <aside className="tk-side" aria-label={t.sideH}>
            <h3>{t.sideH}</h3>
            <table><tbody>{t.side.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
            <a className="btn btn-gold" href="#anfrage">{t.sideBtn}</a>
          </aside>
        </div>
      </section>

      {/* Ausgangshaefen */}
      <section className="tk-band gray" id="basen">
        <div className="container">
          <p className="tk-kick">{t.basesKick}</p>
          <h2>{t.basesH2}</h2>
          <p className="tk-intro">{t.basesIntro}</p>
          <div className="tk-bases">
            {t.bases.map(b => (
              <article className="tk-bc" key={b.id}>
                <div className="tk-ph"><img src={`${IMG}/${b.img}.jpg`} alt={b.alt} loading="lazy" width={720} height={402} /><b>{b.name}</b></div>
                <div className="bd">
                  <p className="tag">{b.tag}</p><p style={{ fontSize: '.95rem' }}>{b.text}</p>
                  <ul><li><b>{t.baseLabels[0]}</b>{b.air}</li><li><b>{t.baseLabels[1]}</b>{b.best}</li><li><b>{t.baseLabels[2]}</b>{b.hi}</li></ul>
                  <button className="btn btn-navy" type="button" onClick={() => showRoute(b.id, true)}>{t.baseBtn}</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Routen */}
      <section className="tk-band" id="routen">
        <div className="container">
          <p className="tk-kick">{t.routesKick}</p>
          <h2>{t.routesH2}</h2>
          <p className="tk-intro">{t.routesIntro}</p>
          <div className="tk-tabs" role="tablist" aria-label={t.tabsLabel} onKeyDown={onTabKey}>
            {ORDER.map(k => (
              <button key={k} className="tk-tab" role="tab" type="button" id={`tk-t-${k}`} aria-selected={cur === k} aria-controls={`tk-route-${k}`} tabIndex={cur === k ? 0 : -1} onClick={() => showRoute(k)}>
                {t.routes[k].tab}<small>{t.routes[k].sub}</small>
              </button>
            ))}
          </div>
          <figure className="tk-mapbox">
            <div ref={mapBox} onClick={onMapClick} onKeyDown={onMapKey} dangerouslySetInnerHTML={mapHtml} />
            <div className="tk-legend2">
              <span><svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="21" fill="#e3b83a" /><g fill="none" stroke="#2b2b2b" strokeWidth="3.6" strokeLinecap="round" transform="scale(.58)"><circle cx="0" cy="-17" r="6" /><path d="M0 -11V20M-11 -3H11M-19 5Q-17 21 0 21Q17 21 19 5" /></g></svg>{t.legend[0]}</span>
              <span><i className="dot" />{t.legend[1]}</span>
              <span><i className="ln" style={{ background: '#e3b83a' }} />{t.legend[2]}</span>
              <span><i className="ln" style={{ background: '#ef7b72' }} />{t.legend[3]}</span>
              <span><i className="ln dash" />{t.legend[4]}</span>
            </div>
            <figcaption>{t.mapCap}</figcaption>
          </figure>
          {/* Alle Routen stehen immer im HTML (Snapshot, Suche ohne JavaScript); die nicht gewaehlten nur per hidden ausgeblendet */}
          <div id="tk-route" aria-live="polite">
            {ORDER.map(k => {
              const r = t.routes[k]
              return (
                <div key={k} id={`tk-route-${k}`} role="tabpanel" aria-labelledby={`tk-t-${k}`} hidden={cur !== k}>
                  <div className="tk-rhead">
                    <div>
                      <p className="tk-kick">{r.tab} · {t.nights7} · {r.sm}</p>
                      <h3>{r.title}</h3><p>{r.intro}</p>
                      <div className="tk-facts">
                        <span>{t.changeDay}</span><span>{r.sm}</span>
                        {r.ow ? <><span className="warn">{t.owFee}</span><span className="warn">{t.owLimited}</span></> : <span>{t.loop}</span>}
                      </div>
                    </div>
                    <img src={`${IMG}/${r.img}.jpg`} alt={r.alt} loading="lazy" width={1200} height={670} />
                  </div>
                  <ol className="tk-days" onMouseOver={hover}>
                    {r.days.map((d, i) => (
                      <li key={i} className={d[4] ? 'hi' : ''} data-s={d[5] || ''}>
                        <p className="d">{d[0]}<span>{d[1]}</span></p><h3>{d[2]}</h3><p>{d[3]}</p>
                      </li>
                    ))}
                  </ol>
                  <div className="tk-ext">
                    <div><p className="tk-kick gold" style={{ margin: 0 }}>{r.tip[0]}</p><h3>{r.tip[1]}</h3><p>{r.tip[2]}</p></div>
                    <a className="btn tk-ghost" href="#anfrage" onClick={() => askRoute(k)}>{t.askRoute}</a>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Erlebnisse */}
      <section className="tk-band gray" id="erlebnisse">
        <div className="container">
          <p className="tk-kick">{t.expKick}</p>
          <h2>{t.expH2}</h2>
          <p className="tk-intro">{t.expIntro}</p>
          <div className="tk-tiles">
            {t.tiles.map(([img, alt, h, p]) => (
              <div className="tk-tile" key={h}><img src={`${IMG}/${img}.jpg`} alt={alt} loading="lazy" /><div><h3>{h}</h3><p>{p}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Galerie */}
      <section className="tk-band" id="galerie">
        <div className="container">
          <p className="tk-kick">{t.galKick}</p>
          <h2>{t.galH2}</h2>
          <p className="tk-intro">{t.galIntro}</p>
          <div className="tk-gal">
            {GALLERY.map(([img, wide], i) => (
              <button type="button" key={img} className={wide ? 'w' : ''} aria-label={`${t.galOpen}: ${t.gal[i]}`} onClick={() => setLb(i)}>
                <img src={`${IMG}/${img}-s.jpg`} alt={t.gal[i]} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reisezeit */}
      <section className="tk-band gray" id="reisezeit">
        <div className="container">
          <p className="tk-kick">{t.climKick}</p>
          <h2>{t.climH2}</h2>
          <p className="tk-intro">{rich(t.climIntro)}</p>
          <div className="tk-climwrap">
            <table className="tk-clim">
              <thead><tr>{t.climHead.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {t.climate.map(([m, txt], i) => (
                  <tr key={m} className={CLIMATE[i][2] ? 'top' : ''}>
                    <td><b>{m}</b></td>
                    <td><span className="bar" style={{ width: (CLIMATE[i][0] - 15) * 4 }} />{deg(CLIMATE[i][0])}</td>
                    <td><span className="bar" style={{ width: (CLIMATE[i][1] - 14) * 5 }} />{deg(CLIMATE[i][1])}</td>
                    <td>{txt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tk-note2">{t.climNote}</p>
        </div>
      </section>

      {/* Anfrage */}
      <section className="tk-band" id="anfrage">
        <div className="container">
          <p className="tk-kick">{t.reqKick}</p>
          <h2>{t.reqH2}</h2>
          <p className="tk-intro">{t.reqIntro}</p>
          {done ? (
            <div className="tk-done" role="status">
              <h3>{t.doneH(done.name)}</h3>
              <p>{t.doneP(t.doneWhat[done.baseIdx])}</p>
              <div className="tk-row">
                <a className="btn tk-wa" href={waHref} target="_blank" rel="noopener noreferrer">{t.waBtn}</a>
                <button className="btn btn-navy" type="button" onClick={() => { setDone(null); setAgb(false) }}>{t.doneNew}</button>
              </div>
            </div>
          ) : (
            <div className="tk-req">
              <form data-form-name="tuerkei-anfrage" noValidate onSubmit={e => { e.preventDefault(); submit() }}>
                <div className="tk-card"><h3>{t.step[0]}</h3>{chipRow('base', t.opts.base)}
                  {req.base === 3 && <p className="tk-owhint"><b>{t.owHintB}</b>{t.owHint}</p>}</div>
                <div className="tk-card"><h3>{t.step[1]}</h3>{chipRow('type', t.opts.type, { marginBottom: 12 })}{chipRow('crew', t.opts.crew)}</div>
                <div className="tk-card"><h3>{t.step[2]}</h3>
                  <div className="tk-formgrid">
                    <label className="tk-f">{t.fArr}<input id="tk-f-date" className="tk-inp" type="date" min={dMin} max={dMax} required aria-invalid={bad.includes('date') || undefined} value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></label>
                    <label className="tk-f">{t.fDur}<select className="tk-inp" value={req.dur} onChange={e => setReq({ ...req, dur: +e.target.value })}>{t.opts.dur.map((o, i) => <option key={o} value={i}>{o}</option>)}</select></label>
                    <label className="tk-f">{t.fAd}<input id="tk-f-ad" className="tk-inp" type="number" min={1} max={12} required aria-invalid={bad.includes('ad') || undefined} value={f.ad} onChange={e => setF({ ...f, ad: e.target.value })} /></label>
                    <label className="tk-f">{t.fCh}<input className="tk-inp" type="number" min={0} max={10} value={f.ch} onChange={e => setF({ ...f, ch: e.target.value })} /></label>
                  </div></div>
                <div className="tk-card"><h3>{t.step[3]}</h3>
                  <div className="tk-formgrid">
                    <label className="tk-f">{t.fName}<input id="tk-f-name" className="tk-inp" autoComplete="name" required aria-invalid={bad.includes('name') || undefined} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
                    <label className="tk-f">{t.fMail}<input id="tk-f-mail" className="tk-inp" type="email" autoComplete="email" required aria-invalid={bad.includes('mail') || undefined} value={f.mail} onChange={e => setF({ ...f, mail: e.target.value })} /></label>
                    <label className="tk-f">{t.fTel}<input className="tk-inp" type="tel" autoComplete="tel" value={f.tel} onChange={e => setF({ ...f, tel: e.target.value })} /></label>
                  </div>
                  <label className="tk-f" style={{ marginTop: 14 }}>{t.fMsg}<textarea className="tk-inp" rows={3} placeholder={t.fMsgPh} value={f.msg} onChange={e => setF({ ...f, msg: e.target.value })} /></label>
                  <RecaptchaHinweis />
                </div>
              </form>
              <aside className="tk-side2" aria-live="polite">
                <h3>{t.sumH}</h3>
                <dl>{sumRows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <ul>{t.sumList.map(x => <li key={x}>{x}</li>)}</ul>
                <label className="chk"><input type="checkbox" checked={agb} onChange={e => setAgb(e.target.checked)} /><span>{t.agbA} <Link to={t.agbPath}>{t.agbLink}</Link>.</span></label>
                {err && <p className="tk-err" role="alert">{err}</p>}
                <button className="btn btn-gold" type="button" disabled={sending} onClick={submit}>{sending ? t.sending : t.submit}</button>
                <p className="note">{t.note24}</p>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Anreise */}
      <section className="tk-band gray" id="anreise">
        <div className="container">
          <p className="tk-kick">{t.travKick}</p>
          <h2>{t.travH2}</h2>
          <p className="tk-intro">{t.travIntro}</p>
          <p className="tk-airnote" aria-live="polite">{rich(air.note)} <a href="#routen">{t.changeRoute}</a></p>
          <div className="tk-trav">
            {t.trav.map(([id, h, p, s]) => {
              const badge = air[id as 'dlm' | 'bjv']
              return (
                <div key={id} className={badge ? 'top' : ''} style={{ order: badge ? (id === 'bjv' ? 0 : 1) : 2 }}>
                  {badge && <span className="tk-badge">{badge}</span>}
                  <h3>{h}</h3><p>{p}</p><small>{s}</small>
                </div>
              )
            })}
            <div style={{ order: 3 }}><h3>{t.local[0]}</h3><p>{t.local[1]}</p><small>{t.local[2]}</small></div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="tk-band" id="faq">
        <div className="container" style={{ maxWidth: 900 }}>
          <p className="tk-kick">FAQ</p>
          <h2 style={{ marginBottom: '1.4rem' }}>{t.faqH}</h2>
          {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      {/* Beratung */}
      <section className="tk-band gray" id="beratung">
        <div className="container">
          <div className="tk-cta">
            <div><p className="tk-kick gold">{t.ctaKick}</p><h2>{t.ctaH2}</h2><p>{t.ctaText}</p></div>
            <div className="act">
              <a className="btn btn-gold" href="#anfrage">{t.ctaBtn}</a>
              <a className="btn tk-wa" href={waHref} target="_blank" rel="noopener noreferrer">{t.ctaWa}</a>
              <small>{t.ctaPhone}</small>
            </div>
          </div>
          <p className="tk-credits">{t.credits}</p>
        </div>
      </section>

      {/* Lightbox */}
      {lb !== null && (
        <div className="tk-lb" role="dialog" aria-modal="true" aria-label={t.lbLabel} onClick={e => { if (e.target === e.currentTarget) setLb(null) }}>
          <button className="btn btn-navy x" type="button" aria-label={t.lbClose} onClick={() => setLb(null)} autoFocus>✕</button>
          <button className="btn btn-navy nv pv" type="button" aria-label={t.lbPrev} onClick={() => setLb((lb - 1 + GALLERY.length) % GALLERY.length)}>‹</button>
          <img src={`${IMG}/${GALLERY[lb][0]}.jpg`} alt={t.gal[lb]} />
          <p>{t.gal[lb]}</p>
          <button className="btn btn-navy nv nx" type="button" aria-label={t.lbNext} onClick={() => setLb((lb + 1) % GALLERY.length)}>›</button>
        </div>
      )}

      <style>{CSS}</style>
    </main>
  )
}

// Stile der Seite (Praefix tk-), aus dem Artefakt uebernommen; Farben/Buttons kommen aus index.css
const CSS = `
.tk{--navy:#071b2f;--navy2:#0f2d47;--navy3:#0d1e2e;--blue:#0275b2;--blue2:#0369a1;--sky:#0ea5e9;--pale:#e0f2fe;--gold:#f59e0b;--gold2:#fbbf24;--g1:#f4f7fa;--g2:#e2e8f0;--ink:#1e293b;--mut:#64748b;--wa:#25d366;color:var(--ink)}
.tk [id]{scroll-margin-top:90px}
.tk a:not(.btn){color:var(--blue)}
.tk h1,.tk h2,.tk h3,.tk p{margin:0}
.tk-hero{position:relative;color:#fff;background:var(--navy);overflow:hidden;min-height:min(78vh,700px);display:flex;align-items:flex-end}
.tk-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.tk-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,.2) 20%,rgba(7,27,47,.55) 55%,rgba(7,27,47,.9))}
.tk-hero-in{position:relative;z-index:2;padding-bottom:56px;padding-top:96px;width:100%}
.tk-crumbs{font-size:12.8px;color:#fff;margin-bottom:14px!important;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.tk .tk-crumbs a{color:inherit;text-decoration:none}
.tk .tk-crumbs a:hover{text-decoration:underline}
.tk-badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.tk-badge{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:3px;background:var(--gold);color:var(--navy)}
.tk-eyebrow{font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.tk-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(34px,5.2vw,58px);line-height:1.05;margin:10px 0 14px;max-width:820px;text-wrap:balance;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.tk-lead{font-size:clamp(17px,1.6vw,20px);max-width:660px;color:rgba(255,255,255,.92);text-shadow:0 2px 14px rgba(0,0,0,.35)}
.tk-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.tk .btn.tk-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
.tk .btn.tk-wa{background:var(--wa);color:var(--navy);box-shadow:none}
.tk-band{padding:clamp(40px,5vw,72px) 0}
.tk-band.gray{background:var(--g1)}
.tk-kick{font-size:13.6px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--blue);margin-bottom:6px!important}
.tk-kick.gold{color:var(--gold2)}
.tk h2{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:10px!important;text-wrap:balance}
.tk-intro{max-width:720px;margin-bottom:28px!important;color:#334155}
.tk-two{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
@media(max-width:960px){.tk-two{grid-template-columns:minmax(0,1fr)}}
.tk-why{display:grid;grid-template-columns:minmax(0,1fr);gap:22px}
@media(min-width:560px){.tk-why{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tk-why>div{display:flex;gap:14px}
.tk-why svg{flex:none;width:44px;height:44px;padding:11px;border-radius:50%;background:var(--navy);stroke:var(--gold);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tk-why b{display:block;color:var(--navy)}
.tk-why p{font-size:15px}
.tk-answer{margin-top:26px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:16px 20px;font-size:15.5px}
.tk-answer b{color:var(--navy)}
.tk-side{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px}
@media(max-width:960px){.tk-side{position:static}}
.tk-side h3{font-size:17.6px;margin-bottom:12px!important;color:#fff}
.tk-side table{width:100%;border-collapse:collapse;font-size:14px}
.tk-side td{padding:8px 0;border-top:1px solid rgba(255,255,255,.12);vertical-align:top}
.tk-side td:first-child{color:rgba(255,255,255,.65);width:42%;padding-right:8px}
.tk-side .btn{width:100%;margin-top:18px}
.tk-bases{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:20px}
.tk-bc{background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden;display:flex;flex-direction:column}
.tk-ph{position:relative;aspect-ratio:16/10;background:linear-gradient(180deg,#0f2d47,#0275b2 70%,#0ea5e9);overflow:hidden}
.tk-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tk-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(7,27,47,.7))}
.tk-ph b{position:absolute;left:16px;bottom:12px;z-index:2;color:#fff;font-size:24px;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.tk-bc .bd{padding:18px 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.tk-bc .tag{font-weight:700;color:var(--blue);font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.tk-bc ul{list-style:none;margin:0;padding:10px 0;border-top:1px solid var(--g2);border-bottom:1px solid var(--g2);display:grid;gap:5px;font-size:14.5px}
.tk-bc li b{color:var(--navy);display:inline-block;min-width:92px}
.tk-bc .btn{margin-top:auto;align-self:flex-start}
.tk-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.tk-tab{font:700 13px/1.2 "DM Sans","DM Sans Fallback",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 18px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px;text-align:left}
.tk-tab small{display:block;font-weight:500;text-transform:none;letter-spacing:0;color:var(--mut);font-size:12.5px;margin-top:2px}
.tk-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.tk-tab[aria-selected=true] small{color:rgba(255,255,255,.7)}
.tk-mapbox{margin:0 0 30px}
.tk-mapbox svg{width:100%;height:auto;aspect-ratio:2/1;display:block;border-radius:4px 4px 0 0;background:#58a8dc}
.tk-mapbox svg .z{transform:scale(var(--k,1))}
@media(max-width:600px){.tk-mapbox svg .compass,.tk-mapbox svg .deco{display:none}}
.tk-mapbox svg .rp{stroke:#fff;stroke-opacity:.6;stroke-width:2.5;stroke-dasharray:2 7;transition:stroke .3s}
.tk-mapbox svg .rp.on{stroke:#e3b83a;stroke-opacity:1;stroke-width:5;stroke-dasharray:none}
.tk-mapbox svg .rp.on.ow{stroke:#ef7b72}
.tk-mapbox svg #ext{opacity:0;transition:opacity .3s}
.tk-mapbox svg #ext.on{opacity:.95}
.tk-mapbox svg .st{opacity:0;transition:opacity .3s}
.tk-mapbox svg .st.on,.tk-mapbox svg .st.bs{opacity:1}
.tk-mapbox svg .st.hl circle{r:8}
.tk-mapbox svg .base{opacity:.55;transition:opacity .3s}
.tk-mapbox svg .base.on{opacity:1}
.tk-mapbox svg .base{cursor:pointer;outline:none}
.tk-mapbox svg .base:hover,.tk-mapbox svg .base:focus-visible{opacity:1}
.tk-mapbox svg .anc{transition:transform .18s}
.tk-mapbox svg .base:hover .anc,.tk-mapbox svg .base:focus-visible .anc{transform:scale(1.25)}
.tk-mapbox svg .base:focus-visible .anc>circle{stroke:#0b5ea8;stroke-width:4}
.tk-mapbox svg .st,.tk-mapbox svg .air{pointer-events:none}
@media(prefers-reduced-motion:reduce){.tk-mapbox svg .anc{transition:none}}
.tk-legend2{display:flex;flex-wrap:wrap;gap:6px 18px;background:#eeebe6;padding:12px 16px;border-radius:0 0 4px 4px;font-style:italic;font-size:14px;color:#555;box-shadow:0 2px 12px rgba(0,0,0,.1)}
.tk-legend2 span{display:inline-flex;align-items:center;gap:7px}
.tk-mapbox .tk-legend2 svg{width:24px;height:24px;aspect-ratio:auto;background:none;border-radius:0}
.tk-legend2 .dot{width:11px;height:11px;border-radius:50%;background:#0b5ea8;display:inline-block}
.tk-legend2 .ln{width:30px;height:4px;border-radius:2px;display:inline-block}
.tk-legend2 .dash{background:repeating-linear-gradient(90deg,#e3b83a 0 8px,transparent 8px 13px)}
.tk-mapbox figcaption{font-size:12.8px;color:var(--mut);margin-top:8px;text-align:center}
.tk-rhead{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:26px;align-items:start;margin-bottom:24px}
@media(max-width:860px){.tk-rhead{grid-template-columns:minmax(0,1fr)}}
.tk-rhead img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:3px;display:block}
.tk-rhead h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:24px;color:var(--navy);line-height:1.2;margin:4px 0 8px!important}
.tk-facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.tk-facts span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:4px 10px;color:var(--navy)}
.tk-facts span.warn{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.tk [hidden]{display:none!important}
.tk-days{list-style:none;margin:0 0 0 14px;padding:0;border-left:3px solid #f5c330;max-width:820px}
.tk-days li{position:relative;padding:0 0 26px 30px}
.tk-days li::before{content:"";position:absolute;left:-10px;top:3px;width:12px;height:12px;border-radius:50%;background:#0b5ea8;border:3px solid #fff;box-shadow:0 0 0 1px #0b5ea8}
.tk-days li:last-child{border-left:0}
.tk-days .d{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.tk-days .d span{color:var(--mut);font-weight:600;letter-spacing:0;text-transform:none;margin-left:8px}
.tk-days h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:16.8px;color:var(--navy);margin:2px 0 4px!important}
.tk-days p{font-size:14.9px;line-height:1.75;color:#444}
.tk-days li.hi h3::after{content:"Highlight";margin-left:8px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:2px}
.tk-ext{margin-top:28px;background:var(--navy);color:#fff;border-radius:3px;padding:24px 28px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}
.tk-ext>div{flex:1 1 360px}
.tk-ext h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:21px;margin:4px 0 6px!important;color:#fff}
.tk-ext p{color:rgba(255,255,255,.88)}
.tk-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}
.tk-tile{position:relative;border-radius:3px;overflow:hidden;min-height:300px;display:flex;align-items:flex-end;color:#fff;background:var(--navy)}
.tk-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.tk-tile:hover img{transform:scale(1.04)}
.tk-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,0) 30%,rgba(7,27,47,.9))}
.tk-tile div{position:relative;z-index:2;padding:20px 22px}
.tk-tile h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;margin-bottom:4px!important;color:#fff}
.tk-tile p{font-size:15px;color:rgba(255,255,255,.92)}
.tk-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));grid-auto-rows:170px;gap:10px}
.tk-gal button{padding:0;border:0;cursor:zoom-in;border-radius:3px;overflow:hidden;background:var(--g2)}
.tk-gal button.w{grid-column:span 2}
@media(max-width:560px){.tk-gal button.w{grid-column:auto}}
.tk-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.tk-gal button:hover img{transform:scale(1.05)}
.tk-lb{position:fixed;inset:0;z-index:1000;background:rgba(7,27,47,.94);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px}
.tk-lb img{max-width:min(1400px,100%);max-height:82vh;object-fit:contain;border-radius:3px}
.tk-lb p{color:rgba(255,255,255,.88);font-size:14px;text-align:center}
.tk-lb .x{position:absolute;top:14px;right:16px}
.tk-lb .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;padding:0}
.tk-lb .pv{left:12px}.tk-lb .nx{right:12px}
.tk-climwrap{overflow-x:auto}
.tk-clim{width:100%;border-collapse:collapse;font-size:14.5px;background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden}
.tk-clim th,.tk-clim td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--g2)}
.tk-clim th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.tk-clim tr.top td:first-child::after{content:"Top";margin-left:8px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:1px}
.tk-clim .bar{display:inline-block;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--sky),var(--blue));vertical-align:middle;margin-right:8px}
.tk-clim td:nth-child(2),.tk-clim td:nth-child(3){white-space:nowrap}
@media(max-width:600px){.tk-clim .bar,.tk-clim th:nth-child(4){display:none}.tk-clim tr{display:grid;grid-template-columns:1.15fr 1fr 1fr}.tk-clim td{border:0;padding:10px 8px 2px 12px}.tk-clim th{padding:10px 8px 10px 12px}.tk-clim td:nth-child(4){grid-column:1/-1;padding:0 12px 10px;color:#475569;border-bottom:1px solid var(--g2)}}
.tk-note2{font-size:13px;color:var(--mut);margin-top:10px!important}
.tk-req{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start}
@media(max-width:960px){.tk-req{grid-template-columns:minmax(0,1fr)}}
.tk-card{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;margin-bottom:18px}
.tk-card h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy);margin-bottom:10px!important}
.tk-chips{display:flex;flex-wrap:wrap;gap:8px}
.tk-chip{font:inherit;font-size:14.5px;padding:10px 14px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px}
.tk-chip[aria-pressed=true]{border-color:var(--navy);background:var(--navy);color:#fff}
.tk-owhint{margin-top:12px!important;background:#fff4dc;border-left:4px solid #e3b83a;border-radius:3px;padding:10px 14px;font-size:14px;color:#5a3f00}
.tk-formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
.tk-f{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600;color:var(--navy)}
.tk-inp{font:inherit;font-size:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:3px;color:var(--ink);background:#fff;width:100%}
.tk-inp[aria-invalid=true]{border-color:#dc2626}
.tk-err{font-size:13.6px;color:#fecaca;font-weight:600;background:rgba(220,38,38,.18);padding:8px 10px;border-radius:3px}
.tk-side2{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px;display:flex;flex-direction:column;gap:14px}
@media(max-width:960px){.tk-side2{position:static}}
.tk-side2 h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:#fff}
.tk-side2 dl{margin:0;display:grid;gap:7px;font-size:14.5px;border-top:1px solid rgba(255,255,255,.18);padding-top:14px}
.tk-side2 dl div{display:flex;justify-content:space-between;gap:12px}
.tk-side2 dt{color:rgba(255,255,255,.65)}
.tk-side2 dd{margin:0;text-align:right;font-weight:600}
.tk-side2 ul{margin:0;padding-left:18px;font-size:13px;color:rgba(255,255,255,.82);display:grid;gap:3px}
.tk-side2 .chk{display:flex;gap:10px;font-size:13px;color:rgba(255,255,255,.92);cursor:pointer;align-items:flex-start}
.tk-side2 .chk input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--gold)}
.tk-side2 .chk a{color:#fff!important}
.tk-side2 .note{font-size:12.8px;color:rgba(255,255,255,.7);text-align:center}
.tk-side2 .btn:disabled{background:#94a3b8;box-shadow:none;cursor:not-allowed}
.tk-done{background:#fff;border:2px solid var(--navy);border-radius:3px;padding:32px;display:flex;flex-direction:column;gap:14px;max-width:820px}
.tk-done h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:26px;color:var(--navy)}
.tk-row{display:flex;gap:12px;flex-wrap:wrap}
.tk-airnote{margin:-6px 0 18px!important;padding:10px 14px;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;font-size:15px}
.tk .tk-airnote a{font-weight:600}
.tk-trav{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}
.tk-trav>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;display:flex;flex-direction:column;gap:8px;transition:border-color .3s,box-shadow .3s}
.tk-trav>div.top{border:2px solid var(--blue);box-shadow:0 6px 20px rgba(2,117,178,.15)}
.tk-trav h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:var(--navy)}
.tk-trav small{font-size:13px;color:var(--mut)}
.tk-trav .tk-badge{align-self:flex-start}
.tk details{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:16px 20px;margin-bottom:10px}
.tk summary{font-weight:700;color:var(--navy);cursor:pointer}
.tk details p{margin-top:10px!important}
.tk-cta{background:var(--navy);color:#fff;border-radius:3px;padding:clamp(26px,4vw,44px);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
.tk-cta h2{color:#fff}
.tk-cta p{color:rgba(255,255,255,.9);max-width:620px}
.tk-cta>div:first-child{flex:1 1 420px}
.tk-cta .act{display:flex;flex-direction:column;gap:10px}
.tk-cta .act small{font-size:13px;color:rgba(255,255,255,.75);text-align:center}
.tk-credits{margin-top:18px!important;font-size:12px;color:var(--mut)}
@media(prefers-reduced-motion:reduce){.tk *{scroll-behavior:auto}}
`
