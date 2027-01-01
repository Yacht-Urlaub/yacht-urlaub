/**
 * Destination "Balearen" (DE /destinationen/balearen, EN /en/destinations/balearic-islands -> /destinations/balearic-islands/)
 *
 * Ersetzt die fruehere DestinationPage-Fassung. Aus dem Artefakt "Segelurlaub Balearen" (Stand 01.01.2027), Aufbau wie die
 * Griechenland-Seite (Praefix bl-, Farben/Buttons aus index.css): Hero, Warum + Reisedaten, vier Routen im Vergleich, Revierkarte
 * (Zoom, Tabs, Klick auf einen Anker), Erlebnisse, Galerie, Reisezeit, Anfrage, Anreise mit Flugsuche, FAQ, Bildnachweis.
 *
 * - Texte DE/EN als Paare: src/data/balearenTexts.ts. Karte: src/data/balearen-karte.ts (+ .svg fuer Land und Meer).
 * - Keine Package-Preise: alle Toerns auf Anfrage. Endreinigung in der FAQ aus BAL_CLEANING, EN zusaetzlich in US-Dollar.
 * - Anfrage: sendForm('balearen-anfrage') -> Mail ans Team + Eingangsbestaetigung (netlify/functions/contact.mjs).
 * - Flugsuche: reiner Affiliate-Link zu Skyscanner, geladen wird von dort nichts.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as KeyEvt, MouseEvent as MouseEvt, ReactNode } from 'react'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { trackEvent } from '../analytics'
import { Link } from '../router'
import { useLang, isEnHost, BASE_DE, BASE_EN, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'
import { svgRect } from '../lib/svgRect'
import { USD_RATE } from '../data/exchangeRate'
import { PH_SKYSCANNER_URL } from '../data/portoHeli'
import { FLY_MAIN, FLY_MORE } from '../data/flugsuche'
import { BAL_ATTRACTIONS, BAL_BASES, BAL_CLEANING, BAL_CLIM_HEAD, BAL_CLIMATE, BAL_CREDITS, BAL_FAQ, BAL_GALLERY, BAL_OPTS, BAL_ROUTES, BAL_SIDE, BAL_T, BAL_TILES, BAL_TRAVEL, BAL_WHY } from '../data/balearenTexts'
import type { P2 } from '../data/balearenTexts'
import { BAL_AIRPORTS, BAL_ALLSTOPS, BAL_BASEROUTES, BAL_EXTRASTOPS, BAL_LINESTOPS, BAL_ORDER, BAL_OVERVIEW, BAL_PTS, buildBalMap } from '../data/balearen-karte'
import type { BalRouteKey } from '../data/balearen-karte'

type Key = BalRouteKey | 'all'
type Area = BalRouteKey | 'beratung'

const IMG = '/images/destinationen/balearen'
const HERO = `${IMG}/cabrera-festung-ankerbucht`
const WA = 'https://wa.me/436602652481'
const TABS: Key[] = ['all', ...BAL_ORDER]
const AREAS: Area[] = [...BAL_ORDER, 'beratung']
const WHY_ICONS = [
  <path key="a" d="M3 12c3-3 6-3 9 0s6 3 9 0M3 17c3-3 6-3 9 0s6 3 9 0" />,
  <g key="b"><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></g>,
  <path key="c" d="M12 3l1.5 6L21 13v2l-7.5-2L13 18l2 2v1l-3-1-3 1v-1l2-2-.5-5L3 15v-2l7.5-4z" />,
]

/** **fett** und [Text](/pfad) in Texten umsetzen */
const rich = (s: string): ReactNode[] => s.split(/(\*\*.+?\*\*|\[.+?\]\(.+?\))/).map((part, i) => {
  if (i % 2 === 0) return part
  const m = /^\[(.+)\]\((.+)\)$/.exec(part)
  return m ? <Link key={i} to={m[2]}>{m[1]}</Link> : <b key={i}>{part.slice(2, -2)}</b>
})

// ── Revierkarte ──
type Pos = [number, number, string]
const PA: Pos[] = [[13, 4, 'start'], [-13, 4, 'end'], [0, -13, 'middle'], [0, 22, 'middle'], [14, -12, 'start'], [-14, -12, 'end'], [14, 19, 'start'], [-14, 19, 'end']]
const POS: Pos[] = [[0, -10, 'middle'], [10, 5, 'start'], [-10, 5, 'end'], [0, 20, 'middle'], [9, -8, 'start'], [-9, -8, 'end'], [11, 15, 'start'], [-11, 15, 'end'], [14, -20, 'start'], [-14, -20, 'end'], [14, 27, 'start'], [-14, 27, 'end'], [0, -24, 'middle'], [0, 33, 'middle'], [14, 36, 'start'], [-14, 36, 'end'], [0, 42, 'middle']]
const PB: Pos[] = [[0, -19, 'middle'], [19, 5, 'start'], [-19, 5, 'end'], [0, 30, 'middle'], [16, -13, 'start'], [-16, -13, 'end'], [16, 24, 'start'], [-16, 24, 'end']]
// Ausweichplaetze fuer Flugzeug-Symbole und Inselnamen
const AIR_SHIFT = [[0, 0], [-10, 6], [10, 6], [-14, 0], [14, 0], [-12, 12], [12, 12], [0, 16], [-20, 4], [20, 4], [0, -16], [-24, 0], [24, 0], [0, 24]]
const ISL_SHIFT = [[0, 0], [0, -9], [0, 9], [-14, 0], [14, 0], [-14, -10], [14, -10], [-14, 10], [14, 10], [0, -18], [0, 18], [-28, 0], [28, 0]]
const extraStops = (k: BalRouteKey) => BAL_ROUTES[k].extra.flatMap(x => BAL_EXTRASTOPS[x] || [])
const routeIds = (k: BalRouteKey) => [...new Set([...BAL_ROUTES[k].days.map(d => d[5]), ...BAL_LINESTOPS[k], ...extraStops(k)])]

function targetVB(k: Key, el: SVGSVGElement): number[] {
  const ids = k === 'all' ? [...BAL_ALLSTOPS, ...Object.keys(BAL_AIRPORTS)] : [...routeIds(k), ...BAL_ROUTES[k].air]
  const pts = ids.map(i => BAL_PTS[i])
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  const w0 = el.clientWidth || 600, narrow = w0 < 600, ar = Math.max(0.4, w0 / Math.max(1, el.clientHeight) || 1.5)
  let x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys)
  const u = Math.max((x1 - x0) / w0, (y1 - y0) / (w0 / ar)), px = (narrow ? 34 : 62) * u // Rand in Bildschirmpunkten
  x0 -= px; x1 += px; y0 -= px * 0.75 + (k === 'all' ? 0 : (narrow ? 34 : 20) * u); y1 += px * 0.65 // oben Platz fuer den Knopf
  let w = x1 - x0, h = Math.max(y1 - y0, w / ar)
  w = Math.max(w, h * ar); h = w / ar
  return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h]
}

// Endreinigung in der FAQ: Euro, auf Englisch zusaetzlich der Dollar-Richtwert
const CLEAN: P2 = [`€\u00a0${BAL_CLEANING}`, `€${BAL_CLEANING}, about $${Math.round(BAL_CLEANING * USD_RATE.usd)},`]

// ───────────────────────────── Seite ─────────────────────────────
export default function BalearenPage() {
  const lang = useLang()
  const l: 0 | 1 = lang === 'en' ? 1 : 0
  const en = l === 1
  const t = (p: P2, extra?: Record<string, string>) => p[l].replace(/\{([A-Z]+)\}/g, (m, k: string) => extra?.[k] ?? (k === 'CLEAN' ? CLEAN[l] : m))
  const T = BAL_T
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${withSlash(en ? '/destinations/balearic-islands' : '/destinationen/balearen')}`
  const destUrl = `${base}${withSlash(en ? '/destinations' : '/destinationen')}`
  const svg = useMemo(() => buildBalMap(l, BAL_T.mapTitle[l], BAL_T.mapOpen[l]), [l])
  // Gleiches Objekt bei jedem Rendern: sonst setzt React das innerHTML neu und die Karte verliert Zoom und Auswahl
  const mapHtml = useMemo(() => ({ __html: svg }), [svg])

  const [cur, setCur] = useState<Key>('all')
  const [lb, setLb] = useState<number | null>(null)
  const mapBox = useRef<HTMLDivElement>(null)
  const curRef = useRef<Key>('all')
  const orderRef = useRef<string[]>(BAL_OVERVIEW)
  const vbRef = useRef<number[]>([0, 0, 1160, 750.6])
  const animRef = useRef(0)

  // Anfrage
  const [req, setReq] = useState<{ base: Area; type: number; crew: number; dur: number }>({ base: 'cabrera', type: 0, crew: 0, dur: 0 })
  const [f, setF] = useState({ date: '', ad: '4', ch: '0', name: '', mail: '', tel: '', msg: '' })
  const [agb, setAgb] = useState(false)
  const [bad, setBad] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<string | null>(null)

  // Saisonfenster: laufende bzw. naechste Saison (April bis Oktober); Flugsuche: erste volle Juniwoche dieser Saison
  const season = useMemo(() => {
    const now = new Date()
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const year = now.getMonth() <= 4 ? now.getFullYear() : now.getFullYear() + 1
    const reqYear = now.getMonth() <= 9 ? now.getFullYear() : now.getFullYear() + 1
    const start = `${reqYear}-04-01`, today = iso(now)
    const sat = new Date(year, 5, 1)
    while (sat.getDay() !== 6) sat.setDate(sat.getDate() + 1)
    const back = new Date(sat)
    back.setDate(back.getDate() + 7)
    return { min: today > start ? today : start, max: `${reqYear}-10-31`, out: iso(sat), back: iso(back) }
  }, [])

  // Flugsuche
  const [sky, setSky] = useState({ from: '', other: '', to: '', out: season.out, back: season.back })
  const [skyWarn, setSkyWarn] = useState(false)

  const getSvg = () => mapBox.current?.querySelector('svg') as SVGSVGElement | null

  // Namen in der Karte nie abgeschnitten oder uebereinander: erst andere Position, sonst ausblenden
  const fitLabels = () => {
    const el = getSvg()
    if (!el || !el.clientWidth) return
    const b = el.getBoundingClientRect()
    const placed: DOMRect[] = []
    const out = (r: DOMRect) => r.left < b.left + 3 || r.right > b.right - 3 || r.top < b.top + 3 || r.bottom > b.bottom - 3
    const hit = (r: DOMRect) => placed.some(q => r.left < q.right + 1 && r.right > q.left - 1 && r.top < q.bottom && r.bottom > q.top)
    el.querySelectorAll('.base .anc > circle, .st.on circle').forEach(c => placed.push(svgRect(c)))
    const zoomBtn = mapBox.current?.parentElement?.querySelector<HTMLElement>('.bl-zoomout:not([hidden])')
    if (zoomBtn) placed.push(zoomBtn.getBoundingClientRect())
    const place = (tx: SVGElement, pos: Pos[]) => {
      tx.style.visibility = ''
      for (const [x, y, a] of pos) {
        tx.setAttribute('x', String(x)); tx.setAttribute('y', String(y)); tx.setAttribute('text-anchor', a)
        const r = svgRect(tx)
        if (!out(r) && !hit(r)) { placed.push(r); return }
      }
      tx.style.visibility = 'hidden'
    }
    // Flughaefen bleiben immer sichtbar: bei Platzmangel Symbol leicht versetzen
    const air = [...el.querySelectorAll<SVGElement>('.air')].map(g => {
      const pl = g.querySelector('.pl') as SVGElement
      const at = (d: number[]) => { pl.setAttribute('transform', `translate(${d[0]} ${d[1]})`); return svgRect(pl) }
      const d = AIR_SHIFT.find(x => { const r = at(x); return !out(r) && !hit(r) }) || [0, 0]
      const r = at(d)
      if (!out(r)) placed.push(r)
      return [g.querySelector('text') as SVGElement, d] as const
    })
    orderRef.current.forEach(id => { const x = el.querySelector<SVGElement>(`.base.on[data-b="${id}"] text`); if (x) place(x, PB) })
    air.forEach(([x, d]) => place(x, PA.map(([px, py, a]) => [px + d[0], py + d[1], a])))
    orderRef.current.forEach(id => { const x = el.querySelector<SVGElement>(`.st.on[data-s="${id}"] text`); if (x) place(x, POS) })
    el.querySelectorAll<SVGElement>('.base:not(.on) text').forEach(x => { x.style.visibility = 'hidden' })
    // Inselnamen weichen Symbolen und der Routenlinie aus
    const line: number[][] = []
    el.querySelectorAll<SVGPathElement>('.rp.on, .rp.ov').forEach(p => {
      const len = p.getTotalLength(), m = p.getScreenCTM()
      if (m) for (let d = 0; d <= len; d += Math.max(len / 400, 1)) { const q = p.getPointAtLength(d); line.push([m.a * q.x + m.e, m.d * q.y + m.f]) }
    })
    const onLine = (r: DOMRect) => line.some(([x, y]) => x > r.left - 1 && x < r.right + 1 && y > r.top && y < r.bottom)
    el.querySelectorAll<SVGElement>('.lb').forEach(g => {
      const tx = g.querySelector('text') as SVGElement
      g.style.visibility = 'hidden'
      if (!tx.getClientRects().length) return // per CSS ausgeblendet (Handy)
      for (const [x, y] of ISL_SHIFT) {
        tx.setAttribute('x', String(x)); tx.setAttribute('y', String(y))
        const r = svgRect(tx)
        if (!out(r) && !hit(r) && !onLine(r)) { g.style.visibility = ''; placed.push(r); return }
      }
    })
  }

  // Zoom: Ausschnitt passend zur Route, Schrift und Wellenmuster bleiben gleich gross
  const applyVB = (v: number[]) => {
    const el = getSvg()
    if (!el) return
    vbRef.current = v
    const k = v[2] / Math.max(1, el.clientWidth)
    el.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' '))
    el.querySelector('pattern')?.setAttribute('patternTransform', `translate(${v[0].toFixed(1)} ${v[1].toFixed(1)}) scale(${k.toFixed(4)})`)
    el.style.setProperty('--k', (k * (el.clientWidth < 600 ? 0.82 : 1)).toFixed(4))
  }
  const zoomTo = (k: Key, instant = false) => {
    const el = getSvg()
    if (!el) return
    const from = vbRef.current.slice(), to = targetVB(k, el), t0 = performance.now()
    cancelAnimationFrame(animRef.current)
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { applyVB(to); fitLabels(); return }
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 800)), e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2
      applyVB(from.map((v, i) => v + (to[i] - v) * e))
      if (p < 1) animRef.current = requestAnimationFrame(step); else fitLabels()
    }
    animRef.current = requestAnimationFrame(step)
  }

  // Auswahl: Klassen in der Karte setzen, zoomen
  const firstRun = useRef(true)
  useEffect(() => {
    const el = getSvg()
    if (!el) return
    curRef.current = cur
    const r = cur === 'all' ? null : BAL_ROUTES[cur]
    const ids = new Set(cur === 'all' ? BAL_OVERVIEW : routeIds(cur))
    el.querySelectorAll<SVGElement>('.rp').forEach(p => { p.classList.toggle('on', p.dataset.r === cur); p.classList.toggle('ov', cur === 'all') })
    const onP = el.querySelector('.rp.on'), ex = el.querySelector('.ex')
    if (onP && ex) onP.parentNode?.insertBefore(onP, ex)
    el.querySelectorAll<SVGElement>('.ex').forEach(p => p.classList.toggle('on', !!r && r.extra.includes(p.dataset.x || '')))
    el.querySelectorAll<SVGElement>('.st').forEach(s => s.classList.toggle('on', ids.has(s.dataset.s || '')))
    el.querySelectorAll<SVGElement>('.base').forEach(b => b.classList.toggle('on', cur === 'all' || ids.has(b.dataset.b || '')))
    orderRef.current = r ? [...new Set([r.days[0][5], ...r.days.filter(d => d[4]).map(d => d[5]), ...r.days.map(d => d[5]), ...ids])] : BAL_OVERVIEW
    zoomTo(cur, firstRun.current)
    firstRun.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, lang])

  useEffect(() => {
    const el = getSvg()
    if (!el) return
    // Nur bei echter Groessenaenderung neu einpassen, sonst wuerde der laufende Zoom abgebrochen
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
    document.fonts?.ready.then(fitLabels)
    return () => { ro.disconnect(); cancelAnimationFrame(animRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const showRoute = (k: Key, scroll = false) => {
    setCur(k)
    if (k !== 'all') setSky(s => ({ ...s, to: BAL_ROUTES[k].air[0] }))
    if (scroll) document.getElementById('routen')?.scrollIntoView()
  }
  // Klick auf einen Anker zeigt die naechste Route ab diesem Hafen (ab Palma starten drei)
  const openBase = (g: Element | null) => {
    const list = BAL_BASEROUTES[(g as SVGElement | null)?.dataset.b || '']
    if (!list) return
    const k = list[(list.indexOf(cur as BalRouteKey) + 1) % list.length]
    if (k !== cur) showRoute(k)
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
  const hover = (e: MouseEvt) => {
    const li = (e.target as HTMLElement).closest('li[data-s]') as HTMLElement | null
    const el = getSvg()
    el?.querySelectorAll('.st.hl').forEach(s => s.classList.remove('hl'))
    if (li?.dataset.s) el?.querySelector(`.st[data-s="${li.dataset.s}"]`)?.classList.add('hl')
  }
  const onTabKey = (e: KeyEvt) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const n = TABS[(TABS.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]
    showRoute(n)
    requestAnimationFrame(() => document.getElementById(`bl-t-${n}`)?.focus())
  }

  // Lightbox: Tastatur
  useEffect(() => {
    if (lb === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLb(null)
      if (e.key === 'ArrowRight') setLb(i => (i! + 1) % BAL_GALLERY.length)
      if (e.key === 'ArrowLeft') setLb(i => (i! - 1 + BAL_GALLERY.length) % BAL_GALLERY.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [lb])

  // ── Anfrage ──
  const ad = +f.ad || 0, ch = +f.ch || 0
  const areaName = (a: Area, i: 0 | 1 = l) => (a === 'beratung' ? T.advise[i] : BAL_ROUTES[a].tab[i])
  // Mit der Route wechselt auch die uebliche Dauer (7 oder 14 Tage)
  const pickArea = (a: Area) => setReq(q => ({ ...q, base: a, dur: a === 'beratung' ? q.dur : BAL_ROUTES[a].nights === 14 ? 1 : 0 }))

  const fmtDate = (d: string) => (d ? new Date(`${d}T12:00`).toLocaleDateString(en ? 'en-US' : 'de-AT', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : t(T.sOpen))
  const sumRows: [string, string][] = [
    [t(T.sRoute), areaName(req.base)],
    [t(T.sYacht), BAL_OPTS.type[req.type][l]],
    [t(T.sCrew), BAL_OPTS.crew[req.crew][l]],
    [t(T.sArr), fmtDate(f.date)],
    [t(T.fDur), BAL_OPTS.dur[req.dur][l]],
    [t(T.sGuests), `${ad} ${T.sAd[l]}${ch ? `, ${ch} ${T.sCh[l]}` : ''}`],
  ]

  const submit = async () => {
    const badNow: string[] = []
    if (!f.date || f.date < season.min || f.date > season.max) badNow.push('date')
    if (!(+f.ad >= 1)) badNow.push('ad')
    if (f.name.trim().length < 3) badNow.push('name')
    if (!/^\S+@\S+\.\S+$/.test(f.mail.trim())) badNow.push('mail')
    setBad(badNow)
    if (badNow.length) { setErr(t(T.errFields)); document.getElementById(`bl-f-${badNow[0]}`)?.focus(); return }
    if (!agb) { setErr(t(T.errAgb)); return }
    setErr('')
    setSending(true)
    // Das Formular geht ans deutschsprachige Team: Werte immer deutsch, plus Sprache der Seite
    const ok = await sendForm('balearen-anfrage', {
      route: areaName(req.base, 0),
      yachtTyp: BAL_OPTS.type[req.type][0],
      crew: BAL_OPTS.crew[req.crew][0],
      anreise: f.date,
      reisedauer: BAL_OPTS.dur[req.dur][0],
      erwachsene: f.ad,
      kinder: f.ch || '0',
      name: f.name.trim(),
      email: f.mail.trim(),
      telefon: f.tel.trim(),
      nachricht: f.msg.trim(),
      sprache: lang,
    })
    setSending(false)
    if (ok) { setDone(f.name.trim().split(' ')[0]); document.getElementById('anfrage')?.scrollIntoView() }
    else setErr(t(T.errSend))
  }

  // ── Flugsuche ──
  const flyMain = FLY_MAIN[l]
  const skyFrom = sky.from || flyMain[0][0]
  const skyTo = sky.to || 'pmi'
  const skyOrigin = ((): string => {
    if (skyFrom !== 'other') return skyFrom
    const v = sky.other.trim(), low = v.toLowerCase(), m = v.match(/\(([a-z]{3})\)$/i)
    if (m) return m[1]
    if (low.length < 3) return ''
    const names = (a: [string, string, string?]) => a.slice(1).filter(Boolean).map(n => n!.toLowerCase())
    const exact = FLY_MORE.find(a => names(a).includes(low)), part = FLY_MORE.filter(a => names(a).some(n => n.startsWith(low)))
    return exact ? exact[0] : /^[a-z]{3}$/i.test(v) ? v : part.length === 1 ? part[0][0] : ''
  })()
  const skyHref = ((): string => {
    if (!skyOrigin) return '#anreise'
    const d = (v: string) => v.slice(2).replace(/-/g, '')
    const u = `https://www.skyscanner.${en ? 'com' : 'at'}/transport/${en ? 'flights' : 'fluge'}/${skyOrigin.toLowerCase()}/${BAL_AIRPORTS[skyTo][2].toLowerCase()}/${sky.out ? `${d(sky.out)}/` : ''}${sky.out && sky.back ? `${d(sky.back)}/` : ''}`
    return `${PH_SKYSCANNER_URL}&u=${encodeURIComponent(u)}`
  })()
  const onSky = (e: MouseEvt) => {
    if (skyOrigin) { trackEvent('affiliate_click', { partner: 'skyscanner', link_location: 'anreise' }); return }
    e.preventDefault()
    setSkyWarn(true)
    document.getElementById('bl-sky-other')?.focus()
  }

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: t(T.tdName),
      description: t(T.tdDesc),
      url: pageUrl,
      image: [`${base}${HERO}.jpg`, `${base}${IMG}/cabrera-ankerfeld.jpg`, `${base}${IMG}/port-de-soller-hafen.jpg`],
      touristType: en ? ['Sailing vacation', 'Family vacation', 'Group travel'] : ['Segelurlaub', 'Familienurlaub', 'Gruppenreise'],
      includesAttraction: BAL_ATTRACTIONS.map(a => ({ '@type': 'TouristAttraction', name: a[l] })),
      provider: { '@type': 'TravelAgency', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/`, telephone: '+43 1 997 15 82', email: en ? 'office@yacht-holiday.net' : 'info@yacht-urlaub.net' },
    },
    ...BAL_ORDER.map(k => ({
      '@context': 'https://schema.org',
      '@type': 'TouristTrip',
      name: `${t(T.tripName)} ${BAL_ROUTES[k].tab[l]}`,
      description: BAL_ROUTES[k].title[l],
      itinerary: { '@type': 'ItemList', itemListElement: BAL_ROUTES[k].days.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d[2][l] })) },
      provider: { '@type': 'TravelAgency', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/` },
    })),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: BAL_FAQ.map(([q, a]) => ({ '@type': 'Question', name: t(q), acceptedAnswer: { '@type': 'Answer', text: t(a) } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t(T.crumbDest), item: destUrl },
        { '@type': 'ListItem', position: 2, name: t(T.crumbHere), item: pageUrl },
      ],
    },
  ]

  const waHref = `${WA}?text=${encodeURIComponent(t(T.waText))}`
  const s = (k: keyof typeof BAL_T) => t(T[k])
  const chips = (key: 'type' | 'crew', style?: CSSProperties) => (
    <div className="bl-chips" style={style}>
      {BAL_OPTS[key].map((o, i) => <button key={o[0]} type="button" className="bl-chip" aria-pressed={req[key] === i} onClick={() => setReq(q => ({ ...q, [key]: i }))}>{o[l]}</button>)}
    </div>
  )
  const r = cur === 'all' ? null : BAL_ROUTES[cur]
  const airNote = r ? t(T.airFor, { R: r.tab[l], A: r.air.map(a => `**${BAL_AIRPORTS[a][l]} (${BAL_AIRPORTS[a][2]})**`).join(` ${s('airOr')} `) }) : s('airAll')
  const nights = (k: BalRouteKey) => `${BAL_ROUTES[k].nights} ${s('nights')}`

  return (
    <main className="bl" style={{ paddingTop: '72px' }}>
      <SEO title={s('seoTitle')} description={s('seoDesc')} image={`${HERO}.jpg`} schema={schema} />

      {/* Hero */}
      <section className="bl-hero" id="top">
        <img className="bl-scene" src={`${HERO}.webp`} srcSet={`${HERO}-960.webp 960w, ${HERO}.webp 1920w`} sizes="100vw" alt={s('heroAlt')} fetchPriority="high" width={1920} height={1079} style={{ objectPosition: '50% 45%' }} />
        <div className="container bl-hero-in">
          <p className="bl-crumbs"><Link to={s('destPath')}>{s('crumbDest')}</Link> › {s('crumbHere')}</p>
          <div className="bl-badges"><span className="bl-badge">{s('badge')}</span></div>
          <p className="bl-eyebrow">{s('eyebrow')}</p>
          <h1>{s('h1')}</h1>
          <p className="bl-lead">{s('lead')}</p>
          <div className="bl-ctas">
            <a className="btn btn-gold" href="#anfrage">{s('ctaOffer')}</a>
            <a className="btn bl-ghost" href="#routen">{s('ctaRoutes')}</a>
          </div>
        </div>
      </section>

      {/* Warum Balearen + Reisedaten */}
      <section className="bl-band">
        <div className="container bl-two">
          <div>
            <p className="bl-kick">{s('whyKick')}</p>
            <h2>{s('whyH2')}</h2>
            <p className="bl-intro">{s('whyIntro')}</p>
            <div className="bl-why">
              {BAL_WHY.map(([h, p], i) => (
                <div key={h[0]}><svg viewBox="0 0 24 24" aria-hidden="true">{WHY_ICONS[i]}</svg><span><b>{h[l]}</b><p>{p[l]}</p></span></div>
              ))}
            </div>
            <p className="bl-answer">{rich(s('answer'))}</p>
          </div>
          <aside className="bl-side" aria-label={s('sideH')}>
            <h3>{s('sideH')}</h3>
            <table><tbody>{BAL_SIDE.map(([k, v]) => <tr key={k[0]}><td>{k[l]}</td><td>{t(v)}</td></tr>)}</tbody></table>
            <a className="btn btn-gold" href="#anfrage">{s('sideBtn')}</a>
          </aside>
        </div>
      </section>

      {/* Routen im Vergleich */}
      <section className="bl-band gray" id="basen">
        <div className="container">
          <p className="bl-kick">{s('basesKick')}</p>
          <h2>{s('basesH2')}</h2>
          <p className="bl-intro">{s('basesIntro')}</p>
          <div className="bl-bases">
            {BAL_BASES.map(b => (
              <article className="bl-bc" key={b.route}>
                <div className="bl-ph"><img src={`${IMG}/${b.img}-s.webp`} alt={b.alt[l]} loading="lazy" decoding="async" width={760} height={475} /><h3>{b.name[l]}</h3></div>
                <div className="bd">
                  <p className="tag">{b.tag[l]}</p><p style={{ fontSize: '.95rem' }}>{b.text[l]}</p>
                  <ul><li><b>{s('lAir')}</b>{b.air[l]}</li><li><b>{s('lBest')}</b>{b.best[l]}</li><li><b>{s('lHi')}</b>{b.hi[l]}</li><li><b>{s('lPrice')}</b>{s('priceReq')}</li></ul>
                  <div className="row">
                    <button className="btn btn-navy" type="button" onClick={() => showRoute(b.route, true)}>{s('viewRoute')}</button>
                    <a className="lk" href="#anfrage" onClick={() => pickArea(b.route)}>{s('lkReq')}</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Routen */}
      <section className="bl-band" id="routen">
        <div className="container">
          <p className="bl-kick">{s('routesKick')}</p>
          <h2>{s('routesH2')}</h2>
          <p className="bl-intro">{s('routesIntro')}</p>
          <div className="bl-tabs" role="tablist" aria-label={s('tabsLabel')} onKeyDown={onTabKey}>
            {TABS.map(k => (
              <button key={k} className="bl-tab" role="tab" type="button" id={`bl-t-${k}`} aria-selected={cur === k} aria-controls={`bl-route-${k}`} tabIndex={cur === k ? 0 : -1} onClick={() => showRoute(k)}>
                {k === 'all' ? s('tabAll') : BAL_ROUTES[k].tab[l]}<small>{k === 'all' ? s('tabAllSub') : nights(k)}</small>
              </button>
            ))}
          </div>
          <figure className="bl-mapbox">
            <div className="bl-mapwrap">
              <button className="btn btn-navy bl-zoomout" type="button" hidden={cur === 'all'} onClick={() => showRoute('all')}>{s('zoomOut')}</button>
              <div ref={mapBox} onClick={onMapClick} onKeyDown={onMapKey} dangerouslySetInnerHTML={mapHtml} />
            </div>
            <div className="bl-legend2">
              <span><svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="21" fill="#e3b83a" /><g fill="none" stroke="#2b2b2b" strokeWidth="3.6" strokeLinecap="round" transform="scale(.58)"><circle cy="-17" r="6" /><path d="M0 -11V20M-11 -3H11M-19 5Q-17 21 0 21Q17 21 19 5" /></g></svg>{s('lgBase')}</span>
              <span><i className="dot" />{s('lgStop')}</span>
              <span><i className="ln" />{s('lgRoute')}</span>
              <span><i className="ln dash" />{s('lgExtra')}</span>
              <span><svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0 -18L4 -6L18 2V6L4 2L3 12L8 16V18L0 16L-8 18V16L-3 12L-4 2L-18 6V2L-4 -6Z" fill="#2b2b2b" /></svg>{s('lgAir')}</span>
            </div>
            <figcaption>{s('mapCap')}</figcaption>
          </figure>
          {/* Alle Routen stehen immer im HTML (Snapshot, Suche ohne JavaScript); die nicht gewaehlten nur per hidden ausgeblendet */}
          <div id="bl-route" aria-live="polite">
            <div id="bl-route-all" role="tabpanel" aria-labelledby="bl-t-all" hidden={cur !== 'all'}>
              <div className="bl-ovgrid">
                {BAL_ORDER.map(k => {
                  const x = BAL_ROUTES[k]
                  return (
                    <button key={k} className="bl-ovc" type="button" onClick={() => showRoute(k, true)}>
                      <em>{x.tab[l]} · {nights(k)} · {s('ca')} {x.sm} {s('sm')}</em><b>{x.title[l]}</b><span>{s('ovReq')}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            {BAL_ORDER.map(k => {
              const r = BAL_ROUTES[k]
              return (
                <div key={k} id={`bl-route-${k}`} role="tabpanel" aria-labelledby={`bl-t-${k}`} hidden={cur !== k}>
                  <div className="bl-rhead">
                    <div>
                      <p className="bl-kick">{r.tab[l]} · {nights(k)} · {s('ca')} {r.sm} {s('sm')}</p>
                      <h3>{r.title[l]}</h3><p>{rich(r.intro[l])}</p>
                      <div className="bl-facts"><span>{nights(k)}</span><span>{s(r.back ? 'outBack' : 'loop')}</span><span className="hi">{s('priceReq')}</span></div>
                    </div>
                    <div className="bl-rimg">
                      <img src={`${IMG}/${r.img}-s.webp`} alt={r.alt[l]} loading="lazy" decoding="async" width={760} height={475} />
                    </div>
                    <ol className="bl-days" onMouseOver={hover}>
                      {r.days.map((d, i) => (
                        <li key={i} className={d[4] ? 'hi' : ''} data-s={d[5]}>
                          <p className="d">{s(d[0].includes('–') ? 'days' : 'day')} {d[0]}<span>{i ? `${s('ca')} ${d[1]} ${s('sm')}` : s('arr')}</span></p>
                          <h4>{d[2][l]}{d[4] ? <i className="star" role="img" aria-label={s('hiLabel')} title={s('hiLabel')}>★</i> : null}</h4><p>{d[3][l]}</p>
                        </li>
                      ))}
                      <li><p className="d">{s('day')} {r.nights + 1}<span>{s('dep')}</span></p><h4>{r.days[0][2][l]}</h4><p>{s('checkout')}</p></li>
                    </ol>
                  </div>
                  <p className="bl-routenote">{s('routeNote')}</p>
                  <div className="bl-ext">
                    <div><p className="bl-kick gold">{r.tip[0][l]}</p><h3>{r.tip[1][l]}</h3><p>{r.tip[2][l]}</p></div>
                    <div className="bl-extbtns">
                      <a className="btn btn-gold" href="#anfrage" onClick={() => pickArea(k)}>{s('askRoute')}</a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Erlebnisse */}
      <section className="bl-band gray" id="erlebnisse">
        <div className="container">
          <p className="bl-kick">{s('expKick')}</p>
          <h2>{s('expH2')}</h2>
          <p className="bl-intro">{s('expIntro')}</p>
          <div className="bl-tiles">
            {BAL_TILES.map(([img, alt, h, p]) => (
              <div className="bl-tile" key={img}><img src={`${IMG}/${img}-s.webp`} alt={alt[l]} loading="lazy" decoding="async" width={760} height={475} /><div><h3>{h[l]}</h3><p>{p[l]}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Galerie */}
      <section className="bl-band" id="galerie">
        <div className="container">
          <p className="bl-kick">{s('galKick')}</p>
          <h2>{s('galH2')}</h2>
          <p className="bl-intro">{s('galIntro')}</p>
          <div className="bl-gal">
            {BAL_GALLERY.map(([img, alt, wide], i) => (
              <button type="button" key={img} className={['', 'w4', 'w'][wide]} aria-label={`${s('galOpen')}: ${alt[l]}`} onClick={() => setLb(i)}>
                <img src={`${IMG}/${img}-s.webp`} alt={alt[l]} loading="lazy" decoding="async" width={720} height={405} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reisezeit */}
      <section className="bl-band gray" id="reisezeit">
        <div className="container">
          <p className="bl-kick">{s('climKick')}</p>
          <h2>{s('climH2')}</h2>
          <p className="bl-intro">{rich(s('climIntro'))}</p>
          <div className="bl-climwrap">
            <table className="bl-clim">
              <thead><tr>{BAL_CLIM_HEAD.map(h => <th key={h[0]}>{h[l]}</th>)}</tr></thead>
              <tbody>
                {BAL_CLIMATE.map(([m, air, sea, txt, top]) => {
                  const deg = (c: number) => (en ? `${Math.round(c * 1.8 + 32)} °F (${c} °C)` : `${c} °C`)
                  return (
                    <tr key={m[0]} className={top ? 'top' : ''}>
                      <td><b>{m[l]}</b></td>
                      <td><span className="bar" style={{ width: (air - 12) * 3 }} />{deg(air)}</td>
                      <td><span className="bar" style={{ width: (sea - 11) * 3 }} />{deg(sea)}</td>
                      <td>{txt[l]}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="bl-note2">{s('climNote')}</p>
        </div>
      </section>

      {/* Anfrage */}
      <section className="bl-band" id="anfrage">
        <div className="container">
          <p className="bl-kick">{s('reqKick')}</p>
          <h2>{s('reqH2')}</h2>
          <p className="bl-intro">{s('reqIntro')}</p>
          {done !== null ? (
            <div className="bl-done" role="status">
              <h3>{t(T.doneH, { N: done })}</h3>
              <p>{s('doneP')}</p>
              <div className="bl-row">
                <a className="btn bl-wa" href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <button className="btn btn-navy" type="button" onClick={() => { setDone(null); setAgb(false) }}>{s('doneNew')}</button>
              </div>
            </div>
          ) : (
            <div className="bl-req">
              <form data-form-name="balearen-anfrage" noValidate onSubmit={e => { e.preventDefault(); submit() }}>
                <div className="bl-card"><h3>{s('step1')}</h3>
                  <div className="bl-chips">{AREAS.map(a => <button key={a} type="button" className="bl-chip" aria-pressed={req.base === a} onClick={() => pickArea(a)}>{areaName(a)}</button>)}</div>
                  <p className="bl-hint">{s(req.base === 'beratung' ? 'hintAdvise' : 'hintCustom')}</p></div>
                <div className="bl-card"><h3>{s('step2')}</h3>{chips('type', { marginBottom: 12 })}{chips('crew')}</div>
                <div className="bl-card"><h3>{s('step3')}</h3>
                  <div className="bl-formgrid">
                    <label className="bl-f">{s('fArr')}<input id="bl-f-date" className="bl-inp" type="date" min={season.min} max={season.max} required aria-invalid={bad.includes('date') || undefined} value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></label>
                    <label className="bl-f">{s('fDur')}<select className="bl-inp" value={req.dur} onChange={e => setReq({ ...req, dur: +e.target.value })}>{BAL_OPTS.dur.map((o, i) => <option key={o[0]} value={i}>{o[l]}</option>)}</select></label>
                    <label className="bl-f">{s('fAd')}<input id="bl-f-ad" className="bl-inp" type="number" min={1} max={24} required aria-invalid={bad.includes('ad') || undefined} value={f.ad} onChange={e => setF({ ...f, ad: e.target.value })} /></label>
                    <label className="bl-f">{s('fCh')}<input className="bl-inp" type="number" min={0} max={10} value={f.ch} onChange={e => setF({ ...f, ch: e.target.value })} /></label>
                  </div></div>
                <div className="bl-card"><h3>{s('step4')}</h3>
                  <div className="bl-formgrid">
                    <label className="bl-f">{s('fName')}<input id="bl-f-name" className="bl-inp" autoComplete="name" required aria-invalid={bad.includes('name') || undefined} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
                    <label className="bl-f">{s('fMail')}<input id="bl-f-mail" className="bl-inp" type="email" autoComplete="email" required aria-invalid={bad.includes('mail') || undefined} value={f.mail} onChange={e => setF({ ...f, mail: e.target.value })} /></label>
                    <label className="bl-f">{s('fTel')}<input className="bl-inp" type="tel" autoComplete="tel" value={f.tel} onChange={e => setF({ ...f, tel: e.target.value })} /></label>
                  </div>
                  <label className="bl-f" style={{ marginTop: 14 }}>{s('fMsg')}<textarea className="bl-inp" rows={3} placeholder={s('fMsgPh')} value={f.msg} onChange={e => setF({ ...f, msg: e.target.value })} /></label>
                  <RecaptchaHinweis />
                </div>
              </form>
              <aside className="bl-side2" aria-live="polite">
                <h3>{s('sumH')}</h3>
                <dl>{sumRows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <ul><li>{s('li1')}</li><li>{s('li2')}</li><li>{s('li3')}</li></ul>
                <label className="chk"><input type="checkbox" checked={agb} onChange={e => setAgb(e.target.checked)} /><span>{s('agbA')} <Link to={s('privacyPath')}>{s('agbLink')}</Link>.</span></label>
                {err && <p className="bl-err" role="alert">{err}</p>}
                <button className="btn btn-gold" type="button" disabled={sending} onClick={submit}>{s(sending ? 'sending' : 'submit')}</button>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Anreise */}
      <section className="bl-band gray" id="anreise">
        <div className="container">
          <p className="bl-kick">{s('travKick')}</p>
          <h2>{s('travH2')}</h2>
          <p className="bl-intro">{s('travIntro')}</p>
          <p className="bl-airnote" aria-live="polite">{rich(airNote)}{r && <> <a href="#routen">{s('changeRoute')}</a></>}</p>
          <div className="bl-trav">
            {BAL_TRAVEL.map(([ids, h, p], i) => {
              const top = !!r && ids.some(a => r.air.includes(a))
              return (
                <div key={h[0]} className={top ? 'top' : ''} style={{ order: top ? -1 : i }}>
                  {top && <span className="bl-badge">{s('airFit')}</span>}
                  <h3>{h[l]}</h3><p>{p[l]}</p>
                </div>
              )
            })}
          </div>
          <div className="bl-sky" role="group" aria-label={s('skyH')}>
            <h3>{s('skyH')}</h3>
            <label className="bl-f">{s('skyFrom')}<select className="bl-inp" value={skyFrom} onChange={e => { setSky({ ...sky, from: e.target.value }); setSkyWarn(false) }}>{flyMain.map(([c, n]) => <option key={c} value={c}>{n}</option>)}<option value="other">{s('skyOtherOpt')}</option></select></label>
            {skyFrom === 'other' && (
              <label className="bl-f">{s('skyOther')}<input id="bl-sky-other" className="bl-inp" list="bl-sky-list" autoComplete="off" placeholder={s('skyOtherPh')} aria-describedby={skyWarn ? 'bl-sky-hint' : undefined} value={sky.other} onChange={e => { setSky({ ...sky, other: e.target.value }); setSkyWarn(false) }} />
                <datalist id="bl-sky-list">{FLY_MORE.map(a => <option key={a[0]} value={`${(en && a[2]) || a[1]} (${a[0]})`} />)}</datalist></label>
            )}
            <label className="bl-f">{s('skyTo')}<select className="bl-inp" value={skyTo} onChange={e => setSky({ ...sky, to: e.target.value })}>{Object.entries(BAL_AIRPORTS).map(([id, a]) => <option key={id} value={id}>{a[l]} ({a[2]})</option>)}</select></label>
            <label className="bl-f">{s('skyOut')}<input className="bl-inp" type="date" value={sky.out} onChange={e => setSky({ ...sky, out: e.target.value })} /></label>
            <label className="bl-f">{s('skyBack')}<input className="bl-inp" type="date" value={sky.back} onChange={e => setSky({ ...sky, back: e.target.value })} /></label>
            <a className="btn btn-navy" href={skyHref} target="_blank" rel="sponsored noopener noreferrer" onClick={onSky}>{s('skyGo')}</a>
            {skyWarn && <small id="bl-sky-hint" role="alert" className="warn">{s('skyHint')}</small>}
            <small>{s('skyAd')}</small>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bl-band" id="faq">
        <div className="container" style={{ maxWidth: 900 }}>
          <p className="bl-kick">FAQ</p>
          <h2 style={{ marginBottom: '1.4rem' }}>{s('faqH')}</h2>
          {BAL_FAQ.map(([q, a]) => <details key={q[0]}><summary>{q[l]}</summary><p>{t(a)}</p></details>)}
        </div>
      </section>

      {/* Beratung */}
      <section className="bl-band gray" id="beratung">
        <div className="container">
          <div className="bl-cta">
            <div><p className="bl-kick gold">{s('ctaKick')}</p><h2>{s('ctaH2')}</h2><p>{s('ctaP')}</p></div>
            <div className="act">
              <a className="btn btn-gold" href="#anfrage">{s('sideBtn')}</a>
              <a className="btn bl-wa" href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp +43 660 2652481</a>
              <small>{s('ctaPhone')}</small>
            </div>
          </div>
          <p className="bl-credits">{s('credits')}</p>
          <p className="bl-credits">{s('creditsWm')} {BAL_CREDITS.map(([what, who, href, lic]) => (
            <span key={what}><a href={href} target="_blank" rel="noopener noreferrer">{what}</a>, <a href={lic} target="_blank" rel="noopener noreferrer license">{who}</a></span>
          ))}</p>
        </div>
      </section>

      {/* Lightbox */}
      {lb !== null && (
        <div className="bl-lb" role="dialog" aria-modal="true" aria-label={s('lbLabel')} onClick={e => { if (e.target === e.currentTarget) setLb(null) }}>
          <button className="btn btn-navy x" type="button" aria-label={s('lbClose')} onClick={() => setLb(null)} autoFocus>✕</button>
          <button className="btn btn-navy nv pv" type="button" aria-label={s('lbPrev')} onClick={() => setLb((lb - 1 + BAL_GALLERY.length) % BAL_GALLERY.length)}>‹</button>
          <img src={`${IMG}/${BAL_GALLERY[lb][0]}.webp`} alt={BAL_GALLERY[lb][1][l]} />
          <p>{BAL_GALLERY[lb][1][l]}</p>
          <button className="btn btn-navy nv nx" type="button" aria-label={s('lbNext')} onClick={() => setLb((lb + 1) % BAL_GALLERY.length)}>›</button>
        </div>
      )}

      <style>{CSS}</style>
    </main>
  )
}

// Stile der Seite (Praefix bl-), wie auf der Griechenland-Seite; Farben/Buttons kommen aus index.css
const CSS = `
.bl{--navy:#071b2f;--navy2:#0f2d47;--navy3:#0d1e2e;--blue:#0275b2;--blue2:#0369a1;--sky:#0ea5e9;--pale:#e0f2fe;--gold:#f59e0b;--gold2:#fbbf24;--g1:#f4f7fa;--g2:#e2e8f0;--ink:#1e293b;--mut:#64748b;--wa:#25d366;color:var(--ink)}
.bl [id]{scroll-margin-top:90px}
.bl a:not(.btn){color:var(--blue)}
.bl h1,.bl h2,.bl h3,.bl h4,.bl p{margin:0}
.bl-hero{position:relative;color:#fff;background:var(--navy);overflow:hidden;min-height:min(78vh,700px);display:flex;align-items:flex-end}
.bl-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.bl-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,.2) 20%,rgba(7,27,47,.55) 55%,rgba(7,27,47,.9))}
.bl-hero-in{position:relative;z-index:2;padding-bottom:56px;padding-top:96px;width:100%}
.bl-crumbs{font-size:12.8px;color:#fff;margin-bottom:14px!important;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.bl .bl-crumbs a{color:inherit;text-decoration:none}
.bl .bl-crumbs a:hover{text-decoration:underline}
.bl-badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.bl-badge{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:3px;background:var(--gold);color:var(--navy)}
.bl-eyebrow{font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.bl-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(34px,5.2vw,58px);line-height:1.05;margin:10px 0 14px;max-width:860px;text-wrap:balance;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.bl-lead{font-size:clamp(17px,1.6vw,20px);max-width:660px;color:rgba(255,255,255,.92);text-shadow:0 2px 14px rgba(0,0,0,.35)}
.bl-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.bl .btn.bl-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
.bl .btn.bl-wa{background:var(--wa);color:var(--navy);box-shadow:none}
.bl-band{padding:clamp(40px,5vw,72px) 0}
.bl-band.gray{background:var(--g1)}
.bl-kick{font-size:13.6px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--blue);margin-bottom:6px!important}
.bl-kick.gold{color:var(--gold2)}
.bl h2{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:10px!important;text-wrap:balance}
.bl-intro{max-width:720px;margin-bottom:28px!important;color:#334155}
.bl-two{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
@media(max-width:960px){.bl-two{grid-template-columns:minmax(0,1fr)}}
.bl-why{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px}
.bl-why>div{display:flex;gap:14px}
.bl-why svg{flex:none;width:44px;height:44px;padding:11px;border-radius:50%;background:var(--navy);stroke:var(--gold);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bl-why b{display:block;color:var(--navy)}
.bl-why p{font-size:15px}
.bl-answer{margin-top:26px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:16px 20px;font-size:15.5px}
.bl-answer b{color:var(--navy)}
.bl-side{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px}
@media(max-width:960px){.bl-side{position:static}}
.bl-side h3{font-size:17.6px;margin-bottom:12px!important;color:#fff}
.bl-side table{width:100%;border-collapse:collapse;font-size:14px}
.bl-side td{padding:8px 0;border-top:1px solid rgba(255,255,255,.12);vertical-align:top}
.bl-side td:first-child{color:rgba(255,255,255,.65);width:42%;padding-right:8px}
.bl-side .btn{width:100%;margin-top:18px}
.bl-bc{background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden;display:flex;flex-direction:column}
.bl-ph{position:relative;aspect-ratio:16/10;background:linear-gradient(180deg,#0f2d47,#0275b2 70%,#0ea5e9);overflow:hidden}
.bl-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bl-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(7,27,47,.7))}
.bl-bc .bd{padding:18px 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.bl-bc .tag{font-weight:700;color:var(--blue);font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.bl-bc ul{list-style:none;margin:0;padding:10px 0;border-top:1px solid var(--g2);border-bottom:1px solid var(--g2);display:grid;gap:5px;font-size:14.5px}
.bl-bc li b{color:var(--navy);display:inline-block;min-width:92px}
.bl-bc .btn{margin-top:auto;align-self:flex-start}
.bl-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.bl-tab{font:700 13px/1.2 "DM Sans","DM Sans Fallback",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 18px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px;text-align:left}
.bl-tab small{display:block;font-weight:500;text-transform:none;letter-spacing:0;color:var(--mut);font-size:12.5px;margin-top:2px}
.bl-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.bl-tab[aria-selected=true] small{color:rgba(255,255,255,.7)}
.bl-legend2{display:flex;flex-wrap:wrap;gap:6px 18px;background:#eeebe6;padding:12px 16px;border-radius:0 0 4px 4px;font-style:italic;font-size:14px;color:#555;box-shadow:0 2px 12px rgba(0,0,0,.1)}
.bl-legend2 span{display:inline-flex;align-items:center;gap:7px}
.bl-legend2 svg{width:24px;height:24px}
.bl-legend2 .dot{width:11px;height:11px;border-radius:50%;background:#0b5ea8;display:inline-block}
.bl-legend2 .ln{background:#e3b83a;width:30px;height:4px;border-radius:2px;display:inline-block}
.bl-legend2 .dash{background:repeating-linear-gradient(90deg,#e3b83a 0 8px,transparent 8px 13px)}
.bl-facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.bl-facts span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:4px 10px;color:var(--navy)}
.bl-ext{margin-top:28px;background:var(--navy);color:#fff;border-radius:3px;padding:24px 28px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}
.bl-ext>div{flex:1 1 360px}
.bl-ext h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:21px;margin:4px 0 6px!important;color:#fff}
.bl-ext p{color:rgba(255,255,255,.88)}
.bl-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}
.bl-tile{position:relative;border-radius:3px;overflow:hidden;min-height:300px;display:flex;align-items:flex-end;color:#fff;background:var(--navy)}
.bl-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.bl-tile:hover img{transform:scale(1.04)}
.bl-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,0) 30%,rgba(7,27,47,.9))}
.bl-tile div{position:relative;z-index:2;padding:20px 22px}
.bl-tile h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;margin-bottom:4px!important;color:#fff}
.bl-tile p{font-size:15px;color:rgba(255,255,255,.92)}
.bl-lb{position:fixed;inset:0;z-index:1000;background:rgba(7,27,47,.94);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px}
.bl-lb img{max-width:min(1400px,100%);max-height:82vh;object-fit:contain;border-radius:3px}
.bl-lb p{color:rgba(255,255,255,.88);font-size:14px;text-align:center}
.bl-lb .x{position:absolute;top:14px;right:16px}
.bl-lb .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;padding:0}
.bl-lb .pv{left:12px}.bl-lb .nx{right:12px}
.bl-climwrap{overflow-x:auto}
.bl-clim{width:100%;border-collapse:collapse;font-size:14.5px;background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden}
.bl-clim th,.bl-clim td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--g2)}
.bl-clim th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.bl-clim tr.top td:first-child::after{content:"Top";margin-left:8px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:1px}
.bl-clim .bar{display:inline-block;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--sky),var(--blue));vertical-align:middle;margin-right:8px}
.bl-note2{font-size:13px;color:#475569;margin-top:10px!important}
.bl-req{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start}
@media(max-width:960px){.bl-req{grid-template-columns:minmax(0,1fr)}}
.bl-card{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;margin-bottom:18px}
.bl-card h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy);margin-bottom:10px!important}
.bl-chips{display:flex;flex-wrap:wrap;gap:8px}
.bl-chip{font:inherit;font-size:14.5px;padding:10px 14px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px}
.bl-chip[aria-pressed=true]{border-color:var(--navy);background:var(--navy);color:#fff}
.bl-formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
.bl-f{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600;color:var(--navy)}
.bl-inp{font:inherit;font-size:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:3px;color:var(--ink);background:#fff;width:100%}
.bl-inp[aria-invalid=true]{border-color:#dc2626}
.bl-err{font-size:13.6px;color:#fecaca;font-weight:600;background:rgba(220,38,38,.18);padding:8px 10px;border-radius:3px}
.bl-side2{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px;display:flex;flex-direction:column;gap:14px}
@media(max-width:960px){.bl-side2{position:static}}
.bl-side2 h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:#fff}
.bl-side2 dl{margin:0;display:grid;gap:7px;font-size:14.5px;border-top:1px solid rgba(255,255,255,.18);padding-top:14px}
.bl-side2 dl div{display:flex;justify-content:space-between;gap:12px}
.bl-side2 dt{color:rgba(255,255,255,.65)}
.bl-side2 dd{margin:0;text-align:right;font-weight:600}
.bl-side2 ul{margin:0;padding-left:18px;font-size:13px;color:rgba(255,255,255,.82);display:grid;gap:3px}
.bl-side2 .chk{display:flex;gap:10px;font-size:13px;color:rgba(255,255,255,.92);cursor:pointer;align-items:flex-start}
.bl-side2 .chk input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--gold)}
.bl-side2 .chk a{color:#fff!important}
.bl-side2 .note{font-size:12.8px;color:rgba(255,255,255,.7);text-align:center}
.bl-side2 .btn:disabled{background:#94a3b8;box-shadow:none;cursor:not-allowed}
.bl-done{background:#fff;border:2px solid var(--navy);border-radius:3px;padding:32px;display:flex;flex-direction:column;gap:14px;max-width:820px}
.bl-done h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:26px;color:var(--navy)}
.bl-row{display:flex;gap:12px;flex-wrap:wrap}
.bl-airnote{margin:-6px 0 18px!important;padding:10px 14px;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;font-size:15px}
.bl .bl-airnote a{font-weight:600}
.bl-trav>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;display:flex;flex-direction:column;gap:8px;transition:border-color .3s,box-shadow .3s}
.bl-trav>div.top{border:2px solid var(--blue);box-shadow:0 6px 20px rgba(2,117,178,.15)}
.bl-trav h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:var(--navy)}
.bl-trav small{font-size:13px;color:var(--mut)}
.bl-trav .bl-badge{align-self:flex-start}
.bl details{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:16px 20px;margin-bottom:10px}
.bl summary{font-weight:700;color:var(--navy);cursor:pointer}
.bl details p{margin-top:10px!important}
.bl-cta{background:var(--navy);color:#fff;border-radius:3px;padding:clamp(26px,4vw,44px);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
.bl-cta h2{color:#fff}
.bl-cta p{color:rgba(255,255,255,.9);max-width:620px}
.bl-cta>div:first-child{flex:1 1 420px}
.bl-cta .act{display:flex;flex-direction:column;gap:10px}
.bl-cta .act small{font-size:13px;color:rgba(255,255,255,.75);text-align:center}
.bl-credits{margin-top:18px!important;font-size:12px;color:#475569}
.bl .bl-credits a{text-decoration:underline}
@media(prefers-reduced-motion:reduce){.bl *{scroll-behavior:auto}}
.bl [hidden]{display:none!important}
@media(max-width:600px){.bl-tabs{flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.bl-tab{flex:none;scroll-snap-align:start}}
.bl-mapbox{margin:0 0 30px}
.bl-mapwrap{position:relative}
.bl-zoomout{position:absolute;right:12px;top:12px;z-index:3;padding:9px 14px;font-size:11.5px;min-height:38px}
.bl-mapbox svg{width:100%;height:auto;aspect-ratio:3/2;display:block;border-radius:4px 4px 0 0;background:#77b7e5;touch-action:pan-y}
@media(max-width:600px){.bl-mapbox svg{aspect-ratio:4/5}}
.bl-mapbox svg .z{transform:scale(var(--k,1))}
.bl-mapbox svg .rp{stroke:#fff;stroke-opacity:.55;stroke-width:2.2;stroke-dasharray:2 7;fill:none;stroke-linecap:round;stroke-linejoin:round;transition:stroke .3s}
.bl-mapbox svg .rp.on{stroke:#e3b83a;stroke-opacity:1;stroke-width:5;stroke-dasharray:none}
.bl-mapbox svg .rp.ov{stroke:#e3b83a;stroke-opacity:.95;stroke-width:3.2;stroke-dasharray:none}
.bl-mapbox svg .rp:not(.on):not(.ov){stroke-opacity:0}
.bl-mapbox svg .ex{fill:none;stroke:#e3b83a;stroke-width:3.5;stroke-dasharray:9 7;stroke-linecap:round;opacity:0;transition:opacity .3s}
.bl-mapbox svg .ex.on{opacity:.95}
.bl-mapbox svg .st,.bl-mapbox svg .base{transition:opacity .3s}
.bl-mapbox svg .st{opacity:0}
.bl-mapbox svg .st.on{opacity:1}
.bl-mapbox svg .st.hl circle{r:8}
.bl-mapbox svg .base{opacity:.6}
.bl-mapbox svg .base.on{opacity:1}
.bl-mapbox figcaption{font-size:12.8px;color:var(--mut);margin-top:8px;text-align:center}
.bl-facts span.hi{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.bl-routenote{font-size:13.5px;color:var(--mut);margin:-6px 0 0 14px!important}
.bl-extbtns{flex:0 1 auto!important;display:flex;gap:10px;flex-wrap:wrap}
.bl-ovc{background:#fff;border:2px solid var(--g2);border-radius:3px;padding:18px;cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:6px}
.bl-ovc:hover{border-color:var(--blue)}
.bl-ovc b{color:var(--navy);font-size:17px}
.bl-ovc span{font-size:14.5px;color:#444}
.bl-ovc em{font-style:normal;font-size:13px;font-weight:700;color:var(--blue)}
.bl-bc .row{margin-top:auto;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.bl-bc .row .btn{padding:12px 16px;margin-top:0}
.bl-bc .row a.lk{font-size:14px;font-weight:600}
.bl-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:150px;grid-auto-flow:dense;gap:10px}
@media(min-width:700px){.bl-gal{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:170px}}
@media(min-width:1000px){.bl-gal{grid-template-columns:repeat(4,minmax(0,1fr))}}
.bl-gal button{padding:0;border:0;cursor:zoom-in;border-radius:3px;overflow:hidden;background:var(--g2)}
.bl-gal button.w{grid-column:span 2}
@media(min-width:1000px){.bl-gal button.w4{grid-column:span 2}}
.bl-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.bl-gal button:hover img{transform:scale(1.05)}
.bl-hint{margin-top:12px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:10px 14px;font-size:14px}
.bl-side2 .btn{text-align:center}
.bl-why{grid-template-columns:minmax(0,1fr)}
@media(min-width:680px) and (max-width:960px),(min-width:1120px){.bl-why{grid-template-columns:repeat(3,minmax(0,1fr))}}
.bl-tiles{grid-template-columns:minmax(0,1fr)}
@media(min-width:820px){.bl-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
.bl-bc li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:6px}
.bl-bc li b{min-width:0}
.bl-formgrid{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.bl-mapbox .bl-legend2 svg{width:24px;height:24px;aspect-ratio:auto;background:none;border-radius:0}
.bl-bases{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
@media(min-width:700px){.bl-bases{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bl-ph h3{position:absolute;left:16px;right:16px;bottom:12px;z-index:2;color:#fff;font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:22px;line-height:1.15;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.bl-rhead{display:grid;grid-template-columns:minmax(0,1fr);gap:26px;margin-bottom:24px}
@media(min-width:861px){.bl-rhead{grid-template-columns:minmax(0,1fr) 320px;grid-template-rows:auto 1fr}.bl-rimg{grid-column:2;grid-row:1/span 2;align-self:start;position:sticky;top:92px}.bl-rhead>.bl-days{grid-column:1;grid-row:2}}
.bl-rhead h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:24px;color:var(--navy);line-height:1.2;margin:4px 0 8px!important}
.bl-rimg{display:grid;gap:8px}
.bl-rimg img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border-radius:3px;display:block}
.bl-days{list-style:none;margin:0 0 0 14px;padding:0;max-width:820px}
.bl-days li{position:relative;padding:0 0 26px 30px}
.bl-days li:last-child{padding-bottom:0}
.bl-days li:not(:last-child)::after{content:"";position:absolute;left:-3px;top:10px;bottom:-10px;width:3px;background:#f5c330}
.bl-days li::before{z-index:1;content:"";position:absolute;left:-10px;top:3px;width:12px;height:12px;border-radius:50%;background:#0b5ea8;border:3px solid #fff;box-shadow:0 0 0 1px #0b5ea8}
.bl-days .d{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.bl-days .d span{color:var(--mut);font-weight:600;letter-spacing:0;text-transform:none;margin-left:8px}
.bl-days h4{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:16.8px;color:var(--navy);margin:2px 0 4px!important}
.bl-days .star{font-style:normal;color:var(--gold);font-size:14px;margin-left:8px}
.bl-days p{font-size:14.9px;line-height:1.75;color:#444}
.bl-days p.d{font-size:12px;line-height:1.5;color:var(--blue)}
.bl-routenote{margin-top:0!important}
.bl-ovgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media(min-width:561px){.bl-ovgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bl-trav{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
@media(min-width:620px){.bl-trav{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.bl-trav{grid-template-columns:repeat(4,minmax(0,1fr))}}
.bl-mapbox svg .base{cursor:pointer;outline:none}
.bl-mapbox svg .anc{transition:transform .18s}
.bl-mapbox svg .base:hover .anc,.bl-mapbox svg .base:focus-visible .anc{transform:scale(1.25)}
.bl-mapbox svg .base:focus-visible .anc>circle{stroke:#0b5ea8;stroke-width:4}
.bl-mapbox svg .st,.bl-mapbox svg .air{pointer-events:none}
.bl-mapbox svg text{font-family:'DM Sans','DM Sans Fallback',sans-serif}
@media(max-width:600px){.bl-mapbox svg .isl,.bl-mapbox svg .reg{display:none}.bl-zoomout{padding:6px 10px;font-size:10px;min-height:32px;right:8px;top:8px}.bl-eyebrow{margin-top:10px!important;line-height:1.7}}
.bl-sky{margin-top:22px;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
.bl-sky .bl-f{flex:1 1 150px}
.bl-sky h3,.bl-sky small{flex:1 0 100%}
.bl-sky h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy)}
.bl-sky small{color:var(--mut);font-size:12.5px}
.bl-sky .btn{flex:0 0 auto}
@media(max-width:600px){.bl-sky .btn{flex:1 0 100%;text-align:center}}
.bl-sky small.warn{color:#a33a00}
.bl-clim td:nth-child(2),.bl-clim td:nth-child(3){white-space:nowrap}
@media(max-width:600px){.bl-clim .bar{display:none}.bl-clim td:nth-child(4),.bl-clim th:nth-child(4){display:none}.bl-clim th,.bl-clim td{padding:9px 8px;font-size:13.5px}.bl-clim th{font-size:11.5px}}
@media(prefers-reduced-motion:reduce){.bl-mapbox svg .anc,.bl-tile img,.bl-gal img{transition:none}}
`
