/**
 * Geometrie der Kroatien-Revierkarte (src/data/kroatien-karte.svg, viewBox 0 0 1160 1000) fuer Zoom und
 * Hervorhebung auf der Seite /destinationen/kroatien. Koordinaten = SVG-Einheiten der Karte.
 * Kartendaten (Kuestenlinie): OpenStreetMap-Mitwirkende (ODbL), Namensnennung steht unter der Karte.
 */
export type HrRouteKey = 'istrien' | 'kornaten' | 'dalmatien' | 'dubrovnik'

/** Haltepunkte und Flughaefen: id -> [x, y] */
export const HR_PTS: Record<string, [number, number]> = {"split":[658,638],"trogir":[618,636.5],"milna":[656.5,690],"hvar":[658,739.5],"korcula":[811,800],"velaluka":[713.5,801],"bisevo":[570,796.5],"komiza":[581.5,776.5],"vis":[605.5,770.5],"maslinica":[606.5,669],"punat":[265.5,182],"pula":[95,223],"cres":[214,199.5],"malilosinj":[233,325],"ilovik":[252,346.5],"ist":[300,402.5],"molat":[308.5,419.5],"silba":[283,374.5],"rab":[295.5,262],"zadar":[393.5,452],"biograd":[441.5,508],"ugljan":[367,444],"velirat":[307.5,444.5],"sali":[384.5,507],"telascica":[388,520.5],"piskera":[423.5,562],"zirje":[492.5,589.5],"skradin":[539,545.5],"sibenik":[538.5,569],"vodice":[515.5,562.5],"murter":[477.5,538.5],"dubrovnik":[1017.5,897.5],"altstadt":[1022,899],"kolocep":[998.5,890],"lopud":[982,886],"sipan":[966,873.5],"ston":[926,847.5],"polace":[867,849],"okuklje":[927,870],"slano":[968.5,858],"gruz":[1012.5,897],"lastovo":[741,864.5],"spu":[628.3,627.2],"zad":[422.1,455.7],"puy":[113.2,218.8],"rjk":[253.7,121.5],"dbv":[1055.4,922]}

/** Je Route: Ausgangshafen, Stopps, Varianten (gestrichelt) und passende Flughaefen */
export const HR_GEO: Record<HrRouteKey, { base: string; stops: string[]; extra: string[]; air: string[] }> = {"istrien":{"base":"punat","stops":["punat","cres","malilosinj","ilovik","silba","rab"],"extra":["pula","istmolat","ist","molat"],"air":["rjk","puy"]},"kornaten":{"base":"zadar","stops":["zadar","ugljan","velirat","telascica","sali","piskera","zirje","vodice","murter"],"extra":["skradin","sibenik","molat","biograd"],"air":["zad"]},"dalmatien":{"base":"split","stops":["split","milna","hvar","korcula","velaluka","bisevo","komiza","maslinica"],"extra":["trogir"],"air":["spu"]},"dubrovnik":{"base":"dubrovnik","stops":["dubrovnik","kolocep","lopud","sipan","ston","korcula","polace","okuklje","slano"],"extra":["lastovo"],"air":["dbv"]}}

/** Ausgangshaefen (Anker-Symbole in der Karte) */
export const HR_BASEIDS = ['punat', 'pula', 'zadar', 'biograd', 'split', 'trogir', 'dubrovnik']

/** Hafen -> Route, die beim Klick auf den Anker geoeffnet wird */
export const HR_BASEROUTE: Record<string, HrRouteKey> = {
  punat: 'istrien', pula: 'istrien', zadar: 'kornaten', biograd: 'kornaten', split: 'dalmatien', trogir: 'dalmatien', dubrovnik: 'dubrovnik',
}

/** Flughaefen: id -> [Name DE, Name EN, IATA] (Beschriftung in der Karte) */
export const HR_AIRPORTS: Record<string, [string, string, string]> = {
  spu: ['Split', 'Split', 'SPU'], zad: ['Zadar', 'Zadar', 'ZAD'], puy: ['Pula', 'Pula', 'PUY'],
  rjk: ['Rijeka (Krk)', 'Rijeka (Krk)', 'RJK'], dbv: ['Dubrovnik', 'Dubrovnik', 'DBV'],
}
