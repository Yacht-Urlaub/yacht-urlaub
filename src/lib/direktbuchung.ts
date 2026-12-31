// Packages mit eigener Buchungsstrecke statt Planyo-Iframe (Block 1: Pilot Dalmatien, seit 31.12.2026 Rollout, zuerst Kornaten).
// Weitere Packages brauchen zusätzlich einen Eintrag in netlify/lib/packages.mjs
// und hier ihre Eckdaten für die Faktenleiste der Package-Seite.
export const DIREKTBUCHUNG = new Set(['dalmatien', 'kornaten', 'istrien'])
/** Packages ohne Katamaran (Paketdaten: „Bei diesem Package kommen Segel-Monohulls zum Einsatz“), Server: nurMono in netlify/lib/packages.mjs */
export const NUR_SEGELYACHT = new Set(['istrien'])
export const DIREKT_ANKER = '#buchen'

type Eckdaten = { personen: { de: string; en: string }; start: { de: string; en: string }; hafen: { de: string; en: string } }
export const DIREKT_ECKDATEN: Record<string, Eckdaten> = {
  // Planyo: 13 Plätze je Yacht = bis 12 Gäste plus Skipper
  dalmatien: {
    personen: { de: 'ab 4 Personen, bis 12 möglich', en: 'from 4 people, up to 12' },
    start: { de: 'Samstag, in der Nebensaison auch Mittwoch', en: 'Saturday, off-season also Wednesday' },
    hafen: { de: 'Marina bei Split oder Trogir', en: 'Marina near Split or Trogir' },
  },
  kornaten: {
    personen: { de: 'ab 4 Personen, bis 12 möglich', en: 'from 4 people, up to 12' },
    start: { de: 'Samstag, in der Nebensaison auch Mittwoch', en: 'Saturday, off-season also Wednesday' },
    hafen: { de: 'Marina bei Zadar, Biograd oder Šibenik', en: 'Marina near Zadar, Biograd or Šibenik' },
  },
  istrien: {
    personen: { de: 'ab 4 Personen', en: 'from 4 people' },
    start: { de: 'Samstag, in der Nebensaison auch Mittwoch', en: 'Saturday, off-season also Wednesday' },
    hafen: { de: 'Marina Punat auf Krk oder Marina Pula', en: 'Marina Punat on Krk or Marina Pula' },
  },
}

/** Stand der Buchungsstrecke, den die Package-Seite für Buchungskarte und Preisleiste mitliest. */
export type BuchungsStand = {
  pkg: string
  schritt: number
  start: string | null
  ende: string | null
  dauer: number
  personen: number
  gesamt: number | null
  anzahlung: number | null
  /** Für den Kostenrechner (Wunsch Manuel, 29.12.2026): Auswahl der Buchung, sobald der Gast etwas gewählt hat */
  gewaehlt: boolean
  extras: string[]
  kabinen: number
  /** Planyo-Grundpreis pro Person für den gewählten Termin */
  grundpreis: number | null
  /** Aufpreis für den Katamaran (ganze Gruppe), null = Segelyacht oder noch nicht bekannt */
  katAufpreis: number | null
}
export const STAND_EVENT = 'yu-buchung-stand'
/** Termin von außen (Leiste „Nächste freie Termine“) in die Buchungsstrecke übernehmen. */
export type TerminWahl = { pkg: string; start: string; dauer: 7 | 10 | 14 }
export const WAHL_EVENT = 'yu-buchung-waehle'

/** Kostenrechner → Buchungsstrecke: Personen und Extras übernehmen (Gegenrichtung über STAND_EVENT). */
export type RechnerWahl = { pkg: string; personen: number; extras: string[]; einzelkabine: boolean }
export const RECHNER_EVENT = 'yu-rechner-wahl'

export const zurStrecke = () => document.getElementById('buchen')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/** Packages, die online buchbar sind (DIREKTBUCHUNG über die eigene Strecke, die übrigen über das Planyo-Formular).
 *  Für den Hinweis „Direkt online buchbar“ und „Termine & Preise“ auf den Karten (Wunsch Manuel, 13.12.2026). */
export const ONLINE_BUCHBAR = new Set(['dalmatien', 'kornaten', 'istrien', 'griechenland', 'karibik-bvi', 'karibik-grenadinen'])
