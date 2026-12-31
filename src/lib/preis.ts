/** Preis in der Schreibweise der Sprache: „€ 1.500,-“ bzw. „€1,500“ */
export const preisText = (wert: string | number, lang: 'de' | 'en') => {
  const n = Number(String(wert).replace(/[^\d]/g, ''))
  return lang === 'en' ? `€${n.toLocaleString('en-GB')}` : `€ ${n.toLocaleString('de-DE')},-`
}
