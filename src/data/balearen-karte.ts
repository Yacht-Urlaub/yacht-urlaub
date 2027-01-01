/**
 * Geometrie und Symbole der Balearen-Revierkarte (Seite /destinationen/balearen, EN /destinations/balearic-islands).
 * Land und Meer: balearen-karte.svg (viewBox 0 0 1160 750.6); Routen, Stopps, Namen und Flughaefen stehen hier und werden
 * von buildBalMap() je Sprache eingesetzt. Koordinaten = SVG-Einheiten der Karte. Quelle: Artefakt "Segelurlaub Balearen".
 * Kuestenlinie: OpenStreetMap-Mitwirkende (ODbL), Namensnennung steht unter der Karte.
 */
import baseSvg from './balearen-karte.svg?raw'

export type BalRouteKey = 'menorca' | 'west' | 'cabrera' | 'ibiza'
export const BAL_ORDER: BalRouteKey[] = ["menorca","west","cabrera","ibiza"]

/** Haltepunkte und Flughaefen: id -> [x, y] */
export const BAL_PTS: Record<string, [number, number]> = {
  palma: [539.7,304.7],
  portals: [502.6,343.5],
  andratx: [454.8,312.6],
  santelm: [442.5,297.1],
  foradada: [535.3,217.7],
  soller: [560.2,201.3],
  camp: [468.3,315.9],
  pollenca: [696.7,153.7],
  macarella: [985,139.5],
  mahon: [1104.1,161.6],
  fornells: [1050.8,90.5],
  ciutadella: [948.1,112.2],
  ratjada: [824.3,239.3],
  colom: [756.7,369.1],
  mondrago: [730.5,397.8],
  cabrera: [640.7,486.6],
  trenc: [656.8,402.7],
  petro: [738.3,393],
  ibiza: [134.1,592.1],
  espalmador: [126.2,650.4],
  illetes: [129.7,659.2],
  saona: [114.6,686.6],
  hort: [58.3,600.9],
  comte: [57.7,568.2],
  antoni: [84.6,562.1],
  portinatx: [157.6,502],
  eularia: [165.8,560.3],
  pmi: [576.3,308.6],
  ibz: [110.2,608],
  mah: [1081.2,170.9],
}
/** Haltepunkte: id -> [Name DE, Name EN] */
const NAMES: Record<string, [string, string]> = {
  palma: ["Palma","Palma"],
  portals: ["Portals Vells","Portals Vells"],
  andratx: ["Port d’Andratx","Port d’Andratx"],
  santelm: ["Sant Elm","Sant Elm"],
  foradada: ["Sa Foradada","Sa Foradada"],
  soller: ["Port de Sóller","Port de Sóller"],
  camp: ["Camp de Mar","Camp de Mar"],
  pollenca: ["Port de Pollença","Port de Pollença"],
  macarella: ["Cala Macarella","Cala Macarella"],
  mahon: ["Maó (Mahón)","Maó (Mahón)"],
  fornells: ["Fornells","Fornells"],
  ciutadella: ["Ciutadella","Ciutadella"],
  ratjada: ["Cala Ratjada","Cala Ratjada"],
  colom: ["Portocolom","Portocolom"],
  mondrago: ["Cala Mondragó","Cala Mondragó"],
  cabrera: ["Cabrera","Cabrera"],
  trenc: ["Es Trenc","Es Trenc"],
  petro: ["Portopetro","Portopetro"],
  ibiza: ["Ibiza-Stadt","Ibiza Town"],
  espalmador: ["Espalmador","Espalmador"],
  illetes: ["Ses Illetes","Ses Illetes"],
  saona: ["Cala Saona","Cala Saona"],
  hort: ["Cala d’Hort","Cala d’Hort"],
  comte: ["Cala Comte","Cala Comte"],
  antoni: ["Sant Antoni","Sant Antoni"],
  portinatx: ["Portinatx","Portinatx"],
  eularia: ["Santa Eulària","Santa Eulària"],
}
/** Ausgangshaefen (Anker) -> Routen, die dort starten; jeder Klick auf den Anker zeigt die naechste davon */
export const BAL_BASEROUTES: Record<string, BalRouteKey[]> = {
  palma: ["menorca","west","cabrera"],
  ibiza: ["ibiza"],
}
/** Beschriftung in der Uebersicht, der erste gewinnt bei Platzmangel */
export const BAL_OVERVIEW: string[] = ["palma","ibiza","cabrera"]
/** Flughaefen: id -> [Name DE, Name EN, IATA] */
export const BAL_AIRPORTS: Record<string, [string, string, string]> = {
  pmi: ["Palma de Mallorca","Palma de Mallorca","PMI"],
  ibz: ["Ibiza","Ibiza","IBZ"],
  mah: ["Menorca","Menorca","MAH"],
}
/** Routenlinien und gestrichelte Varianten */
const ROUTE_PATHS: Record<BalRouteKey, string> = {
  menorca: "M539.7 304.7L539.8 304.7L539.8 304.8L539.8 305L539.9 305.2L540.1 305.5L541 306.2L541.8 306.8L542.3 307.2L543.1 307.8L543.1 308.7L542.4 310.2L541.1 312L538.5 315.3L535.9 318.2L532 322.5L527.5 327.2L520.1 334.8L515.3 339.4L510.7 343.5L507.2 346.2L502.9 348.9L500 350.4L497 351.3L494.4 351.4L490.9 350.9L488.4 350.2L485.5 349L482.8 347.6L478.8 345.3L475.7 343.1L471.5 340L467.4 336.6L460.8 331L456.8 327.4L453.1 323.9L450.4 321.1L447.5 317.7L445.7 315.3L444.2 312.7L443.2 310.4L441.1 303.3L440.6 300.6L440.5 299.8L440.5 299L440.7 298.5L441.9 297L442.5 297.1L441.8 297L431.3 299.1L429.4 299.3L427.8 299.5L426.7 299.4L425.7 299L425.2 298.6L425 297.9L425.1 297L425.6 295.5L427.2 293.6L430.9 290.2L435.8 286.1L444.6 279L452.8 272.6L464.9 263.3L500.2 236.6L525.8 217.4L543.1 204.6L548.2 201L552.1 198.3L554 197.1L555.7 196.8L556.3 196.8L556.7 196.8L557.2 197L557.5 197.2L557.8 197.6L558 198.1L558.8 200.6L560.2 201.3L560.2 201.6L560 201.4L559.8 201.2L559.7 201.1L559.6 201L559.5 200.9L559 200.4L559 200.2L559.2 199.3L559.7 197.7L561.3 193.2L562.4 191.5L564.4 189.3L566.9 187.1L571.2 183.6L575.2 180.6L580.9 176.5L587.2 172.2L597.4 165.3L604.8 160.9L613.2 156.4L621 152.9L632.4 148.4L641.5 145.3L653.3 141.7L665.2 138.6L683.9 134L706 128.8L713.4 127.2L721.7 125.5L726.6 124.7L730.9 124.1L733.5 124L735.9 124.2L737.4 124.5L738.7 124.9L739.5 125.4L740.4 126.1L740.7 126.8L740.9 127.8L740.8 128.8L740.4 130.5L740.1 131.6L739.6 132.7L739.1 133.6L738.2 134.8L737.4 135.6L736.4 136.6L733.4 138.8L730.3 140.9L723.9 145.1L713.1 151.8L710.2 153.6L707.4 155L705.4 156L703.2 156.8L701.8 157.1L700.6 157L699.8 156.7L696.7 153.7L697 153.6L704.1 156.4L707.2 157.5L709.2 158.1L711.4 158.5L713.3 158.6L715.8 158.4L717.8 158.1L720.2 157.3L722.5 156.4L726 154.8L730.4 153.4L738 151.5L747.3 149.5L763.3 146.3L777.9 143.5L798.8 139.7L821.7 135.7L946.5 113.8L948.1 112.2L947 112.7L939.6 112.4L938.2 112.2L937 111.9L936.1 111.4L935.1 110.5L934.6 109.7L934.1 108.5L933.8 107.3L933.5 105.2L933.5 103.6L933.9 101.9L934.5 100.2L935.8 97.8L937 95.9L938.8 93.4L940.9 90.8L944.3 86.8L947.3 84.2L951.3 81.7L955.6 79.8L962.6 77.4L968.5 75.8L976.8 74.1L985.6 72.6L999.8 70.6L1008.6 69.6L1016.8 68.9L1022.8 68.8L1029.6 69.1L1033.9 69.7L1037.9 70.9L1040.8 72.4L1052.3 82L1052.5 82.6L1052.6 84.1L1052.6 84.7L1052.6 85.8L1052.5 86.4L1052.4 87.9L1052.2 88.5L1051.5 89.4L1050.8 90.5L1050.6 90.3L1051.9 87.1L1052.3 85.7L1052.4 85.1L1052.6 84.3L1052.7 83.7L1052.7 81.1L1052.8 80.4L1053.1 79.8L1053.4 79.4L1054 79L1054.5 78.8L1055.3 78.7L1056.2 78.6L1058.7 78.8L1060.6 79.2L1061.7 79.6L1063.4 80.4L1065.7 81.9L1068.4 83.9L1075.2 89.4L1087.5 99.9L1091.1 103.4L1094.6 107.4L1097.5 111.2L1101 116.8L1103.5 121.4L1106.3 127.3L1108.7 133.4L1112.2 142.9L1116.1 154L1117.3 157.6L1118.4 161.5L1119 163.8L1119.2 165.5L1119 166.4L1117.6 167.5L1116.1 168.1L1114.9 168.3L1113.5 168.4L1112.6 168.4L1111.8 168.2L1111.3 167.9L1110.5 167.1L1107.6 163.2L1106.6 161.9L1106.2 161.6L1105.6 161.4L1105.2 161.4L1104.8 161.4L1104.6 161.4L1104.4 161.4L1104.2 161.4L1103.9 161.4L1104.1 161.6L1109 155.3L1111.3 153.1L1111.8 152.8L1112.4 152.9L1112.9 153.2L1113.8 153.9L1114.5 154.7L1116.5 157.5L1118 160L1118.8 162L1119.3 164.3L1119.5 166.6L1119.2 170L1118.8 172.8L1117.9 176.6L1116.7 180.5L1114.6 186.7L1113.2 190.5L1111.8 193.9L1110.7 196.1L1109.2 198.5L1108.1 199.8L1106.9 200.7L1105.8 201L1104.1 200.9L1101.9 200.2L1097.9 198.5L1092.9 196.2L1084.3 191.9L1076.5 188L1065.1 182.2L1052.7 175.7L989.4 142.5L986.3 140.8L985 140.2L985 139.5L985.4 140L984.3 140.9L981.5 143L925.2 185.6L913.6 194.2L902.3 202.3L893.5 208.3L882.5 215.4L875 220L866.8 224.6L859.7 228.2L843.8 235.5L838.3 237.9L834.6 239.4L830.5 240.9L828.2 241.7L826.4 242L825.5 241.9L824.4 240.5L824.3 240.3L824.1 240L823.9 239.7L824.3 239.3L824.2 239.1L824.2 239.4L824.1 240.2L822.5 255.4L822 258.7L821.2 262.3L820.4 265.4L819 269.6L817.7 272.9L816 276.9L814.1 280.9L811 286.9L808.7 291.3L803.2 301.3L795.7 314.4L791.1 322.1L774.5 349.9L770.3 356.7L767.4 361.2L764.1 365.9L762.2 368.5L760.5 370.3L759.5 370.9L756.9 370.1L756.7 370.1L756.6 370L756.7 369.1L756.9 369.6L756.8 369.9L756.4 370.7L755 373.8L749 386.8L746.7 390.6L743.2 395L739.2 399L732.7 405.1L726.9 409.9L718.8 416.3L710 422.8L695.7 432.9L678.9 444.7L673.4 448.6L663.6 455L660.6 456.8L658.9 457.7L657.4 458.1L656.4 458.6L655.2 459.5L654.2 460.5L652.7 462.3L651.5 464L650 466.3L648.4 468.9L640.5 483.1L640.7 486.6L636.4 486.5L584.4 389.9L560.3 344.7L550 324.9L547 318.9L545.4 315.4L543.1 309.1L542.6 308.1L542.1 306.9L541.8 306.3L541.4 305.7L541 305.7L540.6 305.5L540.4 305.3L540 304.9L539.9 304.8L539.8 304.7L539.7 304.7",
  west: "M539.7 304.7L539.8 304.8L539.9 305.2L540.1 305.5L540.6 305.8L541.6 306L542.1 306.2L542.5 306.6L542.8 307.1L543.1 308L542.9 308.6L542 309.8L538.5 313.7L533.1 319.1L519.9 331.8L513.9 337.1L511.1 339.4L509.4 340.8L507.8 341.8L506.7 342.3L502.7 343.2L502.6 343.5L502.5 343.3L502.6 343.3L503 343.4L503.3 343.4L503.4 343.5L503.6 344L503.7 345L503.6 348.4L503.4 349.6L503 350.4L502.7 350.6L502.4 350.8L501.9 350.8L500.6 350.8L497.3 350.5L490.9 349.7L488.9 349.1L486.9 348.1L485.1 346.9L482.7 344.9L480.9 343L478.7 340.2L476.6 337.3L471.6 329.4L469.9 326.6L468.8 324.6L467.7 322.3L467.1 320.9L466.8 319.7L466.8 318.9L467.1 318L467.7 316.3L467.8 316.1L467.9 316L467.9 315.9L468.3 315.9L468 315.9L467.9 316L467.6 316.1L466.5 316.8L461.7 319.7L459.5 321L457.4 322.1L456.7 322.3L455.8 322L453.3 320.7L449.4 318.3L448.3 317.5L447.8 317.1L447.7 316.9L447.6 316.6L448 315.8L448.8 314.9L449.7 314.2L450.6 313.7L451.7 313.3L454.3 312.6L454.5 312.5L454.6 312.5L454.7 312.5L454.8 312.6L454.6 312.6L454.5 312.6L454.2 312.5L453.9 312.5L452.4 312.2L451.9 312L450.9 311.5L450.1 311L448.9 310L445.7 306.9L443.7 304.9L442.6 303.5L442.3 302.6L442.1 301.6L442.1 300.3L442.5 297.1L441.9 297.4L441.2 292.4L441.2 291.3L441.3 290.1L441.6 289.1L442.2 287.5L442.8 286.3L443.7 284.8L444.7 283.2L446.4 280.8L448.4 278.8L451.6 275.9L455.4 272.8L462 267.9L467.8 263.7L476.3 257.7L485.4 251.5L529 222L534.5 218.2L535.4 217.6L535.3 217.7L535.3 217.6L549.8 203.9L553.3 200.6L554.5 199.6L555.6 199L556.2 198.9L556.7 198.9L557.6 199.4L558.2 199.8L559.1 200.8L560.3 201.3L560.2 201.3",
  cabrera: "M539.7 304.7L556 321.3L558.9 324.7L561.7 328.5L563.7 331.8L565.9 336.5L567.3 340.1L568.6 344.7L569.5 349.3L570.5 356.3L571.3 360.8L572.4 365.3L573.5 368.8L575.2 373.1L576.7 376.1L578.7 379.4L580.8 382.2L584.2 386.3L587 388.8L590.6 391.2L594.3 392.9L600 395L604.9 396.3L611.6 397.6L618.7 398.6L656.5 402.8L656.8 402.7L647.1 450.2L642.7 472L641.6 477.8L641 481L640.6 483.5L640.5 484.7L640.7 486.6L640.5 486L640.2 484.3L640.4 483.7L641 482.5L641.9 481.1L645 476.3L647.3 473L654.1 463.6L657 459.9L660.1 456.3L662.7 453.5L666.4 450.2L669.2 448L672.6 445.7L675.9 443.7L680.9 441.1L684.4 439.2L688.3 436.9L691.6 434.8L696.3 431.7L700 429.1L709.1 422.4L720.3 413.7L724.1 410.6L726.6 408.4L729.3 405.9L730.8 404.3L731.8 402.9L732.2 401.9L731.8 399L731.5 398.1L731.4 397.9L731.1 397.8L731 397.8L730.9 397.7L730.8 397.7L730.7 397.6L730.5 397.8L730.8 397.8L731.1 397.7L733.2 397.5L734.7 397.2L736.2 396.7L738.5 395.6L739.1 395.2L739.1 394.8L739 394.4L738.6 394L738.4 393.7L738.3 393.4L738.3 393L738.5 393.7L738.7 394.1L739.4 394.5L740.7 394.9L741.6 394.9L742.8 394.5L743.5 394L743.9 393.6L744.9 392.4L746.1 390.6L747.7 388.1L749.1 385.6L751.5 380.7L756.7 369.1",
  ibiza: "M134.1 592.1L133 605.2L132.3 610.8L131.8 613.4L130.5 619.7L129.6 623.2L125.5 638.1L124.9 640.2L124.1 644.1L124 645.4L124 646.4L124.3 647.9L124.5 648.8L124.8 649.5L125 649.7L125.9 650.1L126.4 650.2L126.2 650.4L125.8 653.2L125.1 654.9L122.6 659.3L117.3 667.5L115.9 669.8L114.6 672.1L113.8 673.9L113.1 676.1L112.8 677.5L112.7 679.1L112.9 680.4L114.7 686.5L114.6 686.6L114.8 686.7L114.2 685.9L110.4 680.7L80.7 639.7L68.9 623.2L65.2 617.8L61.3 611.9L59.2 608.5L57.8 605.8L57.3 604.3L58.1 601.2L58.1 601L58.2 600.8L58.3 600.9L58.2 601L58.1 601.1L58 601.2L57.9 601.3L57.5 601.3L57 601L56.5 600.3L55.6 598.3L55.4 597.5L55.2 595.1L55.1 588.3L55.4 577.8L55.5 575.2L55.8 571.4L56 570.3L56.2 569.5L56.4 569L57.8 568.1L60.3 564.1L61 563.4L62 562.7L63.1 562.3L65 561.9L66.6 561.7L68.9 561.5L71.3 561.5L82.8 561.8L83.7 561.8L84.3 561.9L84.5 561.9L84.6 562.1L84.1 562.3L84 562.2L83.8 561.9L83.6 561.5L83.1 560.8L80.1 556.3L79.5 555L78.9 553.6L78.6 552.4L78.4 550.6L78.4 549.3L78.6 547.6L78.9 545.8L79.5 543.2L80 541.4L80.8 539.5L81.6 538L82.9 535.9L84.1 534.3L85.7 532.4L87.4 530.6L91.9 526.1L95.1 523.3L98.2 521L99.7 520.1L101.1 519.4L107 516.9L117 513.2L140.3 504.8L151.5 501.1L153.4 500.5L155 500.1L155.7 500L156.8 500.4L157.3 500.7L157.5 500.9L157.7 501.4L157.6 502L158.1 502.1L158.1 500.2L158.2 499.8L158.5 499.5L158.8 499.3L160.2 498.9L162.2 498.8L165.3 498.9L166.8 499.1L170 499.9L173.5 501.2L178.7 503.5L182.5 505.3L185.4 506.9L187.3 508.3L188 508.9L189.4 510.4L190.4 511.6L191.2 512.9L192.2 515L192.7 517L193.4 520.1L195 530.7L195.3 533.4L195.2 536.2L194.9 538.5L194.2 541.5L193.4 543.8L192.2 546.4L190.7 548.9L188.3 552.7L186.7 554.9L184.9 556.9L183.3 558.3L181.2 559.8L179.6 560.6L177.6 561.2L175.7 561.4L169.3 561.3L167 561.2L165.9 561L165.7 560.9L165.7 560.2L165.8 560.3L165.8 560.4L165.8 560.5L165.8 560.8L165.7 561.2L165.4 567.1L165.4 568.4L165.2 570.6L164.8 573.4L164.3 575L164 575.8L163.5 576.6L162.8 577.4L160.6 579.6L157.4 582.2L146.6 590.5L144.1 592.2L140.7 594.2L139.3 594.9L138.6 595.1L137.5 595.4L136 595.3L135.3 595L135 594.8L134.6 594.3L134.2 592L134.1 592.1",
}
const EXTRA_PATHS: Record<string, string> = {
  ueber: "M442.5 297.1L440.4 297.6L274.4 412.2L244.3 433.1L217 452.1L198.6 465.1L178.9 479.3L168 487.3L160 493.5L156.7 496.7L154.7 502.6L157.6 502",
}
/** Stopps auf der Linie (auch Zwischenpunkte) und auf den Varianten */
export const BAL_LINESTOPS: Record<BalRouteKey, string[]> = {
  menorca: ["palma","santelm","soller","pollenca","ciutadella","fornells","mahon","macarella","ratjada","colom","cabrera","palma"],
  west: ["palma","portals","camp","andratx","foradada","soller","santelm","portals","palma"],
  cabrera: ["palma","trenc","cabrera","mondrago","colom","petro","trenc","palma"],
  ibiza: ["ibiza","espalmador","saona","hort","comte","antoni","portinatx","eularia","ibiza"],
}
export const BAL_EXTRASTOPS: Record<string, string[]> = {
  ueber: ["santelm","portinatx"],
}
/** Alle Stopps, die in der Karte einen Punkt bekommen */
export const BAL_ALLSTOPS: string[] = ["palma","santelm","soller","pollenca","ciutadella","fornells","mahon","macarella","ratjada","colom","cabrera","portals","andratx","foradada","camp","portinatx","trenc","mondrago","petro","ibiza","espalmador","saona","hort","comte","antoni","eularia"]

// Inselnamen: [DE, EN, x, y, Schriftgroesse]
const LABELS: [string, string, number, number, number][] = [
  ["Mallorca","Mallorca",648.2,278.2,17],
  ["Menorca","Menorca",1030.4,130.2,14],
  ["Ibiza","Ibiza",119.4,547.5,14],
  ["Formentera","Formentera",160.4,697.6,13],
]
const ANCHOR = "<circle r=\"13\" fill=\"#e3b83a\" stroke=\"#fff\" stroke-width=\"2.5\"/><g fill=\"none\" stroke=\"#2b2b2b\" stroke-width=\"3.6\" stroke-linecap=\"round\" transform=\"scale(.36)\"><circle cy=\"-17\" r=\"6\" fill=\"#fff\"/><path d=\"M0 -11V20M-11 -3H11M-19 5Q-17 21 0 21Q17 21 19 5\"/><path d=\"M-19 5l-5 6M19 5l5 6\"/></g>"
const PLANE = "<g transform=\"scale(.6)\"><path d=\"M0 -18L4 -6L18 2V6L4 2L3 12L8 16V18L0 16L-8 18V16L-3 12L-4 2L-18 6V2L-4 -6Z\" fill=\"#2b2b2b\" stroke=\"#fff\" stroke-width=\"2\"/></g>"

const label = (txt: string, base = false) =>
  `<text x="0" y="${base ? -20 : -10}" text-anchor="middle" font-size="14" font-weight="800" font-style="italic" fill="#0b5ea8" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">${txt}</text>`
const at = (id: string) => `translate(${BAL_PTS[id][0]} ${BAL_PTS[id][1]})`

/**
 * Karte je Sprache zusammensetzen. title = Beschriftung fuer Screenreader (aria-label statt <title>, im Snapshot darf nur der
 * Seitentitel ein <title> sein), open = "Route anzeigen".
 */
export function buildBalMap(l: 0 | 1, title: string, open: string): string {
  const labels = LABELS.map(([de, en, x, y, s]) =>
    `<g transform="translate(${x} ${y})" class="lb isl"><g class="z"><text font-size="${s}" font-weight="800" font-style="italic" text-anchor="middle" fill="#5f93bd" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${l ? en : de}</text></g></g>`).join('')
  const routes = BAL_ORDER.map(k => `<path class="rp" data-r="${k}" d="${ROUTE_PATHS[k]}" vector-effect="non-scaling-stroke"/>`).join('')
    + Object.entries(EXTRA_PATHS).map(([k, d]) => `<path class="ex" data-x="${k}" d="${d}" vector-effect="non-scaling-stroke"/>`).join('')
  const stops = BAL_ALLSTOPS.filter(id => !BAL_BASEROUTES[id]).map(id =>
    `<g transform="${at(id)}" class="st" data-s="${id}"><g class="z"><circle r="5.5" fill="#0b5ea8" stroke="#fff" stroke-width="2"/>${label(NAMES[id][l])}</g></g>`).join('')
  const air = Object.entries(BAL_AIRPORTS).map(([id, a]) =>
    `<g transform="${at(id)}" class="air" data-a="${id}"><g class="z"><g class="pl">${PLANE}</g><text x="14" y="4" font-size="11.5" font-weight="700" fill="#2b2b2b" paint-order="stroke" stroke="#fff" stroke-width="3">${a[2]}</text></g></g>`).join('')
  const bases = Object.keys(BAL_BASEROUTES).map(id =>
    `<g transform="${at(id)}" class="base" data-b="${id}" role="button" tabindex="0" aria-label="${NAMES[id][l]}: ${open}"><g class="z"><circle r="24" fill="transparent"/><g class="anc">${ANCHOR}</g>${label(NAMES[id][l], true)}</g></g>`).join('')
  return baseSvg.replace('role="group"', `role="group" aria-label="${title}"`).replace('<!--dyn-->', `<g>${labels}</g><g>${routes}</g><g>${stops}${air}${bases}</g>`)
}
