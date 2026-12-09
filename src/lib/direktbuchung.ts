// Packages mit eigener Buchungsstrecke statt Planyo-Iframe (Block 1: Pilot Dalmatien).
// Weitere Packages brauchen zusätzlich einen Eintrag in netlify/lib/packages.mjs
// und hier ihre Eckdaten für die Faktenleiste der Package-Seite.
export const DIREKTBUCHUNG = new Set(['dalmatien'])
export const DIREKT_ANKER = '#buchen'

type Eckdaten = { personen: string; start: { de: string; en: string } }
export const DIREKT_ECKDATEN: Record<string, Eckdaten> = {
  // Planyo: 13 Plätze je Yacht = bis 12 Gäste plus Skipper
  dalmatien: {
    personen: '4–12',
    start: { de: 'Samstag, in der Nebensaison auch Mittwoch', en: 'Saturday, off-season also Wednesday' },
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
}
export const STAND_EVENT = 'yu-buchung-stand'

export const zurStrecke = () => document.getElementById('buchen')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
