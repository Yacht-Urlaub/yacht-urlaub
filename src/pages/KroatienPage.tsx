/**
 * Destination "Kroatien" (DE /destinationen/kroatien, EN /en/destinations/croatia -> /destinations/croatia/)
 *
 * Ersetzt die fruehere DestinationPage-Fassung. 1:1 aus dem Artefakt "Segelurlaub Kroatien" (Stand 15.12.2026),
 * im Stil der Tuerkei-Seite (Praefix kr-, Farben/Buttons aus index.css): Hero, Warum Kroatien + Reisedaten,
 * Ausgangshaefen, Routen mit Revierkarte (Zoom, Tabs), Erlebnisse, Galerie mit Lightbox, Reisezeit,
 * Anfrage (mit Package-Weiche), Anreise, FAQ.
 *
 * - Texte DE und EN: src/data/kroatienTexts.ts (EN ist eine eigene Fassung). Karten-Geometrie: src/data/kroatien-karte.ts.
 * - Revierkarte: src/data/kroatien-karte.svg (inline, damit Zoom/Hover/Klasseneffekte laufen; Kuestenlinie
 *   (c) OpenStreetMap-Mitwirkende, ODbL, Namensnennung steht unter der Karte). Nur Beschriftungen werden fuer EN ersetzt (svgFor).
 * - Preise: "ab"-Preis kommt aus den Package-Daten (packages / packagesEn), nie als Literal im Text.
 * - Package-Weiche in der Anfrage: Dalmatien, Kornaten (und nur DE: Istrien/Kvarner) mit Skipper, 7 Naechte, ab 4 Gaesten,
 *   Segelyacht/Katamaran werden zum Package geleitet statt als freie Anfrage verschickt.
 * - Anfrage: sendForm('kroatien-anfrage') -> Mail ans Team + Eingangsbestaetigung (netlify/functions/contact.mjs).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as KeyEvt, MouseEvent as MouseEvt, ReactNode } from 'react'
import RevierVideo from '../components/RevierVideo'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { packages } from '../components/Packages'
import PackagesGrid from '../components/PackagesGrid'
import { packagesEn } from '../data/packagesEn'
import { Link } from '../router'
import { useLang, isEnHost, BASE_DE, BASE_EN, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'
import { DE, EN } from '../data/kroatienTexts'
import type { HrTexts } from '../data/kroatienTexts'
import { HR_AIRPORTS, HR_BASEIDS, HR_BASEROUTE, HR_GEO, HR_PTS } from '../data/kroatien-karte'
import type { HrRouteKey } from '../data/kroatien-karte'
import mapSvg from '../data/kroatien-karte.svg?raw'

type Lang = 'de' | 'en'
type Key = HrRouteKey | 'all'

const IMG = '/images/destinationen/kroatien'
const WA = 'https://wa.me/436602652481'
const ORDER: HrRouteKey[] = ['istrien', 'kornaten', 'dalmatien', 'dubrovnik']
// Reihenfolge der Chips "Revier" (Index) <-> Route
const BASE_IDX: Record<HrRouteKey, number> = { istrien: 0, kornaten: 1, dalmatien: 2, dubrovnik: 3 }
// Flughafen je Route (Anreise-Karten)
const ROUTE_AIR: Record<HrRouteKey, string> = { istrien: 'puy', kornaten: 'zad', dalmatien: 'spu', dubrovnik: 'dbv' }
// Package-Seiten je Revier (DE-Pfad / EN-Pfad). Istrien hat auf EN kein Package.
const PKG_PATH: Record<string, { de: string; en?: string }> = {
  istrien: { de: '/packages/istrien' },
  kornaten: { de: '/packages/kornaten', en: '/en/cruises/kornati-croatia' },
  dalmatien: { de: '/packages/dalmatien', en: '/en/cruises/dalmatia-croatia' },
}
const PKG_IDS = ['istrien', 'kornaten', 'dalmatien']

// Galerie: [Bild, breit(0/1)]. Gesamtzahl der Felder (breit = 2) ist durch 2, 3 und 4 teilbar -> keine leeren Plaetze.
const GALLERY: [string, 0 | 1][] = [["hr-hero",1],["hr-korcula",0],["hr-mljet",0],["hr-starigrad",0],["hr-dubrovnik",1],["hr-trogir",0],["hr-kornati",0],["hr-telascica",1],["hr-kornatbucht",0],["hr-insel",1],["hr-milna",0],["hr-zadar",0],["hr-kat2",0],["hr-pinien",0],["hr-dugiotok",1],["hr-dubmauer",1],["hr-ankerbucht",0],["hr-blau",0],["hr-makarska",0],["hr-diokletian",0],["hr-istrien",1],["hr-krka",1],["hr-steg",0],["hr-dubrovnik4",0],["hr-pula",0],["hr-losinj",1],["hr-sunset",0]]
// Monat: Luft, Wasser, Top
const CLIMATE: [number, number, 0 | 1][] = [[18, 15, 0], [23, 18, 0], [27, 22, 1], [30, 24, 0], [30, 25, 0], [26, 23, 1], [21, 20, 0]]
const WHY_ICONS = [
  <path key="a" d="M3 12c3-3 6-3 9 0s6 3 9 0M3 17c3-3 6-3 9 0s6 3 9 0" />,
  <path key="b" d="M4 21h16M5 21V9l3-2 3 2v12M13 21V5l3-2 3 2v16" />,
  <path key="c" d="M4 11h16M6 11V7a6 6 0 0 1 12 0v4M5 11l1 9h12l1-9" />,
  <path key="d" d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" />,
]

const TXT: Record<Lang, HrTexts> = { de: DE, en: EN }

// "ab"-Preis der Segel-Packages aus den Package-Daten (niedrigster Wert der Packages, die es in der Sprache gibt)
function fromPrice(lang: Lang): number {
  const list = lang === 'en' ? packagesEn : packages
  const prices = list.filter(p => PKG_IDS.includes(p.id)).map(p => Number(p.price)).filter(n => n > 0)
  return Math.min(...prices)
}

// Preis eines einzelnen Packages (die Reviere kosten unterschiedlich viel)
function pkgPrice(lang: Lang, id: string): string {
  return `€ ${(lang === 'en' ? packagesEn : packages).find(p => p.id === id)?.price ?? fromPrice(lang)}`
}

// {P} im Text durch den niedrigsten, {P-<id>} durch den Preis des Packages ersetzen (rekursiv, Funktionen bleiben unveraendert)
function fillP<T>(v: T, price: string, lang: Lang): T {
  if (typeof v === 'string') return v.replace(/\{P\}/g, price).replace(/\{P-(\w+)\}/g, (_, id: string) => pkgPrice(lang, id)) as unknown as T
  if (Array.isArray(v)) return v.map(x => fillP(x, price, lang)) as unknown as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillP(x, price, lang)])) as unknown as T
  return v
}

// Revierkarte: Beschriftungen der Sprache anpassen, kein <title> (Crawler ohne JS sollen genau einen Seitentitel finden)
function svgFor(lang: Lang, t: HrTexts): string {
  const w = t.mapWords
  let s = mapSvg.replace(/<title id="mapT">[^<]*<\/title>/, '').replace('aria-labelledby="mapT"', `aria-label="${t.mapTitle}"`)
  // Hinweistexte der Symbole als <desc> statt <title>: im Snapshot darf es nur den einen Seitentitel geben
  s = s.split('<desc>Autobahn</desc>').join(`<desc>${w.autobahn}</desc>`).split('<desc>Delfine</desc>').join(`<desc>${w.delfine}</desc>`)
    .replace('<desc>Schiffswrack zum Schnorcheln</desc>', `<desc>${w.wrackTitle}</desc>`).replace('<desc>Amphitheater von Pula</desc>', `<desc>${w.arena}</desc>`)
    .replace('>Wrack</text>', `>${w.wrack}</text>`)
  if (lang === 'en') s = s.replace('>Istrien<', '>Istria<').replace('>O</text>', '>E</text>')
  // Ausgangshaefen als Knoepfe: Klick, Tippen oder Enter oeffnet die passende Route; Anker (Kreis + Symbol) in .anc fuer den Hover-Effekt
  s = s.replace(/class="base" data-b="(\w+)"/g, (m, id: string) => {
    const k = HR_BASEROUTE[id]
    return k ? `${m} role="button" tabindex="0" aria-label="${t.mapWords.open} ${t.routes[k].tab}, ${t.routes[k].sub.replace('&', '&amp;')}"` : m
  })
  s = s.replace(/<circle r="15" fill="#e3b83a"[^>]*><\/circle><g fill="none" stroke="#2b2b2b"[^>]*>.*?<\/g>/g, '<g class="anc">$&</g>')
  return s
}

const rich = (s: string): ReactNode[] => s.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))

// Beschriftungs-Positionen (wie im Artefakt)
const POS: [number, number, string][] = [[0, -11, 'middle'], [11, 5, 'start'], [-11, 5, 'end'], [0, 21, 'middle'], [10, -9, 'start'], [-10, -9, 'end'], [12, 15, 'start'], [-12, 15, 'end']]
const PB: [number, number, string][] = [[0, -22, 'middle'], [21, 5, 'start'], [-21, 5, 'end'], [0, 33, 'middle']]
const PA: [number, number, string][] = [[14, 4, 'start'], [-14, 4, 'end'], [0, -14, 'middle'], [0, 24, 'middle'], [0, -26, 'middle'], [0, 36, 'middle'], [16, -14, 'start'], [16, 20, 'start']]
const ALLSTOPS = [...new Set(Object.values(HR_GEO).flatMap(r => [...r.stops, ...r.extra]))].filter(id => HR_PTS[id])

function bboxOf(ids: string[]): [number, number, number, number] {
  const p = ids.filter(i => HR_PTS[i]).map(i => HR_PTS[i])
  const xs = p.map(a => a[0]), ys = p.map(a => a[1])
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}
function targetVB(k: Key, svgEl: SVGSVGElement): number[] {
  const ids = k === 'all' ? [...ALLSTOPS, ...Object.keys(HR_AIRPORTS)] : [...HR_GEO[k].stops, ...HR_GEO[k].extra, ...HR_GEO[k].air]
  let [x0, y0, x1, y1] = bboxOf(ids)
  const pad = k === 'all' ? 40 : 55
  x0 -= pad; y0 -= pad; x1 += pad + (k === 'all' ? 0 : 30); y1 += pad
  const ar = Math.max(0.5, svgEl.clientWidth / Math.max(1, svgEl.clientHeight) || 1.5)
  let w = Math.max(x1 - x0, k === 'all' ? 0 : 230), h = Math.max(y1 - y0, w / ar)
  w = Math.max(w, h * ar); h = w / ar
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
  return [cx - w / 2, cy - h / 2, w, h]
}

// ───────────────────────────── Seite ─────────────────────────────
export default function KroatienPage() {
  const lang = useLang() as Lang
  const en = lang === 'en'
  const priceNum = fromPrice(lang)
  const priceStr = `€ ${priceNum}`
  const t = useMemo(() => fillP(TXT[lang], priceStr, lang), [lang, priceStr])
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${withSlash(en ? '/destinations/croatia' : '/destinationen/kroatien')}`
  const destUrl = `${base}${withSlash(en ? '/destinations' : '/destinationen')}`
  const svg = useMemo(() => svgFor(lang, t), [lang, t])
  // Gleiches Objekt bei jedem Rendern: sonst setzt React das innerHTML neu und die Karte verliert Zoom und Auswahl
  const mapHtml = useMemo(() => ({ __html: svg }), [svg])
  const pkgPath = (id: string) => (en ? PKG_PATH[id]?.en : PKG_PATH[id]?.de)

  const [cur, setCur] = useState<Key>('all')
  const [lb, setLb] = useState<number | null>(null)
  const mapBox = useRef<HTMLDivElement>(null)
  const curRef = useRef<Key>('all')
  const orderRef = useRef<string[]>(HR_BASEIDS)
  const vbRef = useRef<number[]>([0, 0, 1160, 1000])
  const animRef = useRef(0)

  // Anfrage
  const [req, setReq] = useState({ base: 2, type: 0, crew: 0, dur: 0 })
  const [f, setF] = useState({ date: '', ad: '4', ch: '0', name: '', mail: '', tel: '', msg: '' })
  const [agb, setAgb] = useState(false)
  const [bad, setBad] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<null | { name: string; baseIdx: number }>(null)

  // Saisonfenster der Anfrage: laufende bzw. naechste Saison (April bis Oktober)
  const { dMin, dMax } = useMemo(() => {
    const now = new Date()
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const year = now.getMonth() <= 9 ? now.getFullYear() : now.getFullYear() + 1
    const start = `${year}-04-01`, today = iso(now)
    return { dMin: today > start ? today : start, dMax: `${year}-10-31` }
  }, [])

  const getSvg = () => mapBox.current?.querySelector('svg') as SVGSVGElement | null

  // ── Revierkarte: Namen nie abgeschnitten oder uebereinander (erst andere Position, sonst ausblenden) ──
  const fitLabels = () => {
    const svgEl = getSvg()
    if (!svgEl) return
    const b = svgEl.getBoundingClientRect()
    const placed: DOMRect[] = []
    const out = (r: DOMRect) => r.left < b.left + 2 || r.right > b.right - 2 || r.top < b.top + 2 || r.bottom > b.bottom - 2
    const hit = (r: DOMRect) => placed.some(q => r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom + 1 && r.bottom > q.top - 1)
    svgEl.querySelectorAll('.base .anc > circle, .st.on circle, .base .arena, .wreck.on path, .deco .z > g, .msign rect, .dolph.on path').forEach(c => placed.push(c.getBoundingClientRect()))
    const narrow = b.width < 600
    svgEl.querySelectorAll<SVGGElement>('.air').forEach(g => { // Flughaefen immer sichtbar, Text weicht aus
      const tx = g.querySelector('text') as SVGTextElement, a = HR_AIRPORTS[g.dataset.a || '']
      if (!tx || !a) return
      const name = en ? a[1] : a[0]
      tx.textContent = narrow ? a[2] : `${t.mapWords.airport} ${name}`
      placed.push((g.querySelector('path') as SVGPathElement).getBoundingClientRect())
      const set = ([x, y, an]: [number, number, string]) => { tx.setAttribute('x', String(x)); tx.setAttribute('y', String(y)); tx.setAttribute('text-anchor', an); return tx.getBoundingClientRect() }
      let ok = false
      for (const p of PA) { const r = set(p); if (!out(r) && !hit(r)) { placed.push(r); ok = true; break } }
      if (!ok && !narrow) { tx.textContent = a[2]; for (const p of PA) { const r = set(p); if (!out(r) && !hit(r)) { placed.push(r); ok = true; break } } }
      if (!ok) { for (const p of PA) { if (!out(set(p))) break } placed.push(tx.getBoundingClientRect()) }
    })
    const place = (el: SVGElement) => {
      el.style.visibility = ''
      for (const [x, y, a] of (el.classList.contains('bl') ? PB : POS)) {
        el.setAttribute('x', String(x)); el.setAttribute('y', String(y)); el.setAttribute('text-anchor', a)
        const r = el.getBoundingClientRect()
        if (!out(r) && !hit(r)) { placed.push(r); return }
      }
      el.style.visibility = 'hidden'
    }
    orderRef.current.forEach(id => { const tx = svgEl.querySelector<SVGElement>(`[data-s="${id}"] text, [data-b="${id}"] text`); if (tx) place(tx) })
    svgEl.querySelectorAll<SVGElement>('.base:not(.on) text').forEach(place)
    svgEl.querySelectorAll<SVGElement>('#mlabels > g').forEach(g => {
      g.style.visibility = ''
      const r = g.getBoundingClientRect()
      if (out(r) || hit(r)) g.style.visibility = 'hidden'; else placed.push(r)
    })
  }

  // Zoom: Ausschnitt passend zur Route, Schrift bleibt gleich gross
  const applyVB = (v: number[]) => {
    const svgEl = getSvg()
    if (!svgEl) return
    vbRef.current = v
    svgEl.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' '))
    svgEl.style.setProperty('--k', (v[2] / Math.max(1, svgEl.clientWidth) * (svgEl.clientWidth < 600 ? 0.78 : 1)).toFixed(4))
  }
  const zoomTo = (k: Key, instant = false) => {
    const svgEl = getSvg()
    if (!svgEl) return
    const from = vbRef.current.slice(), to = targetVB(k, svgEl), t0 = performance.now()
    const dur = instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750
    cancelAnimationFrame(animRef.current)
    const step = (now: number) => {
      const p = dur ? Math.min(1, (now - t0) / dur) : 1, e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2
      applyVB(from.map((fv, i) => fv + (to[i] - fv) * e))
      if (p < 1) animRef.current = requestAnimationFrame(step); else fitLabels()
    }
    animRef.current = requestAnimationFrame(step)
  }

  // Auswahl: Klassen in der Karte setzen, zoomen
  const firstRun = useRef(true)
  useEffect(() => {
    const svgEl = getSvg()
    if (!svgEl) return
    curRef.current = cur
    const r = cur === 'all' ? null : HR_GEO[cur]
    svgEl.querySelectorAll<SVGElement>('.rp').forEach(p => {
      p.classList.toggle('on', p.dataset.r === cur)
      p.classList.toggle('ov', cur === 'all')
    })
    const onP = svgEl.querySelector('.rp.on'), ex = svgEl.querySelector('.ex')
    if (onP && ex) onP.parentNode?.insertBefore(onP, ex)
    const ids = new Set(r ? [...r.stops, ...r.extra] : [])
    svgEl.querySelectorAll<SVGElement>('.ex').forEach(p => p.classList.toggle('on', !!r && r.extra.includes(p.dataset.x || '')))
    svgEl.querySelectorAll<SVGElement>('.st').forEach(s => s.classList.toggle('on', ids.has(s.dataset.s || '')))
    svgEl.querySelectorAll<SVGElement>('.wreck').forEach(w => w.classList.toggle('on', cur === w.dataset.w))
    svgEl.querySelectorAll<SVGElement>('.dolph').forEach(w => w.classList.toggle('on', cur === w.dataset.r || (cur === 'all' && !!w.dataset.ov)))
    svgEl.querySelectorAll<SVGElement>('.base').forEach(b => b.classList.toggle('on', cur === 'all' || ids.has(b.dataset.b || '')))
    orderRef.current = r ? [r.base, ...r.stops.filter(s => s !== r.base), ...r.extra] : HR_BASEIDS.slice()
    svgEl.classList.toggle('ov', cur === 'all')
    zoomTo(cur, firstRun.current)
    firstRun.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, lang])

  useEffect(() => {
    const el = getSvg()
    if (!el) return
    // Nur bei echter Groessenaenderung neu einpassen, sonst wuerde der laufende Zoom gestoert
    let size = ''
    const ro = new ResizeObserver(() => {
      const now = `${el.clientWidth}x${el.clientHeight}`
      if (now === size) return
      size = now
      cancelAnimationFrame(animRef.current)
      applyVB(targetVB(curRef.current, el))
      fitLabels()
    })
    ro.observe(el)
    return () => { ro.disconnect(); cancelAnimationFrame(animRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const hover = (e: MouseEvt) => {
    const svgEl = getSvg()
    if (!svgEl) return
    const li = (e.target as HTMLElement).closest('li[data-s]') as HTMLElement | null
    svgEl.querySelectorAll('.st.hl').forEach(s => s.classList.remove('hl'))
    if (li?.dataset.s) svgEl.querySelector(`.st[data-s="${li.dataset.s}"]`)?.classList.add('hl')
  }

  const showRoute = (k: Key, scroll = false) => {
    setCur(k)
    if (scroll) document.getElementById('routen')?.scrollIntoView()
  }
  // Klick auf einen Hafen oeffnet die Route; liegen Haefen eng beieinander (Split/Trogir), gewinnt der naechste
  const openBase = (g: Element | null) => {
    const k = HR_BASEROUTE[(g as SVGElement | null)?.dataset.b || '']
    if (k && k !== cur) showRoute(k)
  }
  const onMapClick = (e: MouseEvt) => {
    let best: Element | null = null, bd = 26
    getSvg()?.querySelectorAll('.base').forEach(g => {
      const r = (g.querySelector('.anc') as Element).getBoundingClientRect()
      const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
      if (d < bd) { bd = d; best = g }
    })
    openBase(best || (e.target as Element).closest('.base'))
  }
  const onMapKey = (e: KeyEvt) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const g = (e.target as Element).closest('.base')
    if (g) { e.preventDefault(); openBase(g) }
  }
  const TABS: Key[] = ['all', ...ORDER]
  const onTabKey = (e: KeyEvt) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = TABS.indexOf(cur)
    const n = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]
    setCur(n)
    requestAnimationFrame(() => document.getElementById(`kr-t-${n}`)?.focus())
  }
  const askRoute = (k: HrRouteKey) => setReq(q => ({ ...q, base: BASE_IDX[k] }))

  // Lightbox: Tastatur
  useEffect(() => {
    if (lb === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLb(null)
      if (e.key === 'ArrowRight') setLb(i => (i! + 1) % GALLERY.length)
      if (e.key === 'ArrowLeft') setLb(i => (i! - 1 + GALLERY.length) % GALLERY.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [lb])

  // ── Anfrage: Package-Weiche ──
  const ad = +f.ad || 0, ch = +f.ch || 0
  const baseId = ORDER[req.base] as HrRouteKey | undefined // 0..3 = Revier, 4 = "Bitte beraten"
  const pkgHref = baseId ? pkgPath(baseId) : undefined
  const why = ((): string | null => { // null = Package passt; sonst Grund, warum individuell angefragt werden darf
    if (!pkgHref) return 'kein'
    const n = ad + ch
    if (req.crew === 2) return t.why2.noSkipper
    if (req.crew === 1) return t.why2.hostess
    if (req.crew === 3) return t.why2.cabin
    if (req.type === 2) return t.why2.motor
    if (req.dur !== 0) return t.why2.dur(req.dur === 3 ? t.why2.flexible : t.opts.dur[req.dur])
    if (n > 0 && n < 4) return t.why2.few(n)
    return null
  })()
  const isPkg = !why
  const hint = isPkg ? t.pkgHint : (pkgHref && why !== 'kein' ? why : t.hints[req.base])
  const showCabin = req.crew === 3 || req.base === 3

  const fmtDate = (d: string) => (d ? new Date(`${d}T12:00`).toLocaleDateString(t.dateLoc, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }) : t.sumOpen)
  const sumRows: [string, string][] = [
    [t.sumKeys[0], t.opts.base[req.base]],
    [t.sumKeys[1], t.opts.type[req.type]],
    [t.sumKeys[2], t.opts.crew[req.crew]],
    [t.sumKeys[3], fmtDate(f.date)],
    [t.sumKeys[4], t.opts.dur[req.dur]],
    [t.sumKeys[5], `${ad} ${t.sumAd}${ch ? `, ${ch} ${t.sumCh}` : ''}`],
  ]

  const submit = async () => {
    const badNow: string[] = []
    if (f.name.trim().length < 3) badNow.push('name')
    if (!/^\S+@\S+\.\S+$/.test(f.mail.trim())) badNow.push('mail')
    if (!f.date || f.date < dMin || f.date > dMax) badNow.push('date')
    if (!(+f.ad >= 1)) badNow.push('ad')
    setBad(badNow)
    if (badNow.length) { setErr(t.errFields); document.getElementById(`kr-f-${badNow[0]}`)?.focus(); return }
    if (!agb) { setErr(t.errAgb); return }
    setErr('')
    setSending(true)
    // Das Formular geht ans deutschsprachige Team: Werte immer deutsch, plus Sprache der Seite
    const ok = await sendForm('kroatien-anfrage', {
      revier: DE.opts.base[req.base],
      yachtTyp: DE.opts.type[req.type],
      crew: DE.opts.crew[req.crew],
      anreise: f.date,
      reisedauer: DE.opts.dur[req.dur],
      erwachsene: f.ad,
      kinder: f.ch || '0',
      name: f.name.trim(),
      email: f.mail.trim(),
      telefon: f.tel.trim(),
      nachricht: f.msg.trim(),
      sprache: lang,
    })
    setSending(false)
    if (ok) { setDone({ name: f.name.trim().split(' ')[0], baseIdx: req.base }); document.getElementById('anfrage')?.scrollIntoView() }
    else setErr(t.errSend)
  }

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: t.tdSchemaName,
      description: t.tdSchemaDesc,
      url: pageUrl,
      image: [`${base}${IMG}/hr-hero.jpg`, `${base}${IMG}/hr-korcula.jpg`, `${base}${IMG}/hr-kornati.jpg`],
      touristType: t.tdTourist,
      includesAttraction: t.attractions.map(name => ({ '@type': 'TouristAttraction', name })),
      provider: { '@type': 'TravelAgency', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/`, telephone: '+43 1 997 15 82', email: en ? 'office@yacht-holiday.net' : 'info@yacht-urlaub.net' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.breadAll, item: destUrl },
        { '@type': 'ListItem', position: 2, name: t.crumbHere, item: pageUrl },
      ],
    },
  ]

  const waHref = `${WA}?text=${encodeURIComponent(t.waText)}`
  const chipRow = (key: 'base' | 'type' | 'crew', list: string[], style?: CSSProperties) => (
    <div className="kr-chips" style={style}>
      {list.map((o, i) => (
        <button key={o} type="button" className="kr-chip" aria-pressed={req[key] === i} onClick={() => setReq(q => ({ ...q, [key]: i }))}>{o}</button>
      ))}
    </div>
  )
  // FAQ-Antwort: Wort "Kabinenangeboten" / "cabin offers" als Link
  const faqAnswer = (a: string): ReactNode => {
    const i = a.indexOf(t.faqCabinWord)
    if (i < 0) return a
    return <>{a.slice(0, i)}<Link to={t.cabinPath}>{t.faqCabinWord}</Link>{a.slice(i + t.faqCabinWord.length)}</>
  }
  const r = cur === 'all' ? null : t.routes[cur]
  const air = cur === 'all' ? null : ROUTE_AIR[cur]

  return (
    <main className="kr" style={{ paddingTop: '72px' }}>
      <SEO title={t.seoTitle} description={t.seoDesc} image={`${IMG}/hr-hero.jpg`} schema={schema} />

      {/* Hero */}
      <section className="kr-hero" id="top">
        <img className="kr-scene" src={`${IMG}/hr-hero.jpg`} alt={t.heroAlt} fetchPriority="high" width={1600} height={899} />
        <RevierVideo id="kroatien" />
        <div className="container kr-hero-in">
          <p className="kr-crumbs"><Link to={t.destPath}>{t.crumbDest}</Link> › {t.crumbHere}</p>
          <div className="kr-badges"><span className="kr-badge">{t.badge}</span></div>
          <p className="kr-eyebrow">{t.eyebrow}</p>
          <h1>{t.h1}</h1>
          <p className="kr-lead">{t.lead}</p>
          <div className="kr-ctas">
            <a className="btn btn-gold" href="#anfrage">{t.ctaOffer}</a>
            <a className="btn kr-ghost" href="#routen">{t.ctaRoutes}</a>
          </div>
        </div>
      </section>

      {/* Buchbare Packages in Kroatien gleich oben, sonst findet sie niemand (Wunsch Sebastian Bauer, 29.12.2026) */}
      <div id="packages"><PackagesGrid land={{ de: 'Kroatien', en: 'Croatia' }} /></div>

      {/* Warum Kroatien + Reisedaten */}
      <section className="kr-band">
        <div className="container kr-two">
          <div>
            <p className="kr-kick">{t.whyKick}</p>
            <h2>{t.whyH2}</h2>
            <p className="kr-intro">{t.whyIntro}</p>
            <div className="kr-why">
              {t.why.map(([h, p], i) => (
                <div key={h}><svg viewBox="0 0 24 24" aria-hidden="true">{WHY_ICONS[i]}</svg><span><b>{h}</b><p>{p}</p></span></div>
              ))}
            </div>
            <p className="kr-answer">{rich(t.answer)}</p>
          </div>
          <aside className="kr-side" aria-label={t.sideH}>
            <h3>{t.sideH}</h3>
            <table><tbody>{t.side.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
            <a className="btn btn-gold" href="#anfrage">{t.sideBtn}</a>
          </aside>
        </div>
      </section>

      {/* Ausgangshaefen */}
      <section className="kr-band gray" id="basen">
        <div className="container">
          <p className="kr-kick">{t.basesKick}</p>
          <h2>{t.basesH2}</h2>
          <p className="kr-intro">{t.basesIntro}</p>
          <div className="kr-bases">
            {t.bases.map(b => {
              const href = b.id === 'dubrovnik' ? t.dubrovnikPath : pkgPath(b.id)
              return (
                <article className="kr-bc" key={b.id}>
                  <div className="kr-ph"><img src={`${IMG}/${b.img}.jpg`} alt={b.alt} loading="lazy" width={720} height={405} /><b>{b.name}</b></div>
                  <div className="bd">
                    <p className="tag">{b.tag}</p><p style={{ fontSize: '.95rem' }}>{b.text}</p>
                    <ul><li><b>{t.baseLabels[0]}</b>{b.air}</li><li><b>{t.baseLabels[1]}</b>{b.best}</li><li><b>{t.baseLabels[2]}</b>{b.hi}</li><li><b>{t.baseLabels[3]}</b>{b.price}</li></ul>
                    <div className="row">
                      <button className="btn btn-navy" type="button" onClick={() => showRoute(b.id, true)}>{t.baseBtn}</button>
                      {href && b.lk && <Link className="lk" to={href}>{b.lk}</Link>}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Routen */}
      <section className="kr-band" id="routen">
        <div className="container">
          <p className="kr-kick">{t.routesKick}</p>
          <h2>{t.routesH2}</h2>
          <p className="kr-intro">{t.routesIntro}</p>
          <div className="kr-tabs" role="tablist" aria-label={t.tabsLabel} onKeyDown={onTabKey}>
            {TABS.map(k => (
              <button key={k} className="kr-tab" role="tab" type="button" id={`kr-t-${k}`} aria-selected={cur === k} aria-controls="kr-route" tabIndex={cur === k ? 0 : -1} onClick={() => showRoute(k)}>
                {k === 'all' ? t.tabAll[0] : t.routes[k].tab}<small>{k === 'all' ? t.tabAll[1] : t.routes[k].sub}</small>
              </button>
            ))}
          </div>
          <figure className="kr-mapbox">
            <div className="kr-mapwrap">
              <button className="btn btn-navy kr-zoomout" type="button" hidden={cur === 'all'} onClick={() => showRoute('all')}>{t.zoomOut}</button>
              <div ref={mapBox} onClick={onMapClick} onKeyDown={onMapKey} dangerouslySetInnerHTML={mapHtml} />
            </div>
            <div className="kr-legend2">
              <span><svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="21" fill="#e3b83a" /><g fill="none" stroke="#2b2b2b" strokeWidth="3.6" strokeLinecap="round" transform="scale(.58)"><circle cx="0" cy="-17" r="6" /><path d="M0 -11V20M-11 -3H11M-19 5Q-17 21 0 21Q17 21 19 5" /></g></svg>{t.legend[0]}</span>
              <span><i className="dot" />{t.legend[1]}</span>
              <span><i className="ln" style={{ background: '#e3b83a' }} />{t.legend[2]}</span>
              <span><i className="ln dash" />{t.legend[3]}</span>
              <span><svg viewBox="-12 -12 24 24" aria-hidden="true"><g transform="scale(.024) translate(-480 -480)"><rect x="0" y="0" width="960" height="960" rx="70" fill="#fff" /><rect x="20" y="20" width="920" height="920" rx="50" fill="#174a89" /><path fill="#fff" d="M422 104H466L457 350H338ZM494 104H538L622 350H503ZM105 378H855V408H776V451H704V408H256V451H184V408H105ZM302 451H452L437 855H162ZM508 451H658L797 855H523Z" /></g></svg>{t.legend[4]}</span>
              <span><svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0 -18L4 -6L18 2V6L4 2L3 12L8 16V18L0 16L-8 18V16L-3 12L-4 2L-18 6V2L-4 -6Z" fill="#2b2b2b" /></svg>{t.legend[5]}</span>
            </div>
            <figcaption>{t.mapCap}</figcaption>
          </figure>
          <div id="kr-route" role="tabpanel" aria-live="polite">
            {!r || cur === 'all' ? (
              <div className="kr-ovgrid">
                {ORDER.map(k => (
                  <button key={k} className="kr-ovc" type="button" onClick={() => showRoute(k, true)}>
                    <em>{t.routes[k].tab} · {t.routes[k].sm}</em><b>{t.routes[k].sub}</b><span>{t.routes[k].title}</span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="kr-rhead">
                  <div>
                    <p className="kr-kick">{r.tab} · {t.nights7} · {r.sm}</p>
                    <h3>{r.title}</h3><p>{r.intro}</p>
                    <div className="kr-facts">
                      <span>{t.changeDay}</span><span>{r.sm}</span>
                      {r.kabine ? <span className="hi">{t.alsoCabin}</span> : null}
                      {!r.kabine && pkgPath(cur) ? <span className="hi">{t.pkgFrom.replace('{REVIER}', pkgPrice(lang, cur))}</span> : null}
                    </div>
                  </div>
                  <img src={`${IMG}/${r.img}.jpg`} alt={r.alt} loading="lazy" width={1200} height={675} />
                </div>
                <ol className="kr-days" onMouseOver={hover}>
                  {r.days.map((d, i) => (
                    <li key={`${cur}-${i}`} className={d[4] ? 'hi' : ''} data-s={d[5] || ''}>
                      <p className="d">{d[0]}<span>{d[1]}</span></p><h3>{d[2]}</h3><p>{d[3]}</p>
                    </li>
                  ))}
                </ol>
                <p className="kr-routenote">{t.routeNote}</p>
                <div className="kr-ext">
                  <div><p className="kr-kick gold" style={{ margin: 0 }}>{r.tip[0]}</p><h3>{r.tip[1]}</h3><p>{r.tip[2]}</p></div>
                  <div className="kr-extbtns">
                    {(cur === 'dubrovnik' ? t.dubrovnikPath : pkgPath(cur)) && <Link className="btn kr-ghost" to={(cur === 'dubrovnik' ? t.dubrovnikPath : pkgPath(cur)) as string}>{r.linkLabel}</Link>}
                    <a className="btn btn-gold" href="#anfrage" onClick={() => askRoute(cur)}>{t.askRoute}</a>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Erlebnisse */}
      <section className="kr-band gray" id="erlebnisse">
        <div className="container">
          <p className="kr-kick">{t.expKick}</p>
          <h2>{t.expH2}</h2>
          <p className="kr-intro">{t.expIntro}</p>
          <div className="kr-tiles">
            {t.tiles.map(([img, alt, h, p]) => (
              <div className="kr-tile" key={h}><img src={`${IMG}/${img}.jpg`} alt={alt} loading="lazy" width={720} height={405} /><div><h3>{h}</h3><p>{p}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Galerie */}
      <section className="kr-band" id="galerie">
        <div className="container">
          <p className="kr-kick">{t.galKick}</p>
          <h2>{t.galH2}</h2>
          <p className="kr-intro">{t.galIntro}</p>
          <div className="kr-gal">
            {GALLERY.map(([img, wide], i) => (
              <button type="button" key={img} className={wide ? 'w' : ''} aria-label={`${t.galOpen}: ${t.gal[i]}`} onClick={() => setLb(i)}>
                <img src={`${IMG}/${img}-s.jpg`} alt={t.gal[i]} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reisezeit */}
      <section className="kr-band gray" id="reisezeit">
        <div className="container">
          <p className="kr-kick">{t.climKick}</p>
          <h2>{t.climH2}</h2>
          <p className="kr-intro">{rich(t.climIntro)}</p>
          <div className="kr-climwrap">
            <table className="kr-clim">
              <thead><tr>{t.climHead.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {t.climate.map(([m, txt], i) => (
                  <tr key={m} className={CLIMATE[i][2] ? 'top' : ''}>
                    <td><b>{m}</b></td>
                    <td><span className="bar" style={{ width: (CLIMATE[i][0] - 14) * 4 }} />{CLIMATE[i][0]} °C</td>
                    <td><span className="bar" style={{ width: (CLIMATE[i][1] - 13) * 5 }} />{CLIMATE[i][1]} °C</td>
                    <td>{txt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="kr-note2">{t.climNote}</p>
        </div>
      </section>

      {/* Anfrage */}
      <section className="kr-band" id="anfrage">
        <div className="container">
          <p className="kr-kick">{t.reqKick}</p>
          <h2>{t.reqH2}</h2>
          <p className="kr-intro">{t.reqIntro}</p>
          {done ? (
            <div className="kr-done" role="status">
              <h3>{t.doneH(done.name)}</h3>
              <p>{t.doneP(t.doneWhat[done.baseIdx])}</p>
              <div className="kr-row">
                <a className="btn kr-wa" href={waHref} target="_blank" rel="noopener noreferrer">{t.waBtn}</a>
                <button className="btn btn-navy" type="button" onClick={() => { setDone(null); setAgb(false) }}>{t.doneNew}</button>
              </div>
            </div>
          ) : (
            <div className="kr-req">
              <form data-form-name="kroatien-anfrage" noValidate onSubmit={e => { e.preventDefault(); if (!isPkg) submit() }}>
                <div className="kr-card"><h3>{t.step[0]}</h3>{chipRow('base', t.opts.base)}
                  <p className="kr-hint">{hint}{showCabin && <> <Link to={t.cabinPath} target="_blank" rel="noopener">{t.cabinLink}</Link></>}</p></div>
                <div className="kr-card"><h3>{t.step[1]}</h3>{chipRow('type', t.opts.type, { marginBottom: 12 })}{chipRow('crew', t.opts.crew)}</div>
                {isPkg && pkgHref && baseId && (
                  <div className="kr-pkg">
                    <span className="kr-badge">{t.pkgBadge}</span>
                    <h3>{t.pkgNames[req.base]}: {t.pkgFrom.replace('Package ', '').replace('{REVIER}', pkgPrice(lang, baseId))}</h3>
                    <p>{t.pkgIntro}</p>
                    <ul>{t.pkgList(t.pkgRoutes[req.base]).map(x => <li key={x}>{x}</li>)}</ul>
                    <div className="kr-row">
                      <Link className="btn btn-gold" to={pkgHref} target="_blank" rel="noopener">{t.pkgBtn1}</Link>
                      <Link className="btn btn-navy" to={pkgHref} target="_blank" rel="noopener">{t.pkgBtn2}</Link>
                    </div>
                    <p className="why2"><b>{t.pkgWhy[0]}</b>{t.pkgWhy[1]}</p>
                  </div>
                )}
                <div className="kr-card"><h3>{t.step[2]}</h3>
                  <div className="kr-formgrid">
                    <label className="kr-f">{t.fArr}<input id="kr-f-date" className="kr-inp" type="date" min={dMin} max={dMax} required aria-invalid={bad.includes('date') || undefined} value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></label>
                    <label className="kr-f">{t.fDur}<select className="kr-inp" value={req.dur} onChange={e => setReq({ ...req, dur: +e.target.value })}>{t.opts.dur.map((o, i) => <option key={o} value={i}>{o}</option>)}</select></label>
                    <label className="kr-f">{t.fAd}<input id="kr-f-ad" className="kr-inp" type="number" min={1} max={12} required aria-invalid={bad.includes('ad') || undefined} value={f.ad} onChange={e => setF({ ...f, ad: e.target.value })} /></label>
                    <label className="kr-f">{t.fCh}<input className="kr-inp" type="number" min={0} max={10} value={f.ch} onChange={e => setF({ ...f, ch: e.target.value })} /></label>
                  </div></div>
                {!isPkg && (
                  <div className="kr-card"><h3>{t.step[3]}</h3>
                    <div className="kr-formgrid">
                      <label className="kr-f">{t.fName}<input id="kr-f-name" className="kr-inp" autoComplete="name" required aria-invalid={bad.includes('name') || undefined} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
                      <label className="kr-f">{t.fMail}<input id="kr-f-mail" className="kr-inp" type="email" autoComplete="email" required aria-invalid={bad.includes('mail') || undefined} value={f.mail} onChange={e => setF({ ...f, mail: e.target.value })} /></label>
                      <label className="kr-f">{t.fTel}<input className="kr-inp" type="tel" autoComplete="tel" value={f.tel} onChange={e => setF({ ...f, tel: e.target.value })} /></label>
                    </div>
                    <label className="kr-f" style={{ marginTop: 14 }}>{t.fMsg}<textarea className="kr-inp" rows={3} placeholder={t.fMsgPh} value={f.msg} onChange={e => setF({ ...f, msg: e.target.value })} /></label>
                    <RecaptchaHinweis />
                  </div>
                )}
              </form>
              <aside className="kr-side2" aria-live="polite">
                <h3>{t.sumH}</h3>
                <dl>{sumRows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <ul>{t.sumList.map(x => <li key={x}>{x}</li>)}</ul>
                {isPkg && pkgHref ? (
                  <>
                    <Link className="btn btn-gold" to={pkgHref} target="_blank" rel="noopener">{t.pkgBtn1}</Link>
                    <p className="note">{t.pkgSide}</p>
                  </>
                ) : (
                  <>
                    <label className="chk"><input type="checkbox" checked={agb} onChange={e => setAgb(e.target.checked)} /><span>{t.agbA} <Link to={t.agbPath}>{t.agbLink}</Link>.</span></label>
                    {err && <p className="kr-err" role="alert">{err}</p>}
                    <button className="btn btn-gold" type="button" disabled={sending} onClick={submit}>{sending ? t.sending : t.submit}</button>
                    <p className="note">{t.note24}</p>
                  </>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Anreise */}
      <section className="kr-band gray" id="anreise">
        <div className="container">
          <p className="kr-kick">{t.travKick}</p>
          <h2>{t.travH2}</h2>
          <p className="kr-intro">{t.travIntro}</p>
          <p className="kr-airnote" aria-live="polite">{rich(t.airNotes[cur])}{cur !== 'all' && <> <a href="#routen">{t.changeRoute}</a></>}</p>
          <div className="kr-trav">
            {t.trav.map(([id, h, p, s], i) => {
              const top = air === id
              return (
                <div key={id} className={top ? 'top' : ''} style={{ order: top ? -1 : i }}>
                  {top && <span className="kr-badge">{t.airFit}</span>}
                  <h3>{h}</h3><p>{p}</p><small>{s}</small>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="kr-band" id="faq">
        <div className="container" style={{ maxWidth: 900 }}>
          <p className="kr-kick">FAQ</p>
          <h2 style={{ marginBottom: '1.4rem' }}>{t.faqH}</h2>
          {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{faqAnswer(a)}</p></details>)}
        </div>
      </section>

      {/* Beratung */}
      <section className="kr-band gray" id="beratung">
        <div className="container">
          <div className="kr-cta">
            <div><p className="kr-kick gold">{t.ctaKick}</p><h2>{t.ctaH2}</h2><p>{t.ctaText}</p></div>
            <div className="act">
              <a className="btn btn-gold" href="#anfrage">{t.ctaBtn}</a>
              <a className="btn kr-wa" href={waHref} target="_blank" rel="noopener noreferrer">{t.ctaWa}</a>
              <small>{t.ctaPhone}</small>
            </div>
          </div>
          <p className="kr-credits">{t.credits}</p>
        </div>
      </section>

      {/* Lightbox */}
      {lb !== null && (
        <div className="kr-lb" role="dialog" aria-modal="true" aria-label={t.lbLabel} onClick={e => { if (e.target === e.currentTarget) setLb(null) }}>
          <button className="btn btn-navy x" type="button" aria-label={t.lbClose} onClick={() => setLb(null)} autoFocus>✕</button>
          <button className="btn btn-navy nv pv" type="button" aria-label={t.lbPrev} onClick={() => setLb((lb - 1 + GALLERY.length) % GALLERY.length)}>‹</button>
          <img src={`${IMG}/${GALLERY[lb][0]}.jpg`} alt={t.gal[lb]} />
          <p>{t.gal[lb]}</p>
          <button className="btn btn-navy nv nx" type="button" aria-label={t.lbNext} onClick={() => setLb((lb + 1) % GALLERY.length)}>›</button>
        </div>
      )}

      <style>{CSS}</style>
    </main>
  )
}

// Stile der Seite (Praefix kr-), aus dem Artefakt uebernommen; Farben/Buttons kommen aus index.css
const CSS = `
.kr{--navy:#071b2f;--navy2:#0f2d47;--navy3:#0d1e2e;--blue:#0275b2;--blue2:#0369a1;--sky:#0ea5e9;--pale:#e0f2fe;--gold:#f59e0b;--gold2:#fbbf24;--g1:#f4f7fa;--g2:#e2e8f0;--ink:#1e293b;--mut:#64748b;--wa:#25d366;color:var(--ink)}
.kr [id]{scroll-margin-top:90px}
.kr a:not(.btn){color:var(--blue)}
.kr h1,.kr h2,.kr h3,.kr p{margin:0}
.kr-hero{position:relative;color:#fff;background:var(--navy);overflow:hidden;min-height:min(78vh,700px);display:flex;align-items:flex-end}
.kr-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.kr-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,.2) 20%,rgba(7,27,47,.55) 55%,rgba(7,27,47,.9))}
.kr-hero-in{position:relative;z-index:2;padding-bottom:56px;padding-top:96px;width:100%}
.kr-crumbs{font-size:12.8px;color:#fff;margin-bottom:14px!important;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.kr .kr-crumbs a{color:inherit;text-decoration:none}
.kr .kr-crumbs a:hover{text-decoration:underline}
.kr-badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.kr-badge{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:3px;background:var(--gold);color:var(--navy)}
.kr-eyebrow{font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.kr-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(34px,5.2vw,58px);line-height:1.05;margin:10px 0 14px;max-width:820px;text-wrap:balance;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.kr-lead{font-size:clamp(17px,1.6vw,20px);max-width:660px;color:rgba(255,255,255,.92);text-shadow:0 2px 14px rgba(0,0,0,.35)}
.kr-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.kr .btn.kr-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
.kr .btn.kr-wa{background:var(--wa);color:var(--navy);box-shadow:none}
.kr-band{padding:clamp(40px,5vw,72px) 0}
.kr-band.gray{background:var(--g1)}
.kr-kick{font-size:13.6px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--blue);margin-bottom:6px!important}
.kr-kick.gold{color:var(--gold2)}
.kr h2{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:10px!important;text-wrap:balance}
.kr-intro{max-width:720px;margin-bottom:28px!important;color:#334155}
.kr-two{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
@media(max-width:960px){.kr-two{grid-template-columns:minmax(0,1fr)}}
.kr-why{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px}
.kr-why>div{display:flex;gap:14px}
.kr-why svg{flex:none;width:44px;height:44px;padding:11px;border-radius:50%;background:var(--navy);stroke:var(--gold);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.kr-why b{display:block;color:var(--navy)}
.kr-why p{font-size:15px}
.kr-answer{margin-top:26px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:16px 20px;font-size:15.5px}
.kr-answer b{color:var(--navy)}
.kr-side{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px}
@media(max-width:960px){.kr-side{position:static}}
.kr-side h3{font-size:17.6px;margin-bottom:12px!important;color:#fff}
.kr-side table{width:100%;border-collapse:collapse;font-size:14px}
.kr-side td{padding:8px 0;border-top:1px solid rgba(255,255,255,.12);vertical-align:top}
.kr-side td:first-child{color:rgba(255,255,255,.65);width:42%;padding-right:8px}
.kr-side .btn{width:100%;margin-top:18px}
.kr-bases{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:20px}
.kr-bc{background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden;display:flex;flex-direction:column}
.kr-ph{position:relative;aspect-ratio:16/10;background:linear-gradient(180deg,#0f2d47,#0275b2 70%,#0ea5e9);overflow:hidden}
.kr-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.kr-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(7,27,47,.7))}
.kr-ph b{position:absolute;left:16px;bottom:12px;z-index:2;color:#fff;font-size:24px;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.kr-bc .bd{padding:18px 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.kr-bc .tag{font-weight:700;color:var(--blue);font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.kr-bc ul{list-style:none;margin:0;padding:10px 0;border-top:1px solid var(--g2);border-bottom:1px solid var(--g2);display:grid;gap:5px;font-size:14.5px}
.kr-bc li b{color:var(--navy);display:inline-block;min-width:92px}
.kr-bc .btn{margin-top:auto;align-self:flex-start}
.kr-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.kr-tab{font:700 13px/1.2 "DM Sans","DM Sans Fallback",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 18px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px;text-align:left}
.kr-tab small{display:block;font-weight:500;text-transform:none;letter-spacing:0;color:var(--mut);font-size:12.5px;margin-top:2px}
.kr-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.kr-tab[aria-selected=true] small{color:rgba(255,255,255,.7)}
.kr-legend2{display:flex;flex-wrap:wrap;gap:6px 18px;background:#eeebe6;padding:12px 16px;border-radius:0 0 4px 4px;font-style:italic;font-size:14px;color:#555;box-shadow:0 2px 12px rgba(0,0,0,.1)}
.kr-legend2 span{display:inline-flex;align-items:center;gap:7px}
.kr-legend2 svg{width:24px;height:24px}
.kr-legend2 .dot{width:11px;height:11px;border-radius:50%;background:#0b5ea8;display:inline-block}
.kr-legend2 .ln{width:30px;height:4px;border-radius:2px;display:inline-block}
.kr-legend2 .dash{background:repeating-linear-gradient(90deg,#e3b83a 0 8px,transparent 8px 13px)}
.kr-rhead{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:26px;align-items:start;margin-bottom:24px}
@media(max-width:860px){.kr-rhead{grid-template-columns:minmax(0,1fr)}}
.kr-rhead img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:3px;display:block}
.kr-rhead h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:24px;color:var(--navy);line-height:1.2;margin:4px 0 8px!important}
.kr-facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.kr-facts span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:4px 10px;color:var(--navy)}
.kr-facts span.warn{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.kr-days{list-style:none;margin:0 0 0 14px;padding:0;border-left:3px solid #f5c330;max-width:820px}
.kr-days li{position:relative;padding:0 0 26px 30px}
.kr-days li::before{content:"";position:absolute;left:-10px;top:3px;width:12px;height:12px;border-radius:50%;background:#0b5ea8;border:3px solid #fff;box-shadow:0 0 0 1px #0b5ea8}
.kr-days .d{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.kr-days .d span{color:var(--mut);font-weight:600;letter-spacing:0;text-transform:none;margin-left:8px}
.kr-days h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:16.8px;color:var(--navy);margin:2px 0 4px!important}
.kr-days p{font-size:14.9px;line-height:1.75;color:#444}
.kr-days li.hi h3::after{content:"Highlight";margin-left:8px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:2px}
.kr-ext{margin-top:28px;background:var(--navy);color:#fff;border-radius:3px;padding:24px 28px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}
.kr-ext>div{flex:1 1 360px}
.kr-ext h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:21px;margin:4px 0 6px!important;color:#fff}
.kr-ext p{color:rgba(255,255,255,.88)}
.kr-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}
.kr-tile{position:relative;border-radius:3px;overflow:hidden;min-height:300px;display:flex;align-items:flex-end;color:#fff;background:var(--navy)}
.kr-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.kr-tile:hover img{transform:scale(1.04)}
.kr-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,0) 30%,rgba(7,27,47,.9))}
.kr-tile div{position:relative;z-index:2;padding:20px 22px}
.kr-tile h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;margin-bottom:4px!important;color:#fff}
.kr-tile p{font-size:15px;color:rgba(255,255,255,.92)}
.kr-lb{position:fixed;inset:0;z-index:1000;background:rgba(7,27,47,.94);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px}
.kr-lb img{max-width:min(1400px,100%);max-height:82vh;object-fit:contain;border-radius:3px}
.kr-lb p{color:rgba(255,255,255,.88);font-size:14px;text-align:center}
.kr-lb .x{position:absolute;top:14px;right:16px}
.kr-lb .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;padding:0}
.kr-lb .pv{left:12px}.kr-lb .nx{right:12px}
.kr-climwrap{overflow-x:auto}
.kr-clim{width:100%;border-collapse:collapse;font-size:14.5px;background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden}
.kr-clim th,.kr-clim td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--g2)}
.kr-clim th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.kr-clim tr.top td:first-child::after{content:"Top";margin-left:8px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:1px}
@media(max-width:600px){.kr-clim .bar{display:none!important}.kr-clim th,.kr-clim td{padding:9px 6px!important;font-size:13px;overflow-wrap:anywhere;hyphens:auto}.kr-clim th{font-size:11px!important;letter-spacing:0!important;text-transform:none!important}}
.kr-clim .bar{display:inline-block;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--sky),var(--blue));vertical-align:middle;margin-right:8px}
.kr-note2{font-size:13px;color:var(--mut);margin-top:10px!important}
.kr-req{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start}
@media(max-width:960px){.kr-req{grid-template-columns:minmax(0,1fr)}}
.kr-card{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;margin-bottom:18px}
.kr-card h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy);margin-bottom:10px!important}
.kr-chips{display:flex;flex-wrap:wrap;gap:8px}
.kr-chip{font:inherit;font-size:14.5px;padding:10px 14px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px}
.kr-chip[aria-pressed=true]{border-color:var(--navy);background:var(--navy);color:#fff}
.kr-owhint{margin-top:12px!important;background:#fff4dc;border-left:4px solid #e3b83a;border-radius:3px;padding:10px 14px;font-size:14px;color:#5a3f00}
.kr-formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
.kr-f{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600;color:var(--navy)}
.kr-inp{font:inherit;font-size:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:3px;color:var(--ink);background:#fff;width:100%}
.kr-inp[aria-invalid=true]{border-color:#dc2626}
.kr-err{font-size:13.6px;color:#fecaca;font-weight:600;background:rgba(220,38,38,.18);padding:8px 10px;border-radius:3px}
.kr-side2{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px;display:flex;flex-direction:column;gap:14px}
@media(max-width:960px){.kr-side2{position:static}}
.kr-side2 h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:#fff}
.kr-side2 dl{margin:0;display:grid;gap:7px;font-size:14.5px;border-top:1px solid rgba(255,255,255,.18);padding-top:14px}
.kr-side2 dl div{display:flex;justify-content:space-between;gap:12px}
.kr-side2 dt{color:rgba(255,255,255,.65)}
.kr-side2 dd{margin:0;text-align:right;font-weight:600}
.kr-side2 ul{margin:0;padding-left:18px;font-size:13px;color:rgba(255,255,255,.82);display:grid;gap:3px}
.kr-side2 .chk{display:flex;gap:10px;font-size:13px;color:rgba(255,255,255,.92);cursor:pointer;align-items:flex-start}
.kr-side2 .chk input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--gold)}
.kr-side2 .chk a{color:#fff!important}
.kr-side2 .note{font-size:12.8px;color:rgba(255,255,255,.7);text-align:center}
.kr-side2 .btn:disabled{background:#94a3b8;box-shadow:none;cursor:not-allowed}
.kr-done{background:#fff;border:2px solid var(--navy);border-radius:3px;padding:32px;display:flex;flex-direction:column;gap:14px;max-width:820px}
.kr-done h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:26px;color:var(--navy)}
.kr-row{display:flex;gap:12px;flex-wrap:wrap}
.kr-airnote{margin:-6px 0 18px!important;padding:10px 14px;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;font-size:15px}
.kr .kr-airnote a{font-weight:600}
.kr-trav{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}
.kr-trav>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;display:flex;flex-direction:column;gap:8px;transition:border-color .3s,box-shadow .3s}
.kr-trav>div.top{border:2px solid var(--blue);box-shadow:0 6px 20px rgba(2,117,178,.15)}
.kr-trav h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:var(--navy)}
.kr-trav small{font-size:13px;color:var(--mut)}
.kr-trav .kr-badge{align-self:flex-start}
.kr details{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:16px 20px;margin-bottom:10px}
.kr summary{font-weight:700;color:var(--navy);cursor:pointer}
.kr details p{margin-top:10px!important}
.kr-cta{background:var(--navy);color:#fff;border-radius:3px;padding:clamp(26px,4vw,44px);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
.kr-cta h2{color:#fff}
.kr-cta p{color:rgba(255,255,255,.9);max-width:620px}
.kr-cta>div:first-child{flex:1 1 420px}
.kr-cta .act{display:flex;flex-direction:column;gap:10px}
.kr-cta .act small{font-size:13px;color:rgba(255,255,255,.75);text-align:center}
.kr-credits{margin-top:18px!important;font-size:12px;color:var(--mut)}
@media(prefers-reduced-motion:reduce){.kr *{scroll-behavior:auto}}
.kr [hidden]{display:none!important}
.kr-tabs{flex-wrap:wrap}
@media(max-width:600px){.kr-tabs{flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.kr-tab{flex:none;scroll-snap-align:start}}
.kr-mapbox{margin:0 0 30px}
.kr-mapwrap{position:relative}
.kr-zoomout{position:absolute;right:12px;top:12px;z-index:3;padding:9px 14px;font-size:11.5px;min-height:38px}
.kr-mapbox svg{width:100%;height:auto;aspect-ratio:3/2;display:block;border-radius:4px 4px 0 0;background:#58a8dc;touch-action:pan-y}
@media(max-width:600px){.kr-mapbox svg{aspect-ratio:4/5}}
.kr-mapbox svg .z{transform:scale(var(--k,1))}
@media(max-width:600px){.kr-mapbox svg .compass,.kr-mapbox svg .deco,.kr-mapbox svg .isl,.kr-mapbox svg .wreck text,.kr-mapbox svg .msign{display:none}}
.kr-mapbox svg .road{fill:none;stroke:#f2c230;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.kr-mapbox svg .rp{stroke:#fff;stroke-opacity:.55;stroke-width:2.2;stroke-dasharray:2 7;fill:none;stroke-linecap:round;stroke-linejoin:round;transition:stroke .3s}
.kr-mapbox svg .rp.on{stroke:#e3b83a;stroke-opacity:1;stroke-width:5;stroke-dasharray:none}
.kr-mapbox svg .rp.ov{stroke:#e3b83a;stroke-opacity:.95;stroke-width:3.2;stroke-dasharray:none}
.kr-mapbox svg.ov .nov{display:none}
.kr-mapbox svg .dolph,.kr-mapbox svg .wreck{opacity:0;transition:opacity .3s;pointer-events:none}
.kr-mapbox svg .dolph.on,.kr-mapbox svg .wreck.on{opacity:1}
.kr-mapbox svg .ex{fill:none;stroke:#e3b83a;stroke-width:3.5;stroke-dasharray:9 7;stroke-linecap:round;opacity:0;transition:opacity .3s}
.kr-mapbox svg .ex.on{opacity:.95}
.kr-mapbox svg .st,.kr-mapbox svg .base{transition:opacity .3s}
.kr-mapbox svg .st{opacity:0}
.kr-mapbox svg .st.on{opacity:1}
.kr-mapbox svg .st.hl circle{r:8}
.kr-mapbox svg .base{opacity:.6}
.kr-mapbox svg .base.on{opacity:1}
.kr-mapbox svg .base{cursor:pointer;outline:none}
.kr-mapbox svg .anc{transition:transform .18s}
.kr-mapbox svg .base:hover .anc,.kr-mapbox svg .base:focus-visible .anc{transform:scale(1.25)}
.kr-mapbox svg .base:focus-visible .anc>circle{stroke:#0b5ea8;stroke-width:4}
.kr-mapbox svg .st,.kr-mapbox svg .air{pointer-events:none}
@media(prefers-reduced-motion:reduce){.kr-mapbox svg .anc{transition:none}}
.kr-mapbox figcaption{font-size:12.8px;color:var(--mut);margin-top:8px;text-align:center}
.kr-tab{min-width:0}
.kr-facts span.hi{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.kr-routenote{font-size:13.5px;color:var(--mut);margin:-6px 0 0 14px!important}
.kr-extbtns{flex:0 1 auto!important;display:flex;gap:10px;flex-wrap:wrap}
.kr-ovgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
@media(max-width:560px){.kr-ovgrid{grid-template-columns:minmax(0,1fr)}}
.kr-ovc{background:#fff;border:2px solid var(--g2);border-radius:3px;padding:18px;cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:6px}
.kr-ovc:hover{border-color:var(--blue)}
.kr-ovc b{color:var(--navy);font-size:17px}
.kr-ovc span{font-size:14.5px;color:#444}
.kr-ovc em{font-style:normal;font-size:13px;font-weight:700;color:var(--blue)}
.kr-bc .row{margin-top:auto;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.kr-bc .row .btn{padding:12px 16px;margin-top:0}
.kr-bc .row a.lk{font-size:14px;font-weight:600}
.kr-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:150px;grid-auto-flow:dense;gap:10px}
@media(min-width:700px){.kr-gal{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:170px}}
@media(min-width:1000px){.kr-gal{grid-template-columns:repeat(4,minmax(0,1fr))}}
.kr-gal button{padding:0;border:0;cursor:zoom-in;border-radius:3px;overflow:hidden;background:var(--g2)}
.kr-gal button.w{grid-column:span 2}
.kr-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.kr-gal button:hover img{transform:scale(1.05)}
.kr-hint{margin-top:12px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:10px 14px;font-size:14px}
.kr-pkg{background:#fff;border:2px solid var(--gold);border-radius:3px;padding:22px;margin-bottom:18px;box-shadow:0 6px 20px rgba(245,158,11,.15)}
.kr-pkg h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;color:var(--navy);margin:8px 0 6px!important}
.kr-pkg p{font-size:15px;margin-bottom:10px!important}
.kr-pkg ul{margin:0 0 14px 18px;font-size:14.5px;padding:0}
.kr-pkg li{margin:3px 0}
.kr-pkg .why2{font-size:13.5px;color:var(--mut);margin:14px 0 0!important;border-top:1px solid var(--g2);padding-top:12px}
.kr-pkg .why2 b{color:var(--ink)}
.kr-side2 .btn{text-align:center}
.kr-why{grid-template-columns:minmax(0,1fr)}
@media(min-width:560px){.kr-why{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kr-bases{grid-template-columns:minmax(0,1fr)}
@media(min-width:620px){.kr-bases{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.kr-bases{grid-template-columns:repeat(4,minmax(0,1fr))}}
.kr-tiles{grid-template-columns:minmax(0,1fr)}
@media(min-width:620px){.kr-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.kr-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
.kr-trav{grid-template-columns:minmax(0,1fr)}
@media(min-width:620px){.kr-trav{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.kr-trav{grid-template-columns:repeat(4,minmax(0,1fr))}}

.kr-bc li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:6px}
.kr-bc li b{min-width:0}
.kr-formgrid{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.kr-mapbox .kr-legend2 svg{width:24px;height:24px;aspect-ratio:auto;background:none;border-radius:0}
`
