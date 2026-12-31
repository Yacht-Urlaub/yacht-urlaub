// Buchbare Packages der eigenen Buchungsstrecke (Server-Seite).
//
// Nur was hier steht, kann über die Website gebucht werden: Ressource,
// erlaubte Formularfelder (rental_prop_*) und Zusatzprodukte. Preise stehen
// bewusst NICHT hier, sie kommen immer aus Planyo.

export const PACKAGES = {
  dalmatien: {
    resourceId: 139297,
    // Checkbox-Felder aus dem Planyo-Formular (Wert "yes")
    extras: ['Comfort_Package', 'Spritpauschale', 'Premium_Yacht_Upgrade', 'Bord_Service'],
    routen: null,
    produkte: [25643, 25644, 27901],
  },
  // Gleiches globales Planyo-Formular wie Dalmatien; planyo-kalender blendet Produkte aus, die Planyo hier nicht freigibt
  kornaten: {
    resourceId: 140041,
    extras: ['Comfort_Package', 'Spritpauschale', 'Premium_Yacht_Upgrade', 'Bord_Service'],
    routen: null,
    produkte: [25643, 25644, 27901],
  },
  // Nur Einrumpfyachten. Comfort-Package enthält hier den Sprit, die Spritpauschale ist in Planyo gesperrt.
  istrien: {
    resourceId: 139296,
    extras: ['Comfort_Package', 'Premium_Yacht_Upgrade', 'Bord_Service'],
    routen: null,
    produkte: [25643, 25644, 27901],
    nurMono: true,
  },
  // Pflichtfeld Route (Werte wörtlich aus dem Planyo-Formular, gleiche Liste in src/lib/direktbuchung.ts), Gebühren-Package
  // (das „ü“ wird im Parameternamen zu „__“); BBQ-Grill (25644) ist hier nicht buchbar.
  griechenland: {
    resourceId: 140650,
    extras: ['Comfort_Package', 'Spritpauschale', 'Geb__hren_Package', 'Premium_Yacht_Upgrade', 'Bord_Service'],
    routen: [
      'A1 (ab Athen/Lavrion in die Kykladen)',
      'A2 (ab Athen Richtung Peleponnes)',
      'B (ab Kos in den Dodekanes)',
      'C (Ab Corfu/Lefkas in das ionische Meer)',
    ],
    produkte: [25643, 27901],
  },
}

export const DAUERN = [7, 10, 14]
export const MAX_PERSONEN = 13
export const MAX_EINZELKABINEN = 5
