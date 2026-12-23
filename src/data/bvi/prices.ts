/**
 * Preise der BVI-Zielseite (EUR pro Person, Einrumpfyacht mit Skipper, 4 Personen).
 * Quelle: Artefakt der Seite (Planyo-Ressource 139428, Stand 22.12.2026). Nur hier aendern,
 * die Platzhalter {{price:...}} in de.html/en.html und das FAQ-Schema ziehen automatisch mit.
 * EN zeigt US-Dollar: EUR x usdRate, aufgerundet auf volle 10 $.
 */
export const BVI_PRICES = {
  week: 900, // 7 Tage, ab
  low: 1286, // 10 Tage, Mitte November bis Mitte Dezember
  xmas: 1500, // 10 Tage, Mitte Dezember bis Neujahr
  spring: 1357, // 10 Tage, Jaenner bis April
  single: 500, // Einzelbelegung einer Kabine, pro Woche
}
export const BVI_RATE = { usd: 1.069, date: '22 December 2026' }
