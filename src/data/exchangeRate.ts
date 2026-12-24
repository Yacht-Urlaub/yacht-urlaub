/**
 * Zentraler Dollar-Kurs (1 EUR = x USD) fuer alle ungefaehren US-Dollar-Angaben. NUR HIER pflegen.
 * Quelle: Referenzkurs der EZB (https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml).
 * Beim Aendern Kurs UND Datum setzen; danach den Snapshot-Ablauf laufen lassen. Verbindlich bleiben immer die Euro-Preise.
 */
export const USD_RATE = {
  usd: 1.0678,
  date: '2026-12-23',
  /** Datum ausgeschrieben fuer die englischen Seiten */
  dateEn: '23 December 2026',
}
