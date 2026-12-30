/** Markierungen aus RichText-Texten entfernen (z. B. fuer FAQPage im Schema) */
export const plainText = (s: string): string =>
  s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\u00a0/g, ' ')
