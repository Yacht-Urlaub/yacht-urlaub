// Packages mit eigener Buchungsstrecke statt Planyo-Iframe (Block 1: Pilot Dalmatien, seit 31.12.2026 Rollout, zuerst Kornaten).
// Weitere Packages brauchen zusätzlich einen Eintrag in netlify/lib/packages.mjs
// und hier ihre Eckdaten für die Faktenleiste der Package-Seite.
export const DIREKTBUCHUNG = new Set(['dalmatien', 'kornaten', 'istrien', 'griechenland'])
/** Neuer Seitenaufbau, gebucht wird aber noch über das Planyo-Formular (freie Anreisetage und Dauern sind in der eigenen Strecke noch nicht gebaut). */
export const NEUER_AUFBAU = new Set(['karibik-bvi', 'karibik-grenadinen'])
/** Packages ohne Katamaran (Paketdaten: „Bei diesem Package kommen Segel-Monohulls zum Einsatz“), Server: nurMono in netlify/lib/packages.mjs */
export const NUR_SEGELYACHT = new Set(['istrien'])
export const DIREKT_ANKER = '#buchen'

/** Packages mit Routenwahl (Pflichtfeld in Planyo). `planyo` ist der Wert aus dem Planyo-Formular, wörtlich mit dessen Schreibweise. */
type Zweisprachig = { de: string; en: string }
export type RoutenWahl = { id: string; planyo: string; name: Zweisprachig; text: Zweisprachig }
export const ROUTEN: Record<string, RoutenWahl[]> = {
  griechenland: [
    { id: 'A1', planyo: 'A1 (ab Athen/Lavrion in die Kykladen)', name: { de: 'A1 · Kykladen ab Lavrion', en: 'A1 · Cyclades from Lavrion' },
      text: { de: 'Kea, Kythnos, Syros, Serifos, Sifnos, für Fortgeschrittene', en: 'Kea, Kythnos, Syros, Serifos, Sifnos, for experienced sailors' } },
    { id: 'A2', planyo: 'A2 (ab Athen Richtung Peleponnes)', name: { de: 'A2 · Saronischer Golf ab Athen', en: 'A2 · Saronic Gulf from Athens' },
      text: { de: 'Ägina, Poros, Hydra, Dokos, Spetses, für Einsteiger', en: 'Aegina, Poros, Hydra, Dokos, Spetses, for beginners' } },
    { id: 'B', planyo: 'B (ab Kos in den Dodekanes)', name: { de: 'B · Dodekanes ab Kos', en: 'B · Dodecanese from Kos' },
      text: { de: 'Kalymnos, Leros, Lipsi, Patmos, eher nicht als erster Törn', en: 'Kalymnos, Leros, Lipsi, Patmos, less suited as a first cruise' } },
    { id: 'C', planyo: 'C (Ab Corfu/Lefkas in das ionische Meer)', name: { de: 'C · Ionisches Meer ab Korfu oder Lefkas', en: 'C · Ionian Sea from Corfu or Lefkas' },
      text: { de: 'Paxos, Parga, Ithaka, Kefalonia, ruhigere Bedingungen, für Einsteiger', en: 'Paxos, Parga, Ithaca, Kefalonia, calmer conditions, for beginners' } },
  ],
}
export const routeZu = (pkg: string, planyo?: string | null) => ROUTEN[pkg]?.find((r) => r.planyo === planyo) ?? null

type Eckdaten = { dauer?: { de: string; en: string }; personen: { de: string; en: string }; start: { de: string; en: string }; hafen: { de: string; en: string } }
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
  griechenland: {
    personen: { de: 'ab 4 Personen, bis 12 möglich', en: 'from 4 people, up to 12' },
    start: { de: 'Samstag, in der Nebensaison auch Mittwoch', en: 'Saturday, off-season also Wednesday' },
    hafen: { de: 'je nach Route: Lavrion, Athen, Kos, Korfu oder Lefkas', en: 'depending on the route: Lavrion, Athens, Kos, Corfu or Lefkas' },
  },
  'karibik-bvi': {
    dauer: { de: '7 bis 21 Tage', en: '7 to 21 days' },
    personen: { de: 'ab 4 Personen, bis 12 möglich', en: 'from 4 people, up to 12' },
    start: { de: 'jeden Tag möglich', en: 'any day' },
    hafen: { de: 'Road Town auf Tortola', en: 'Road Town on Tortola' },
  },
  'karibik-grenadinen': {
    dauer: { de: '7 bis 21 Tage', en: '7 to 21 days' },
    personen: { de: 'ab 4 Personen, bis 12 möglich', en: 'from 4 people, up to 12' },
    start: { de: 'jeden Tag möglich', en: 'any day' },
    hafen: { de: 'St. George’s auf Grenada oder Blue Lagoon auf St. Vincent', en: 'St. George’s on Grenada or Blue Lagoon on St Vincent' },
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
