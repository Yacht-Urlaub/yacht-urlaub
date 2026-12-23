// Buchbare Starttage aus den Planyo-Regeln berechnen.
//
// Planyo prüft eine Buchung mit can_make_reservation. Das für jeden Tag und
// jede Dauer einzeln zu fragen wären ~180 Aufrufe pro Jahr und Package. Die
// Regeln dahinter sind aber auslesbar und überschaubar:
//   - Saisonen (get_resource_seasons): erlaubte Anreise- und Abreise-
//     Wochentage, min./max. Mietdauer. Die Abreise zählt mit: Sie muss in
//     einer Saison liegen, die diesen Wochentag als Abreisetag erlaubt.
//   - Ressource (get_resource_info): Plätze, Vorlauf (min_hours_to_rental,
//     max_days_to_rental), feste Dauern.
//   - Belegung (get_resource_usage): belegte Plätze und Sperrzeiten.
// Das Ergebnis wurde gegen can_make_reservation abgeglichen (Dalmatien 2027,
// 183 Termine, keine Abweichung). Vor dem Buchen fragt die Strecke trotzdem
// immer can_make_reservation – Planyo hat das letzte Wort.

const TAG = 86400000

export const isoTag = (d) => d.toISOString().slice(0, 10)
export const ausIso = (s) => new Date(s.slice(0, 10) + 'T00:00:00Z')

// Saison eines Tages: alle passenden, die mit der höchsten Priorität gewinnt
export function saisonFuer(seasons, d) {
  const md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate()
  let beste = null
  for (const s of seasons) {
    if (s.year && Number(s.year) !== d.getUTCFullYear()) continue
    const von = Number(s.start_month) * 100 + Number(s.start_day)
    const bis = Number(s.end_month) * 100 + Number(s.end_day)
    const drin = von <= bis ? md >= von && md <= bis : md >= von || md <= bis
    if (drin && (!beste || Number(s.priority) > Number(beste.priority))) beste = s
  }
  return beste
}

const wochentagErlaubt = (flags, d) => (Number(flags) & (1 << d.getUTCDay())) !== 0

// Belegte Plätze je Tag (Index = Tage seit 1970) aus separate_periods-Ausgabe
export function belegung(usage, resourceId) {
  const perioden = Object.values(usage?.[resourceId] || {})
  return (start, ende) => {
    let max = 0
    for (const p of perioden) {
      const von = ausIso(p.from.replace(' ', 'T').slice(0, 10)).getTime()
      const bis = ausIso(p.to.replace(' ', 'T').slice(0, 10)).getTime()
      if (von < ende.getTime() && bis > start.getTime()) max = Math.max(max, Number(p.q) || 0)
    }
    return max
  }
}

// Liefert je Starttag: { dauer: freiePlätze } für alle erlaubten Dauern
export function buchbareStarttage({ info, seasons, usage, resourceId, von, bis, jetzt = new Date(), dauern }) {
  const plaetze = Number(info.quantity) || 0
  const frueh = jetzt.getTime() + Number(info.min_hours_to_rental || 0) * 3600000
  const spaet = jetzt.getTime() + Number(info.max_days_to_rental || 9999) * TAG
  const belegt = belegung(usage, resourceId)
  const ergebnis = {}
  for (let t = von.getTime(); t <= bis.getTime(); t += TAG) {
    const start = new Date(t)
    if (t < frueh || t > spaet) continue
    const s1 = saisonFuer(seasons, start)
    if (!s1 || !wochentagErlaubt(s1.start_weekday_flags, start)) continue
    const tag = {}
    for (const n of dauern) {
      const h = n * 24
      if (h < Number(s1.min_rental_time || 0) || h > Number(s1.max_rental_time || 1e9)) continue
      if (h < Number(info.min_rental_time || 0) || h > Number(info.max_rental_time || 1e9)) continue
      const ende = new Date(t + n * TAG)
      const s2 = saisonFuer(seasons, ende)
      if (!s2 || !wochentagErlaubt(s2.end_weekday_flags, ende)) continue
      const frei = plaetze - belegt(start, ende)
      if (frei > 0) tag[n] = frei
    }
    if (Object.keys(tag).length) ergebnis[isoTag(start)] = tag
  }
  return ergebnis
}
