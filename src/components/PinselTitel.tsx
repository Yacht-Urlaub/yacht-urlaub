/** Überschrift mit dem letzten Wort in Pinselschrift (Stil „Klingt das nach euch?“, Wunsch Sebastian Bauer 29.12.2026) */
export default function PinselTitel({ text }: { text: string }) {
  // Reine Satzzeichen am Ende („Gäste ...“) gehören zum letzten Wort
  const m = text.trim().match(/^(.*\s)?(\S*[\p{L}\p{N}]\S*(?:\s+[^\p{L}\p{N}\s]+)*)$/u)
  if (!m || !m[1]) return <>{text}</>
  return <>{m[1]}<em className="pinsel-em">{m[2]}</em></>
}
