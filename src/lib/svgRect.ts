/**
 * Lage eines SVG-Elements auf dem Bildschirm OHNE Kontur, in allen Browsern gleich.
 *
 * Firefox rechnet bei getBoundingClientRect() die Kontur mit ein (weisser Rand der Namen, Rand der Punkte), Chrome nicht. Die
 * Revierkarten pruefen damit, ob sich Namen ueberlappen: in Firefox stiess dadurch jeder Name an seinen eigenen Punkt und wurde
 * ausgeblendet. Fuer die Beschriftung der Karten deshalb immer diese Funktion verwenden, nie getBoundingClientRect() direkt.
 */
export function svgRect(el: Element): DOMRect {
  const fallback = el.getBoundingClientRect()
  // display:none (z. B. Zierelemente am Handy): leeres Rechteck wie bisher
  if (!fallback.width && !fallback.height) return fallback
  try {
    const g = el as SVGGraphicsElement
    const b = g.getBBox(), m = g.getScreenCTM()
    if (!m) return fallback
    const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
    const left = Math.min(...xs), top = Math.min(...ys)
    return new DOMRect(left, top, Math.max(...xs) - left, Math.max(...ys) - top)
  } catch {
    return fallback
  }
}
