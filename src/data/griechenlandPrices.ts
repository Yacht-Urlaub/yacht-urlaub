/**
 * Package-Preise der Griechenland-Seite (Quelle: Artefakt "Segelurlaub Griechenland", dort aus Planyo).
 * 7 Tage pro Person, Einrumpfyacht, 4 Personen, guenstigster Samstag im Monat, Saison 2027. NUR HIER pflegen; auf der EN-Seite
 * als US-Dollar-Richtwert ueber src/data/exchangeRate.ts. Beim Aendern auch `stand` anpassen.
 */
export const GR_PKG = {
  stand: '2026-12-24',
  /** April bis Oktober, gleiche Reihenfolge wie GR_CLIMATE */
  months: [620, 690, 850, 890, 890, 750, 750],
}
/** "ab"-Preis = guenstigster Monat */
export const GR_PKG_FROM = Math.min(...GR_PKG.months)
