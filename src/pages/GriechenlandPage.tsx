/**
 * Destination "Griechenland" (DE /destinationen/griechenland, EN /en/destinations/greece -> /destinations/greece/)
 *
 * Ersetzt die fruehere DestinationPage-Fassung. Aus dem Artefakt "Segelurlaub Griechenland" (Stand 29.12.2026), Aufbau wie die
 * Kroatien-Seite (Praefix gr-, Farben/Buttons aus index.css): Hero, Warum + Reisedaten, sieben Reviere, neun Routen mit
 * Revierkarte (Zoom, Tabs, Klick auf einen Anker), Erlebnisse, Galerie, Reisezeit mit Package-Preisen, Anfrage, Anreise mit
 * Flugsuche, FAQ, Bildnachweise.
 *
 * - Texte DE/EN als Paare: src/data/griechenlandTexts.ts. Karte: src/data/griechenland-karte.ts (+ .svg fuer Land und Meer).
 * - Preise: Packages src/data/griechenlandPrices.ts, Porto Heli src/lib/portoHeliPrice.ts (dieselben Zahlen wie die Toernseite),
 *   EN in US-Dollar aus src/data/exchangeRate.ts. Nie als Literal in den Texten (Platzhalter {P}, {E}, {PH}, {PHE}, {PHW}).
 * - Anfrage: Routen mit Package bzw. Porto Heli werden zur Buchung geleitet, sonst sendForm('griechenland-anfrage') -> Mail ans
 *   Team + Eingangsbestaetigung (netlify/functions/contact.mjs).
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
import { phFromPp, phFromWeek } from '../lib/portoHeliPrice'
import { USD_RATE } from '../data/exchangeRate'
import { PH_SKYSCANNER_URL } from '../data/portoHeli'
import { GR_PKG, GR_PKG_FROM } from '../data/griechenlandPrices'
import { GR_ATTRACTIONS, GR_BASES, GR_CLIM_HEAD, GR_CLIMATE, GR_CREDITS, GR_FAQ, GR_FLY_MAIN, GR_FLY_MORE, GR_GALLERY, GR_OPTS, GR_ROUTES, GR_SIDE, GR_T, GR_TILES, GR_TRAVEL, GR_WHY } from '../data/griechenlandTexts'
import type { P2 } from '../data/griechenlandTexts'
import { GR_AIRPORTS, GR_ALLSTOPS, GR_BASEROUTE, GR_EXTRASTOPS, GR_LINESTOPS, GR_ORDER, GR_PTS, buildGrMap } from '../data/griechenland-karte'
import type { GrRouteKey } from '../data/griechenland-karte'

type Key = GrRouteKey | 'all'
type Area = GrRouteKey | 'beratung'

const IMG = '/images/destinationen/griechenland'
const HERO = `${IMG}/skopelos-bucht-agios-ioannis`
const WA = 'https://wa.me/436602652481'
const TABS: Key[] = ['all', ...GR_ORDER]
const AREAS: Area[] = [...GR_ORDER, 'beratung']
// Reihenfolge, in der die Karte die Haefen in der Uebersicht beschriftet (bei Platzmangel gewinnt der erste)
const OVERVIEW = ['athen', 'kalamata', 'korfu', 'kos', 'skiathos', 'portoheli', 'lefkas', 'lavrion', 'kefsued']
const WHY_ICONS = [
  <path key="a" d="M3 12c3-3 6-3 9 0s6 3 9 0M3 17c3-3 6-3 9 0s6 3 9 0" />,
  <path key="b" d="M4 21h16M5 21V9l3-2 3 2v12M13 21V5l3-2 3 2v16" />,
  <path key="c" d="M4 11h16M6 11V7a6 6 0 0 1 12 0v4M5 11l1 9h12l1-9" />,
  <path key="d" d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" />,
]

const rich = (s: string): ReactNode[] => s.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))

// ── Revierkarte ──
type Pos = [number, number, string]
const PA: Pos[] = [[13, 4, 'start'], [-13, 4, 'end'], [0, -13, 'middle'], [0, 22, 'middle'], [14, -12, 'start'], [-14, -12, 'end'], [14, 19, 'start'], [-14, 19, 'end']]
const POS: Pos[] = [[0, -10, 'middle'], [10, 5, 'start'], [-10, 5, 'end'], [0, 20, 'middle'], [9, -8, 'start'], [-9, -8, 'end'], [11, 15, 'start'], [-11, 15, 'end'], [0, -24, 'middle'], [0, 33, 'middle']]
const PB: Pos[] = [[0, -19, 'middle'], [19, 5, 'start'], [-19, 5, 'end'], [0, 30, 'middle'], [16, -13, 'start'], [-16, -13, 'end']]
const PS: Pos[] = [[8, 23, 'end'], [0, 23, 'middle'], [-12, 25, 'start'], [-15, 5, 'end'], [0, -14, 'middle']]
const extraStops = (k: GrRouteKey) => GR_ROUTES[k].extra.flatMap(x => GR_EXTRASTOPS[x] || [])
const routeIds = (k: GrRouteKey) => [...new Set([...GR_ROUTES[k].days.map(d => d[4]), ...GR_LINESTOPS[k], ...extraStops(k)])]

function targetVB(k: Key, el: SVGSVGElement): number[] {
  const ids = k === 'all' ? [...GR_ALLSTOPS, ...Object.keys(GR_AIRPORTS)] : [...routeIds(k), ...GR_ROUTES[k].air]
  const pts = ids.map(i => GR_PTS[i]).filter(Boolean)
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  let x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys)
  const narrow = el.clientWidth < 600, pad = k === 'all' ? (narrow ? 38 : 40) : (narrow ? 14 : 30)
  x0 -= pad; y0 -= pad + (narrow && k !== 'all' ? 18 : 0); x1 += pad; y1 += pad
  const ar = Math.max(0.5, el.clientWidth / Math.max(1, el.clientHeight) || 1.5)
  let w = Math.max(x1 - x0, k === 'all' ? 0 : 130), h = Math.max(y1 - y0, w / ar)
  w = Math.max(w, h * ar); h = w / ar
  return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h]
}

// ── Preise und Datum je Sprache ──
const usdUp = (n: number) => `$${(Math.ceil(Math.round(n * USD_RATE.usd * 100) / 1000) * 10).toLocaleString('en-US')}`
const usdNear = (n: number) => `$${(Math.round(Math.round(n * USD_RATE.usd * 100) / 1000) * 10).toLocaleString('en-US')}` // wie auf der Porto-Heli-Seite
const TOKENS: [Record<string, string>, Record<string, string>] = [
  { P: `€\u00a0${GR_PKG_FROM}`, PH: `€\u00a0${phFromPp.toLocaleString('de-DE')}`, PHW: `€\u00a0${phFromWeek.toLocaleString('de-DE')}`, STAND: GR_PKG.stand.split('-').reverse().join('.') },
  { P: usdUp(GR_PKG_FROM), E: `€${GR_PKG_FROM}`, PH: usdNear(phFromPp), PHE: `€${phFromPp.toLocaleString('en-US')}`, PHW: usdNear(phFromWeek), RATE: `$${USD_RATE.usd.toFixed(2)}`,
    STAND: new Date(`${GR_PKG.stand}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) },
]

// ───────────────────────────── Seite ─────────────────────────────
export default function GriechenlandPage() {
  const lang = useLang()
  const l: 0 | 1 = lang === 'en' ? 1 : 0
  const en = l === 1
  const t = (p: P2, extra?: Record<string, string>) => p[l].replace(/\{([A-Z]+)\}/g, (m, k: string) => extra?.[k] ?? TOKENS[l][k] ?? m)
  const T = GR_T
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${withSlash(en ? '/destinations/greece' : '/destinationen/griechenland')}`
  const destUrl = `${base}${withSlash(en ? '/destinations' : '/destinationen')}`
  const svg = useMemo(() => buildGrMap(l, GR_T.mapTitle[l], GR_T.mapOpen[l], Object.fromEntries(GR_ORDER.map(k => [k, GR_ROUTES[k].tab[l]])) as Record<GrRouteKey, string>), [l])
  // Gleiches Objekt bei jedem Rendern: sonst setzt React das innerHTML neu und die Karte verliert Zoom und Auswahl
  const mapHtml = useMemo(() => ({ __html: svg }), [svg])

  const [cur, setCur] = useState<Key>('all')
  const [lb, setLb] = useState<number | null>(null)
  const mapBox = useRef<HTMLDivElement>(null)
  const curRef = useRef<Key>('all')
  const orderRef = useRef<string[]>(OVERVIEW)
  const vbRef = useRef<number[]>([0, 0, 1160, 728])
  const animRef = useRef(0)

  // Anfrage
  const [req, setReq] = useState<{ base: Area; type: number; crew: number; dur: number }>({ base: 'saronisch', type: 0, crew: 0, dur: 0 })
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
    const all = curRef.current === 'all'
    const out = (r: DOMRect) => r.left < b.left + 2 || r.right > b.right - 2 || r.top < b.top + 2 || r.bottom > b.bottom - 2
    const hit = (r: DOMRect) => placed.some(q => r.left < q.right + 1 && r.right > q.left - 1 && r.top < q.bottom && r.bottom > q.top)
    el.querySelectorAll('.base.on .anc > circle, .st.on circle').forEach(c => placed.push(c.getBoundingClientRect()))
    el.querySelectorAll('.air path').forEach(p => placed.push(p.getBoundingClientRect()))
    const place = (tx: SVGElement, pos: Pos[]) => {
      tx.style.visibility = ''
      for (const [x, y, a] of pos) {
        tx.setAttribute('x', String(x)); tx.setAttribute('y', String(y)); tx.setAttribute('text-anchor', a)
        const r = tx.getBoundingClientRect()
        if (!out(r) && !hit(r)) { placed.push(r); return }
      }
      tx.style.visibility = 'hidden'
    }
    // Sehenswuerdigkeiten: nur in den Routen; bei Platzmangel Symbol leicht versetzen, erst dann ausblenden
    el.querySelectorAll<SVGElement>('.deco').forEach(g => {
      g.style.visibility = 'hidden'
      if (all) return
      const m = g.querySelector('.sy') as SVGElement
      for (const [dx, dy] of g.querySelector('text') ? [[0, 0], [-8, 3], [-14, 5], [-20, 6], [-26, 4], [-32, 0]] : [[0, 0]]) {
        m.setAttribute('transform', `translate(${dx} ${dy})`)
        const r = (m.firstElementChild as SVGElement).getBoundingClientRect()
        if (!out(r) && !hit(r)) { g.style.visibility = ''; placed.push(r); break }
      }
    })
    orderRef.current.forEach(id => { const x = el.querySelector<SVGElement>(`[data-b="${id}"] text`); if (x) place(x, PB) })
    el.querySelectorAll<SVGElement>('.deco text').forEach(x => {
      if ((x.closest('.deco') as SVGElement).style.visibility === 'hidden') x.style.visibility = 'hidden'; else place(x, PS)
    })
    el.querySelectorAll<SVGElement>('.air text').forEach(x => place(x, PA))
    orderRef.current.forEach(id => { const x = el.querySelector<SVGElement>(`[data-s="${id}"] text`); if (x) place(x, POS) })
    el.querySelectorAll<SVGElement>('.base:not(.on) text').forEach(x => { x.style.visibility = 'hidden' })
    el.querySelectorAll<SVGElement>('.lb').forEach(g => {
      g.style.visibility = ''
      if (g.classList.contains('ovl') && !all) { g.style.visibility = 'hidden'; return }
      const r = g.getBoundingClientRect()
      if (!r.width) return
      if (out(r) || hit(r)) g.style.visibility = 'hidden'; else placed.push(r)
    })
  }

  // Zoom: Ausschnitt passend zur Route, Schrift und Wellenmuster bleiben gleich gross
  const applyVB = (v: number[]) => {
    const el = getSvg()
    if (!el) return
    vbRef.current = v
    const k = v[2] / Math.max(1, el.clientWidth)
    el.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' '))
    el.querySelector('pattern')?.setAttribute('patternTransform', `scale(${k.toFixed(4)})`)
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
    const r = cur === 'all' ? null : GR_ROUTES[cur]
    const ids = new Set(cur === 'all' ? [] : routeIds(cur))
    el.querySelectorAll<SVGElement>('.rp').forEach(p => { p.classList.toggle('on', p.dataset.r === cur); p.classList.toggle('ov', cur === 'all') })
    const onP = el.querySelector('.rp.on'), ex = el.querySelector('.ex')
    if (onP && ex) onP.parentNode?.insertBefore(onP, ex)
    el.querySelectorAll<SVGElement>('.ex').forEach(p => p.classList.toggle('on', !!r && r.extra.includes(p.dataset.x || '')))
    el.querySelectorAll<SVGElement>('.st').forEach(s => s.classList.toggle('on', ids.has(s.dataset.s || '')))
    el.querySelectorAll<SVGElement>('.base').forEach(b => b.classList.toggle('on', cur === 'all' || ids.has(b.dataset.b || '')))
    orderRef.current = r ? [...new Set([...r.days.map(d => d[4]), ...ids])] : OVERVIEW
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
    if (k !== 'all') setSky(s => ({ ...s, to: GR_ROUTES[k].air[0] }))
    if (scroll) document.getElementById('routen')?.scrollIntoView()
  }
  // Klick auf einen Anker oeffnet die Route; liegen Anker eng beieinander, gewinnt der naechste
  const openBase = (g: Element | null) => {
    const k = GR_BASEROUTE[(g as SVGElement | null)?.dataset.b || '']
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
    requestAnimationFrame(() => document.getElementById(`gr-t-${n}`)?.focus())
  }

  // Lightbox: Tastatur
  useEffect(() => {
    if (lb === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLb(null)
      if (e.key === 'ArrowRight') setLb(i => (i! + 1) % GR_GALLERY.length)
      if (e.key === 'ArrowLeft') setLb(i => (i! - 1 + GR_GALLERY.length) % GR_GALLERY.length)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [lb])

  // ── Anfrage: Weiche zur Buchung ──
  const ad = +f.ad || 0, ch = +f.ch || 0
  const area = req.base === 'beratung' ? null : GR_ROUTES[req.base]
  const own = area?.offer === 'own'
  const why = ((): P2 | null => { // null = direkt buchbar, sonst Grund fuer die freie Anfrage
    if (own) return req.crew !== 0 ? T.whyOwnCrew : req.type === 0 || req.type === 2 ? T.whyOwnYacht : null
    if (!area || area.offer !== 'pkg') return T.whyCustom
    if (req.crew === 2) return T.whyBareboat
    if (req.crew === 1) return T.whyHostess
    if (req.type === 2) return T.whyMotor
    if (req.dur === 3) return T.whyFlex
    if (ad + ch > 0 && ad + ch < (req.type === 1 ? 6 : 4)) return T.whyFew
    return null
  })()
  const bookable = !why
  const bookPath = t((own ? T.phPath : T.pkgPath))
  const hint = why ? (req.base === 'beratung' ? t(T.hintAdvise) : t(why, { N: req.type === 1 ? '6' : '4' })) : t((own ? T.hintOwn : T.hintPkg))
  const areaName = (a: Area, i: 0 | 1 = l) => (a === 'beratung' ? T.advise[i] : GR_ROUTES[a].tab[i])
  const pickArea = (a: Area) => setReq(q => ({ ...q, base: a, type: a !== 'beratung' && GR_ROUTES[a].offer === 'own' ? 1 : q.type }))

  const fmtDate = (d: string) => (d ? new Date(`${d}T12:00`).toLocaleDateString(en ? 'en-US' : 'de-AT', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : t(T.sOpen))
  const sumRows: [string, string][] = [
    [t(T.sArea), areaName(req.base)],
    [t(T.sYacht), GR_OPTS.type[req.type][l]],
    [t(T.sCrew), GR_OPTS.crew[req.crew][l]],
    [t(T.sArr), fmtDate(f.date)],
    [t(T.fDur), GR_OPTS.dur[req.dur][l]],
    [t(T.sGuests), `${ad} ${T.sAd[l]}${ch ? `, ${ch} ${T.sCh[l]}` : ''}`],
  ]

  const submit = async () => {
    const badNow: string[] = []
    if (!f.date || f.date < season.min || f.date > season.max) badNow.push('date')
    if (!(+f.ad >= 1)) badNow.push('ad')
    if (f.name.trim().length < 3) badNow.push('name')
    if (!/^\S+@\S+\.\S+$/.test(f.mail.trim())) badNow.push('mail')
    setBad(badNow)
    if (badNow.length) { setErr(t(T.errFields)); document.getElementById(`gr-f-${badNow[0]}`)?.focus(); return }
    if (!agb) { setErr(t(T.errAgb)); return }
    setErr('')
    setSending(true)
    // Das Formular geht ans deutschsprachige Team: Werte immer deutsch, plus Sprache der Seite
    const ok = await sendForm('griechenland-anfrage', {
      revier: areaName(req.base, 0),
      yachtTyp: GR_OPTS.type[req.type][0],
      crew: GR_OPTS.crew[req.crew][0],
      anreise: f.date,
      reisedauer: GR_OPTS.dur[req.dur][0],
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
  const flyMain = GR_FLY_MAIN[l]
  const skyFrom = sky.from || flyMain[0][0]
  const skyTo = sky.to || (en ? 'ath' : 'cfu')
  const skyOrigin = ((): string => {
    if (skyFrom !== 'other') return skyFrom
    const v = sky.other.trim(), low = v.toLowerCase(), m = v.match(/\(([a-z]{3})\)$/i)
    if (m) return m[1]
    if (low.length < 3) return ''
    const names = (a: [string, string, string?]) => a.slice(1).filter(Boolean).map(n => n!.toLowerCase())
    const exact = GR_FLY_MORE.find(a => names(a).includes(low)), part = GR_FLY_MORE.filter(a => names(a).some(n => n.startsWith(low)))
    return exact ? exact[0] : /^[a-z]{3}$/i.test(v) ? v : part.length === 1 ? part[0][0] : ''
  })()
  const skyHref = ((): string => {
    if (!skyOrigin) return '#anreise'
    const d = (v: string) => v.slice(2).replace(/-/g, '')
    const u = `https://www.skyscanner.${en ? 'com' : 'at'}/transport/${en ? 'flights' : 'fluge'}/${skyOrigin.toLowerCase()}/${GR_AIRPORTS[skyTo][2].toLowerCase()}/${sky.out ? `${d(sky.out)}/` : ''}${sky.out && sky.back ? `${d(sky.back)}/` : ''}`
    return `${PH_SKYSCANNER_URL}&u=${encodeURIComponent(u)}`
  })()
  const onSky = (e: MouseEvt) => {
    if (skyOrigin) { trackEvent('affiliate_click', { partner: 'skyscanner', link_location: 'anreise' }); return }
    e.preventDefault()
    setSkyWarn(true)
    document.getElementById('gr-sky-other')?.focus()
  }

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: t(T.tdName),
      description: t(T.tdDesc),
      url: pageUrl,
      image: [`${base}${HERO}.jpg`, `${base}${IMG}/hydra-kleiner-hafen.jpg`, `${base}${IMG}/zakynthos-shipwreck-bay-navagio.jpg`],
      touristType: en ? ['Sailing vacation', 'Family vacation', 'Group travel'] : ['Segelurlaub', 'Familienurlaub', 'Gruppenreise'],
      includesAttraction: GR_ATTRACTIONS.map(a => ({ '@type': 'TouristAttraction', name: a[l] })),
      provider: { '@type': 'TravelAgency', name: en ? 'Yacht-Holiday' : 'Yacht-Urlaub', url: `${base}/`, telephone: '+43 1 997 15 82', email: en ? 'office@yacht-holiday.net' : 'info@yacht-urlaub.net' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: GR_FAQ.map(([q, a]) => ({ '@type': 'Question', name: t(q), acceptedAnswer: { '@type': 'Answer', text: t(a) } })),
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
  const s = (k: keyof typeof GR_T) => t(T[k])
  const offerText = (o: 'pkg' | 'req' | 'own', long = false) => s(o === 'own' ? (long ? 'priceOwnLong' : 'priceOwn') : o === 'pkg' ? (long ? 'pricePkgLong' : 'pricePkg') : 'priceReq')
  const chips = (key: 'type' | 'crew', style?: CSSProperties) => (
    <div className="gr-chips" style={style}>
      {GR_OPTS[key].map((o, i) => <button key={o[0]} type="button" className="gr-chip" aria-pressed={req[key] === i} onClick={() => setReq(q => ({ ...q, [key]: i }))}>{o[l]}</button>)}
    </div>
  )
  const faqAnswer = (a: string): ReactNode => { // "Kabinenangeboten" / "cabin offers" als Link
    const w = s('faqLink'), i = a.indexOf(w)
    return i < 0 ? a : <>{a.slice(0, i)}<Link to={s('cabinPath')}>{w}</Link>{a.slice(i + w.length)}</>
  }
  const r = cur === 'all' ? null : GR_ROUTES[cur]
  const airNote = r ? t(T.airFor, { R: r.tab[l], A: r.air.map(a => `**${GR_AIRPORTS[a][l]} (${GR_AIRPORTS[a][2]})**`).join(` ${s('airOr')} `) }) : s('airAll')
  // EN: Athen (Drehkreuz aus den USA) zuerst
  const travel = en ? [...GR_TRAVEL].sort((a, b) => +b[0].includes('ath') - +a[0].includes('ath')) : GR_TRAVEL

  return (
    <main className="gr" style={{ paddingTop: '72px' }}>
      <SEO title={s('seoTitle')} description={s('seoDesc')} image={`${HERO}.jpg`} schema={schema} />

      {/* Hero */}
      <section className="gr-hero" id="top">
        <img className="gr-scene" src={`${HERO}.webp`} srcSet={`${HERO}-960.webp 960w, ${HERO}.webp 1920w`} sizes="100vw" alt={s('heroAlt')} fetchPriority="high" width={1920} height={1079} />
        <div className="container gr-hero-in">
          <p className="gr-crumbs"><Link to={s('destPath')}>{s('crumbDest')}</Link> › {s('crumbHere')}</p>
          <div className="gr-badges"><span className="gr-badge">{s('badge')}</span></div>
          <p className="gr-eyebrow">{s('eyebrow')}</p>
          <h1>{s('h1')}</h1>
          <p className="gr-lead">{s('lead')}</p>
          <div className="gr-ctas">
            <a className="btn btn-gold" href="#anfrage">{s('ctaOffer')}</a>
            <a className="btn gr-ghost" href="#routen">{s('ctaRoutes')}</a>
          </div>
        </div>
      </section>

      {/* Warum Griechenland + Reisedaten */}
      <section className="gr-band">
        <div className="container gr-two">
          <div>
            <p className="gr-kick">{s('whyKick')}</p>
            <h2>{s('whyH2')}</h2>
            <p className="gr-intro">{s('whyIntro')}</p>
            <div className="gr-why">
              {GR_WHY.map(([h, p], i) => (
                <div key={h[0]}><svg viewBox="0 0 24 24" aria-hidden="true">{WHY_ICONS[i]}</svg><span><b>{h[l]}</b><p>{p[l]}</p></span></div>
              ))}
            </div>
            <p className="gr-answer">{rich(s('answer'))}</p>
          </div>
          <aside className="gr-side" aria-label={s('sideH')}>
            <h3>{s('sideH')}</h3>
            <table><tbody>{GR_SIDE.map(([k, v]) => <tr key={k[0]}><td>{k[l]}</td><td>{t(v)}</td></tr>)}</tbody></table>
            <a className="btn btn-gold" href="#anfrage">{s('sideBtn')}</a>
          </aside>
        </div>
      </section>

      {/* Reviere */}
      <section className="gr-band gray" id="basen">
        <div className="container">
          <p className="gr-kick">{s('basesKick')}</p>
          <h2>{s('basesH2')}</h2>
          <p className="gr-intro">{s('basesIntro')}</p>
          <div className="gr-bases">
            {GR_BASES.map(b => (
              <article className={`gr-bc${b.wide ? ' wide' : ''}`} key={b.route}>
                <div className="gr-ph"><img src={`${IMG}/${b.img}.webp`} alt={b.alt[l]} loading="lazy" decoding="async" width={900} height={506} /><h3>{b.name[l]}</h3></div>
                <div className="bd">
                  <p className="tag">{b.tag[l]}</p><p style={{ fontSize: '.95rem' }}>{b.text[l]}</p>
                  <ul><li><b>{s('lAir')}</b>{b.air[l]}</li><li><b>{s('lBest')}</b>{b.best[l]}</li><li><b>{s('lHi')}</b>{b.hi[l]}</li><li><b>{s('lPrice')}</b>{offerText(b.price, true)}</li></ul>
                  <div className="row">
                    <button className="btn btn-navy" type="button" onClick={() => showRoute(b.route, true)}>{s('viewRoute')}</button>
                    {b.price === 'own' ? <Link className="lk" to={s('phPath')}>{s('lkOwn')}</Link>
                      : b.price === 'pkg' ? <Link className="lk" to={s('pkgPath')}>{s('lkPkg')}</Link>
                        : <a className="lk" href="#anfrage" onClick={() => pickArea(b.route)}>{s('lkReq')}</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Routen */}
      <section className="gr-band" id="routen">
        <div className="container">
          <p className="gr-kick">{s('routesKick')}</p>
          <h2>{s('routesH2')}</h2>
          <p className="gr-intro">{s('routesIntro')}</p>
          <div className="gr-tabs" role="tablist" aria-label={s('tabsLabel')} onKeyDown={onTabKey}>
            {TABS.map((k, i) => (
              <button key={k} className="gr-tab" role="tab" type="button" id={`gr-t-${k}`} aria-selected={cur === k} aria-controls={`gr-route-${k}`} tabIndex={cur === k ? 0 : -1} onClick={() => showRoute(k)}>
                {k === 'all' ? s('tabAll') : GR_ROUTES[k].tab[l]}<small>{k === 'all' ? s('tabAllSub') : i <= 3 ? `${s('ionGroup')} ${'I'.repeat(i)}` : s('nights7')}</small>
              </button>
            ))}
          </div>
          <figure className="gr-mapbox">
            <div className="gr-mapwrap">
              <button className="btn btn-navy gr-zoomout" type="button" hidden={cur === 'all'} onClick={() => showRoute('all')}>{s('zoomOut')}</button>
              <div ref={mapBox} onClick={onMapClick} onKeyDown={onMapKey} dangerouslySetInnerHTML={mapHtml} />
            </div>
            <div className="gr-legend2">
              <span><svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="21" fill="#e3b83a" /><g fill="none" stroke="#2b2b2b" strokeWidth="3.6" strokeLinecap="round" transform="scale(.58)"><circle cy="-17" r="6" /><path d="M0 -11V20M-11 -3H11M-19 5Q-17 21 0 21Q17 21 19 5" /></g></svg>{s('lgBase')}</span>
              <span><i className="dot" />{s('lgStop')}</span>
              <span><i className="ln" />{s('lgRoute')}</span>
              <span><i className="ln dash" />{s('lgExtra')}</span>
              <span><svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0 -18L4 -6L18 2V6L4 2L3 12L8 16V18L0 16L-8 18V16L-3 12L-4 2L-18 6V2L-4 -6Z" fill="#2b2b2b" /></svg>{s('lgAir')}</span>
            </div>
            <figcaption>{s('mapCap')}</figcaption>
          </figure>
          {/* Alle Routen stehen immer im HTML (Snapshot, Suche ohne JavaScript); die nicht gewaehlten nur per hidden ausgeblendet */}
          <div id="gr-route" aria-live="polite">
            <div id="gr-route-all" role="tabpanel" aria-labelledby="gr-t-all" hidden={cur !== 'all'}>
              <div className="gr-ovgrid">
                {GR_ORDER.map(k => {
                  const x = GR_ROUTES[k]
                  return (
                    <button key={k} className="gr-ovc" type="button" onClick={() => showRoute(k, true)}>
                      <em>{x.tab[l]} · {x.sm} {s('sm')}</em><b>{x.title[l]}</b><span>{s(x.offer === 'own' ? 'ovOwn' : x.offer === 'pkg' ? 'ovPkg' : 'ovReq')}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            {GR_ORDER.map(k => {
              const r = GR_ROUTES[k]
              const fri = k === 'portoheli'
              return (
                <div key={k} id={`gr-route-${k}`} role="tabpanel" aria-labelledby={`gr-t-${k}`} hidden={cur !== k}>
                  <div className="gr-rhead">
                    <div>
                      <p className="gr-kick">{r.tab[l]} · {s('nights7')} · {s('ca')} {r.sm} {s('sm')}</p>
                      <h3>{r.title[l]}</h3><p>{r.intro[l]}</p>
                      <div className="gr-facts"><span>{s(fri ? 'chFri' : 'chSat')}</span><span>{s('loop')}</span><span className="hi">{offerText(r.offer, true)}</span></div>
                    </div>
                    <div className="gr-rimg">
                      <img src={`${IMG}/${r.img}.webp`} alt={r.alt[l]} loading="lazy" decoding="async" width={900} height={563} />
                      {r.img2 && <img src={`${IMG}/${r.img2[0]}.webp`} alt={r.img2[1][l]} loading="lazy" decoding="async" width={900} height={563} />}
                    </div>
                    <ol className="gr-days" onMouseOver={hover}>
                      {r.days.map((d, i) => (
                        <li key={i} className={d[3] ? 'hi' : ''} data-s={d[4]}>
                          <p className="d">{s('day')} {i + 1}<span>{i ? `${s('ca')} ${d[0]} ${s('sm')}` : s(fri ? 'arrFri' : 'arrSat')}</span></p>
                          <h4>{d[1][l]}{d[3] ? <i className="star" role="img" aria-label={s('hiLabel')} title={s('hiLabel')}>★</i> : null}</h4><p>{d[2][l]}</p>
                        </li>
                      ))}
                      <li><p className="d">{s('day')} 8<span>{s(fri ? 'depFri' : 'depSat')}</span></p><h4>{r.days[0][1][l]}</h4><p>{s('checkout')}</p></li>
                    </ol>
                  </div>
                  <p className="gr-routenote">{s('routeNote')}</p>
                  <div className="gr-ext">
                    <div><p className="gr-kick gold">{r.tip[0][l]}</p><h3>{r.tip[1][l]}</h3><p>{r.tip[2][l]}</p></div>
                    <div className="gr-extbtns">
                      {r.offer === 'own' ? <Link className="btn btn-gold" to={s('phPath')}>{s('btnDates')}</Link> : (
                        <>
                          {r.offer === 'pkg' && <Link className="btn gr-ghost" to={s('pkgPath')}>{s('btnPkg')}</Link>}
                          <a className="btn btn-gold" href="#anfrage" onClick={() => pickArea(k)}>{s('askRoute')}</a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Erlebnisse */}
      <section className="gr-band gray" id="erlebnisse">
        <div className="container">
          <p className="gr-kick">{s('expKick')}</p>
          <h2>{s('expH2')}</h2>
          <p className="gr-intro">{s('expIntro')}</p>
          <div className="gr-tiles">
            {GR_TILES.map(([img, alt, h, p]) => (
              <div className="gr-tile" key={img}><img src={`${IMG}/${img}.webp`} alt={alt[l]} loading="lazy" decoding="async" width={800} height={450} /><div><h3>{h[l]}</h3><p>{p[l]}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Galerie */}
      <section className="gr-band" id="galerie">
        <div className="container">
          <p className="gr-kick">{s('galKick')}</p>
          <h2>{s('galH2')}</h2>
          <p className="gr-intro">{s('galIntro')}</p>
          <div className="gr-gal">
            {GR_GALLERY.map(([img, alt, wide], i) => (
              <button type="button" key={img} className={wide ? 'w' : ''} aria-label={`${s('galOpen')}: ${alt[l]}`} onClick={() => setLb(i)}>
                <img src={`${IMG}/${img}-s.webp`} alt={alt[l]} loading="lazy" decoding="async" width={720} height={405} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reisezeit */}
      <section className="gr-band gray" id="reisezeit">
        <div className="container">
          <p className="gr-kick">{s('climKick')}</p>
          <h2>{s('climH2')}</h2>
          <p className="gr-intro">{rich(s('climIntro'))}</p>
          <div className="gr-climwrap">
            <table className="gr-clim">
              <thead><tr>{GR_CLIM_HEAD.map(h => <th key={h[0]}>{h[l]}</th>)}</tr></thead>
              <tbody>
                {GR_CLIMATE.map(([m, air, sea, txt, top], i) => {
                  const deg = (c: number) => (en ? `${Math.round(c * 1.8 + 32)} °F (${c} °C)` : `${c} °C`)
                  return (
                    <tr key={m[0]} className={top ? 'top' : ''}>
                      <td><b>{m[l]}</b></td>
                      <td><span className="bar" style={{ width: (air - 14) * 4 }} />{deg(air)}</td>
                      <td><span className="bar" style={{ width: (sea - 13) * 5 }} />{deg(sea)}</td>
                      <td>{txt[l]}</td>
                      <td>{s('from')} {en ? usdUp(GR_PKG.months[i]) : `€ ${GR_PKG.months[i]}`}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="gr-note2">{s('climNote')}</p>
        </div>
      </section>

      {/* Anfrage */}
      <section className="gr-band" id="anfrage">
        <div className="container">
          <p className="gr-kick">{s('reqKick')}</p>
          <h2>{s('reqH2')}</h2>
          <p className="gr-intro">{s('reqIntro')}</p>
          {done !== null ? (
            <div className="gr-done" role="status">
              <h3>{t(T.doneH, { N: done })}</h3>
              <p>{s('doneP')}</p>
              <div className="gr-row">
                <a className="btn gr-wa" href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <button className="btn btn-navy" type="button" onClick={() => { setDone(null); setAgb(false) }}>{s('doneNew')}</button>
              </div>
            </div>
          ) : (
            <div className="gr-req">
              <form data-form-name="griechenland-anfrage" noValidate onSubmit={e => { e.preventDefault(); if (!bookable) submit() }}>
                <div className="gr-card"><h3>{s('step1')}</h3>
                  <div className="gr-chips">{AREAS.map(a => <button key={a} type="button" className="gr-chip" aria-pressed={req.base === a} onClick={() => pickArea(a)}>{areaName(a)}</button>)}</div>
                  <p className="gr-hint">{hint}</p></div>
                <div className="gr-card"><h3>{s('step2')}</h3>{chips('type', { marginBottom: 12 })}{chips('crew')}</div>
                {bookable && area && (
                  <div className="gr-pkg">
                    <span className="gr-badge">{s(own ? 'ownBadge' : 'pkgBadge')}</span>
                    <h3>{area.tab[l]}: {offerText(area.offer, true)}</h3>
                    <p>{s(own ? 'ownP' : 'pkgP')}</p>
                    <ul>{(own ? [s('ownLi1'), s('ownLi2'), area.title[l]] : [s('pkgLi1'), `${s('pkgLi2')} ${area.title[l]}`, s('pkgLi3')]).map(x => <li key={x}>{x}</li>)}</ul>
                    <div className="gr-row"><Link className="btn btn-gold" to={bookPath} target="_blank" rel="noopener">{s('btnFree')}</Link></div>
                    {!own && <p className="why2"><b>{s('pkgWhyB')}</b> {s('pkgWhyP')}</p>}
                  </div>
                )}
                <div className="gr-card"><h3>{s('step3')}</h3>
                  <div className="gr-formgrid">
                    <label className="gr-f">{s('fArr')}<input id="gr-f-date" className="gr-inp" type="date" min={season.min} max={season.max} required aria-invalid={bad.includes('date') || undefined} value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></label>
                    <label className="gr-f">{s('fDur')}<select className="gr-inp" value={req.dur} onChange={e => setReq({ ...req, dur: +e.target.value })}>{GR_OPTS.dur.map((o, i) => <option key={o[0]} value={i}>{o[l]}</option>)}</select></label>
                    <label className="gr-f">{s('fAd')}<input id="gr-f-ad" className="gr-inp" type="number" min={1} max={12} required aria-invalid={bad.includes('ad') || undefined} value={f.ad} onChange={e => setF({ ...f, ad: e.target.value })} /></label>
                    <label className="gr-f">{s('fCh')}<input className="gr-inp" type="number" min={0} max={10} value={f.ch} onChange={e => setF({ ...f, ch: e.target.value })} /></label>
                  </div></div>
                {!bookable && (
                  <div className="gr-card"><h3>{s('step4')}</h3>
                    <div className="gr-formgrid">
                      <label className="gr-f">{s('fName')}<input id="gr-f-name" className="gr-inp" autoComplete="name" required aria-invalid={bad.includes('name') || undefined} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
                      <label className="gr-f">{s('fMail')}<input id="gr-f-mail" className="gr-inp" type="email" autoComplete="email" required aria-invalid={bad.includes('mail') || undefined} value={f.mail} onChange={e => setF({ ...f, mail: e.target.value })} /></label>
                      <label className="gr-f">{s('fTel')}<input className="gr-inp" type="tel" autoComplete="tel" value={f.tel} onChange={e => setF({ ...f, tel: e.target.value })} /></label>
                    </div>
                    <label className="gr-f" style={{ marginTop: 14 }}>{s('fMsg')}<textarea className="gr-inp" rows={3} placeholder={s('fMsgPh')} value={f.msg} onChange={e => setF({ ...f, msg: e.target.value })} /></label>
                    <RecaptchaHinweis />
                  </div>
                )}
              </form>
              <aside className="gr-side2" aria-live="polite">
                <h3>{s('sumH')}</h3>
                <dl>{sumRows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <ul><li>{s('li1')}</li><li>{s('li2')}</li><li>{s('li3')}</li></ul>
                {bookable ? (
                  <>
                    <Link className="btn btn-gold" to={bookPath} target="_blank" rel="noopener">{s('btnFree')}</Link>
                    <p className="note">{s('sideNote')}</p>
                  </>
                ) : (
                  <>
                    <label className="chk"><input type="checkbox" checked={agb} onChange={e => setAgb(e.target.checked)} /><span>{s('agbA')} <Link to={s('agbPath')}>{s('agbLink')}</Link>.</span></label>
                    {err && <p className="gr-err" role="alert">{err}</p>}
                    <button className="btn btn-gold" type="button" disabled={sending} onClick={submit}>{s(sending ? 'sending' : 'submit')}</button>
                  </>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Anreise */}
      <section className="gr-band gray" id="anreise">
        <div className="container">
          <p className="gr-kick">{s('travKick')}</p>
          <h2>{s('travH2')}</h2>
          <p className="gr-intro">{s('travIntro')}</p>
          <p className="gr-airnote" aria-live="polite">{rich(airNote)}{r && <> <a href="#routen">{s('changeRoute')}</a></>}</p>
          <div className="gr-trav">
            {travel.map(([ids, h, p], i) => {
              const top = !!r && ids.some(a => r.air.includes(a))
              return (
                <div key={ids[0]} className={top ? 'top' : ''} style={{ order: top ? -1 : i }}>
                  {top && <span className="gr-badge">{s('airFit')}</span>}
                  <h3>{h[l]}</h3><p>{p[l]}</p>
                </div>
              )
            })}
          </div>
          <div className="gr-sky" role="group" aria-label={s('skyH')}>
            <h3>{s('skyH')}</h3>
            <label className="gr-f">{s('skyFrom')}<select className="gr-inp" value={skyFrom} onChange={e => { setSky({ ...sky, from: e.target.value }); setSkyWarn(false) }}>{flyMain.map(([c, n]) => <option key={c} value={c}>{n}</option>)}<option value="other">{s('skyOtherOpt')}</option></select></label>
            {skyFrom === 'other' && (
              <label className="gr-f">{s('skyOther')}<input id="gr-sky-other" className="gr-inp" list="gr-sky-list" autoComplete="off" placeholder={s('skyOtherPh')} aria-describedby={skyWarn ? 'gr-sky-hint' : undefined} value={sky.other} onChange={e => { setSky({ ...sky, other: e.target.value }); setSkyWarn(false) }} />
                <datalist id="gr-sky-list">{GR_FLY_MORE.map(a => <option key={a[0]} value={`${(en && a[2]) || a[1]} (${a[0]})`} />)}</datalist></label>
            )}
            <label className="gr-f">{s('skyTo')}<select className="gr-inp" value={skyTo} onChange={e => setSky({ ...sky, to: e.target.value })}>{Object.entries(GR_AIRPORTS).map(([id, a]) => <option key={id} value={id}>{a[l]} ({a[2]})</option>)}</select></label>
            <label className="gr-f">{s('skyOut')}<input className="gr-inp" type="date" value={sky.out} onChange={e => setSky({ ...sky, out: e.target.value })} /></label>
            <label className="gr-f">{s('skyBack')}<input className="gr-inp" type="date" value={sky.back} onChange={e => setSky({ ...sky, back: e.target.value })} /></label>
            <a className="btn btn-navy" href={skyHref} target="_blank" rel="sponsored noopener noreferrer" onClick={onSky}>{s('skyGo')}</a>
            {skyWarn && <small id="gr-sky-hint" role="alert" className="warn">{s('skyHint')}</small>}
            <small>{s('skyAd')}</small>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="gr-band" id="faq">
        <div className="container" style={{ maxWidth: 900 }}>
          <p className="gr-kick">FAQ</p>
          <h2 style={{ marginBottom: '1.4rem' }}>{s('faqH')}</h2>
          {GR_FAQ.map(([q, a]) => <details key={q[0]}><summary>{q[l]}</summary><p>{faqAnswer(t(a))}</p></details>)}
        </div>
      </section>

      {/* Beratung */}
      <section className="gr-band gray" id="beratung">
        <div className="container">
          <div className="gr-cta">
            <div><p className="gr-kick gold">{s('ctaKick')}</p><h2>{s('ctaH2')}</h2><p>{s('ctaP')}</p></div>
            <div className="act">
              <a className="btn btn-gold" href="#anfrage">{s('sideBtn')}</a>
              <a className="btn gr-wa" href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp +43 660 2652481</a>
              <small>{s('ctaPhone')}</small>
            </div>
          </div>
          <p className="gr-credits">{s('credits')}</p>
          <p className="gr-credits">{s('creditsWm')} {GR_CREDITS.map(([de, enN, who, href, lic], i) => (
            <span key={de}>{i ? ' · ' : ''}<a href={href} target="_blank" rel="noopener noreferrer">{en ? enN : de}</a>, {lic ? <a href={lic} target="_blank" rel="noopener noreferrer license">{who}</a> : who}</span>
          ))}</p>
        </div>
      </section>

      {/* Lightbox */}
      {lb !== null && (
        <div className="gr-lb" role="dialog" aria-modal="true" aria-label={s('lbLabel')} onClick={e => { if (e.target === e.currentTarget) setLb(null) }}>
          <button className="btn btn-navy x" type="button" aria-label={s('lbClose')} onClick={() => setLb(null)} autoFocus>✕</button>
          <button className="btn btn-navy nv pv" type="button" aria-label={s('lbPrev')} onClick={() => setLb((lb - 1 + GR_GALLERY.length) % GR_GALLERY.length)}>‹</button>
          <img src={`${IMG}/${GR_GALLERY[lb][0]}.webp`} alt={GR_GALLERY[lb][1][l]} />
          <p>{GR_GALLERY[lb][1][l]}</p>
          <button className="btn btn-navy nv nx" type="button" aria-label={s('lbNext')} onClick={() => setLb((lb + 1) % GR_GALLERY.length)}>›</button>
        </div>
      )}

      <style>{CSS}</style>
    </main>
  )
}

// Stile der Seite (Praefix gr-), wie auf der Kroatien-Seite; Farben/Buttons kommen aus index.css
const CSS = `
.gr{--navy:#071b2f;--navy2:#0f2d47;--navy3:#0d1e2e;--blue:#0275b2;--blue2:#0369a1;--sky:#0ea5e9;--pale:#e0f2fe;--gold:#f59e0b;--gold2:#fbbf24;--g1:#f4f7fa;--g2:#e2e8f0;--ink:#1e293b;--mut:#64748b;--wa:#25d366;color:var(--ink)}
.gr [id]{scroll-margin-top:90px}
.gr a:not(.btn){color:var(--blue)}
.gr h1,.gr h2,.gr h3,.gr h4,.gr p{margin:0}
.gr-hero{position:relative;color:#fff;background:var(--navy);overflow:hidden;min-height:min(78vh,700px);display:flex;align-items:flex-end}
.gr-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.gr-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,.2) 20%,rgba(7,27,47,.55) 55%,rgba(7,27,47,.9))}
.gr-hero-in{position:relative;z-index:2;padding-bottom:56px;padding-top:96px;width:100%}
.gr-crumbs{font-size:12.8px;color:#fff;margin-bottom:14px!important;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.gr .gr-crumbs a{color:inherit;text-decoration:none}
.gr .gr-crumbs a:hover{text-decoration:underline}
.gr-badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.gr-badge{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:3px;background:var(--gold);color:var(--navy)}
.gr-eyebrow{font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.gr-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(34px,5.2vw,58px);line-height:1.05;margin:10px 0 14px;max-width:860px;text-wrap:balance;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.gr-lead{font-size:clamp(17px,1.6vw,20px);max-width:660px;color:rgba(255,255,255,.92);text-shadow:0 2px 14px rgba(0,0,0,.35)}
.gr-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.gr .btn.gr-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
.gr .btn.gr-wa{background:var(--wa);color:var(--navy);box-shadow:none}
.gr-band{padding:clamp(40px,5vw,72px) 0}
.gr-band.gray{background:var(--g1)}
.gr-kick{font-size:13.6px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--blue);margin-bottom:6px!important}
.gr-kick.gold{color:var(--gold2)}
.gr h2{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:10px!important;text-wrap:balance}
.gr-intro{max-width:720px;margin-bottom:28px!important;color:#334155}
.gr-two{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
@media(max-width:960px){.gr-two{grid-template-columns:minmax(0,1fr)}}
.gr-why{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px}
.gr-why>div{display:flex;gap:14px}
.gr-why svg{flex:none;width:44px;height:44px;padding:11px;border-radius:50%;background:var(--navy);stroke:var(--gold);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.gr-why b{display:block;color:var(--navy)}
.gr-why p{font-size:15px}
.gr-answer{margin-top:26px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:16px 20px;font-size:15.5px}
.gr-answer b{color:var(--navy)}
.gr-side{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px}
@media(max-width:960px){.gr-side{position:static}}
.gr-side h3{font-size:17.6px;margin-bottom:12px!important;color:#fff}
.gr-side table{width:100%;border-collapse:collapse;font-size:14px}
.gr-side td{padding:8px 0;border-top:1px solid rgba(255,255,255,.12);vertical-align:top}
.gr-side td:first-child{color:rgba(255,255,255,.65);width:42%;padding-right:8px}
.gr-side .btn{width:100%;margin-top:18px}
.gr-bc{background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden;display:flex;flex-direction:column}
.gr-ph{position:relative;aspect-ratio:16/10;background:linear-gradient(180deg,#0f2d47,#0275b2 70%,#0ea5e9);overflow:hidden}
.gr-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gr-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(7,27,47,.7))}
.gr-bc .bd{padding:18px 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.gr-bc .tag{font-weight:700;color:var(--blue);font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.gr-bc ul{list-style:none;margin:0;padding:10px 0;border-top:1px solid var(--g2);border-bottom:1px solid var(--g2);display:grid;gap:5px;font-size:14.5px}
.gr-bc li b{color:var(--navy);display:inline-block;min-width:92px}
.gr-bc .btn{margin-top:auto;align-self:flex-start}
.gr-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.gr-tab{font:700 13px/1.2 "DM Sans","DM Sans Fallback",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 18px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px;text-align:left}
.gr-tab small{display:block;font-weight:500;text-transform:none;letter-spacing:0;color:var(--mut);font-size:12.5px;margin-top:2px}
.gr-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.gr-tab[aria-selected=true] small{color:rgba(255,255,255,.7)}
.gr-legend2{display:flex;flex-wrap:wrap;gap:6px 18px;background:#eeebe6;padding:12px 16px;border-radius:0 0 4px 4px;font-style:italic;font-size:14px;color:#555;box-shadow:0 2px 12px rgba(0,0,0,.1)}
.gr-legend2 span{display:inline-flex;align-items:center;gap:7px}
.gr-legend2 svg{width:24px;height:24px}
.gr-legend2 .dot{width:11px;height:11px;border-radius:50%;background:#0b5ea8;display:inline-block}
.gr-legend2 .ln{background:#e3b83a;width:30px;height:4px;border-radius:2px;display:inline-block}
.gr-legend2 .dash{background:repeating-linear-gradient(90deg,#e3b83a 0 8px,transparent 8px 13px)}
.gr-facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.gr-facts span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:4px 10px;color:var(--navy)}
.gr-ext{margin-top:28px;background:var(--navy);color:#fff;border-radius:3px;padding:24px 28px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}
.gr-ext>div{flex:1 1 360px}
.gr-ext h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:21px;margin:4px 0 6px!important;color:#fff}
.gr-ext p{color:rgba(255,255,255,.88)}
.gr-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}
.gr-tile{position:relative;border-radius:3px;overflow:hidden;min-height:300px;display:flex;align-items:flex-end;color:#fff;background:var(--navy)}
.gr-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.gr-tile:hover img{transform:scale(1.04)}
.gr-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,0) 30%,rgba(7,27,47,.9))}
.gr-tile div{position:relative;z-index:2;padding:20px 22px}
.gr-tile h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;margin-bottom:4px!important;color:#fff}
.gr-tile p{font-size:15px;color:rgba(255,255,255,.92)}
.gr-lb{position:fixed;inset:0;z-index:1000;background:rgba(7,27,47,.94);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px}
.gr-lb img{max-width:min(1400px,100%);max-height:82vh;object-fit:contain;border-radius:3px}
.gr-lb p{color:rgba(255,255,255,.88);font-size:14px;text-align:center}
.gr-lb .x{position:absolute;top:14px;right:16px}
.gr-lb .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;padding:0}
.gr-lb .pv{left:12px}.gr-lb .nx{right:12px}
.gr-climwrap{overflow-x:auto}
.gr-clim{width:100%;border-collapse:collapse;font-size:14.5px;background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden}
.gr-clim th,.gr-clim td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--g2)}
.gr-clim th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.gr-clim tr.top td:first-child::after{content:"Top";margin-left:8px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:1px}
.gr-clim .bar{display:inline-block;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--sky),var(--blue));vertical-align:middle;margin-right:8px}
.gr-note2{font-size:13px;color:var(--mut);margin-top:10px!important}
.gr-req{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start}
@media(max-width:960px){.gr-req{grid-template-columns:minmax(0,1fr)}}
.gr-card{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;margin-bottom:18px}
.gr-card h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy);margin-bottom:10px!important}
.gr-chips{display:flex;flex-wrap:wrap;gap:8px}
.gr-chip{font:inherit;font-size:14.5px;padding:10px 14px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px}
.gr-chip[aria-pressed=true]{border-color:var(--navy);background:var(--navy);color:#fff}
.gr-formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
.gr-f{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600;color:var(--navy)}
.gr-inp{font:inherit;font-size:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:3px;color:var(--ink);background:#fff;width:100%}
.gr-inp[aria-invalid=true]{border-color:#dc2626}
.gr-err{font-size:13.6px;color:#fecaca;font-weight:600;background:rgba(220,38,38,.18);padding:8px 10px;border-radius:3px}
.gr-side2{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px;display:flex;flex-direction:column;gap:14px}
@media(max-width:960px){.gr-side2{position:static}}
.gr-side2 h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:#fff}
.gr-side2 dl{margin:0;display:grid;gap:7px;font-size:14.5px;border-top:1px solid rgba(255,255,255,.18);padding-top:14px}
.gr-side2 dl div{display:flex;justify-content:space-between;gap:12px}
.gr-side2 dt{color:rgba(255,255,255,.65)}
.gr-side2 dd{margin:0;text-align:right;font-weight:600}
.gr-side2 ul{margin:0;padding-left:18px;font-size:13px;color:rgba(255,255,255,.82);display:grid;gap:3px}
.gr-side2 .chk{display:flex;gap:10px;font-size:13px;color:rgba(255,255,255,.92);cursor:pointer;align-items:flex-start}
.gr-side2 .chk input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--gold)}
.gr-side2 .chk a{color:#fff!important}
.gr-side2 .note{font-size:12.8px;color:rgba(255,255,255,.7);text-align:center}
.gr-side2 .btn:disabled{background:#94a3b8;box-shadow:none;cursor:not-allowed}
.gr-done{background:#fff;border:2px solid var(--navy);border-radius:3px;padding:32px;display:flex;flex-direction:column;gap:14px;max-width:820px}
.gr-done h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:26px;color:var(--navy)}
.gr-row{display:flex;gap:12px;flex-wrap:wrap}
.gr-airnote{margin:-6px 0 18px!important;padding:10px 14px;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;font-size:15px}
.gr .gr-airnote a{font-weight:600}
.gr-trav>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;display:flex;flex-direction:column;gap:8px;transition:border-color .3s,box-shadow .3s}
.gr-trav>div.top{border:2px solid var(--blue);box-shadow:0 6px 20px rgba(2,117,178,.15)}
.gr-trav h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:var(--navy)}
.gr-trav small{font-size:13px;color:var(--mut)}
.gr-trav .gr-badge{align-self:flex-start}
.gr details{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:16px 20px;margin-bottom:10px}
.gr summary{font-weight:700;color:var(--navy);cursor:pointer}
.gr details p{margin-top:10px!important}
.gr-cta{background:var(--navy);color:#fff;border-radius:3px;padding:clamp(26px,4vw,44px);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
.gr-cta h2{color:#fff}
.gr-cta p{color:rgba(255,255,255,.9);max-width:620px}
.gr-cta>div:first-child{flex:1 1 420px}
.gr-cta .act{display:flex;flex-direction:column;gap:10px}
.gr-cta .act small{font-size:13px;color:rgba(255,255,255,.75);text-align:center}
.gr-credits{margin-top:18px!important;font-size:12px;color:var(--mut)}
@media(prefers-reduced-motion:reduce){.gr *{scroll-behavior:auto}}
.gr [hidden]{display:none!important}
@media(max-width:600px){.gr-tabs{flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.gr-tab{flex:none;scroll-snap-align:start}}
.gr-mapbox{margin:0 0 30px}
.gr-mapwrap{position:relative}
.gr-zoomout{position:absolute;right:12px;top:12px;z-index:3;padding:9px 14px;font-size:11.5px;min-height:38px}
.gr-mapbox svg{width:100%;height:auto;aspect-ratio:3/2;display:block;border-radius:4px 4px 0 0;background:#58a8dc;touch-action:pan-y}
@media(max-width:600px){.gr-mapbox svg{aspect-ratio:4/5}}
.gr-mapbox svg .z{transform:scale(var(--k,1))}
.gr-mapbox svg .rp{stroke:#fff;stroke-opacity:.55;stroke-width:2.2;stroke-dasharray:2 7;fill:none;stroke-linecap:round;stroke-linejoin:round;transition:stroke .3s}
.gr-mapbox svg .rp.on{stroke:#e3b83a;stroke-opacity:1;stroke-width:5;stroke-dasharray:none}
.gr-mapbox svg .rp.ov{stroke:#e3b83a;stroke-opacity:.95;stroke-width:3.2;stroke-dasharray:none}
.gr-mapbox svg .ex{fill:none;stroke:#e3b83a;stroke-width:3.5;stroke-dasharray:9 7;stroke-linecap:round;opacity:0;transition:opacity .3s}
.gr-mapbox svg .ex.on{opacity:.95}
.gr-mapbox svg .st,.gr-mapbox svg .base{transition:opacity .3s}
.gr-mapbox svg .st{opacity:0}
.gr-mapbox svg .st.on{opacity:1}
.gr-mapbox svg .st.hl circle{r:8}
.gr-mapbox svg .base{opacity:.6}
.gr-mapbox svg .base.on{opacity:1}
.gr-mapbox figcaption{font-size:12.8px;color:var(--mut);margin-top:8px;text-align:center}
.gr-facts span.hi{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.gr-routenote{font-size:13.5px;color:var(--mut);margin:-6px 0 0 14px!important}
.gr-extbtns{flex:0 1 auto!important;display:flex;gap:10px;flex-wrap:wrap}
.gr-ovc{background:#fff;border:2px solid var(--g2);border-radius:3px;padding:18px;cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:6px}
.gr-ovc:hover{border-color:var(--blue)}
.gr-ovc b{color:var(--navy);font-size:17px}
.gr-ovc span{font-size:14.5px;color:#444}
.gr-ovc em{font-style:normal;font-size:13px;font-weight:700;color:var(--blue)}
.gr-bc .row{margin-top:auto;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.gr-bc .row .btn{padding:12px 16px;margin-top:0}
.gr-bc .row a.lk{font-size:14px;font-weight:600}
.gr-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:150px;grid-auto-flow:dense;gap:10px}
@media(min-width:700px){.gr-gal{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:170px}}
@media(min-width:1000px){.gr-gal{grid-template-columns:repeat(4,minmax(0,1fr))}}
.gr-gal button{padding:0;border:0;cursor:zoom-in;border-radius:3px;overflow:hidden;background:var(--g2)}
.gr-gal button.w{grid-column:span 2}
.gr-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.gr-gal button:hover img{transform:scale(1.05)}
.gr-hint{margin-top:12px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:10px 14px;font-size:14px}
.gr-pkg{background:#fff;border:2px solid var(--gold);border-radius:3px;padding:22px;margin-bottom:18px;box-shadow:0 6px 20px rgba(7,27,47,.08)}
.gr-pkg h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;color:var(--navy);margin:8px 0 6px!important}
.gr-pkg p{font-size:15px;margin-bottom:10px!important}
.gr-pkg ul{margin:0 0 14px 18px;font-size:14.5px;padding:0}
.gr-pkg li{margin:3px 0}
.gr-pkg .why2{font-size:13.5px;color:var(--mut);margin:14px 0 0!important;border-top:1px solid var(--g2);padding-top:12px}
.gr-pkg .why2 b{color:var(--ink)}
.gr-side2 .btn{text-align:center}
.gr-why{grid-template-columns:minmax(0,1fr)}
@media(min-width:560px){.gr-why{grid-template-columns:repeat(2,minmax(0,1fr))}}
.gr-tiles{grid-template-columns:minmax(0,1fr)}
@media(min-width:620px){.gr-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.gr-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
.gr-bc li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:6px}
.gr-bc li b{min-width:0}
.gr-formgrid{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.gr-mapbox .gr-legend2 svg{width:24px;height:24px;aspect-ratio:auto;background:none;border-radius:0}
.gr-bases{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
@media(min-width:700px){.gr-bases{grid-template-columns:repeat(2,minmax(0,1fr))}.gr-bc.wide{grid-column:1/-1;display:grid;grid-template-columns:1.15fr 1fr}.gr-bc.wide .gr-ph{aspect-ratio:auto;min-height:340px}}
.gr-ph h3{position:absolute;left:16px;right:16px;bottom:12px;z-index:2;color:#fff;font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:22px;line-height:1.15;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.gr-rhead{display:grid;grid-template-columns:minmax(0,1fr);gap:26px;margin-bottom:24px}
@media(min-width:861px){.gr-rhead{grid-template-columns:minmax(0,1fr) 320px;grid-template-rows:auto 1fr}.gr-rimg{grid-column:2;grid-row:1/span 2;align-self:start;position:sticky;top:92px}.gr-rhead>.gr-days{grid-column:1;grid-row:2}}
.gr-rhead h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:24px;color:var(--navy);line-height:1.2;margin:4px 0 8px!important}
.gr-rimg{display:grid;gap:8px}
.gr-rimg img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border-radius:3px;display:block}
.gr-days{list-style:none;margin:0 0 0 14px;padding:0;max-width:820px}
.gr-days li{position:relative;padding:0 0 26px 30px}
.gr-days li:last-child{padding-bottom:0}
.gr-days li:not(:last-child)::after{content:"";position:absolute;left:-3px;top:10px;bottom:-10px;width:3px;background:#f5c330}
.gr-days li::before{z-index:1;content:"";position:absolute;left:-10px;top:3px;width:12px;height:12px;border-radius:50%;background:#0b5ea8;border:3px solid #fff;box-shadow:0 0 0 1px #0b5ea8}
.gr-days .d{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.gr-days .d span{color:var(--mut);font-weight:600;letter-spacing:0;text-transform:none;margin-left:8px}
.gr-days h4{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:16.8px;color:var(--navy);margin:2px 0 4px!important}
.gr-days .star{font-style:normal;color:var(--gold);font-size:14px;margin-left:8px}
.gr-days p{font-size:14.9px;line-height:1.75;color:#444}
.gr-days p.d{font-size:12px;line-height:1.5;color:var(--blue)}
.gr-routenote{margin-top:0!important}
.gr-ovgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media(min-width:561px){.gr-ovgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.gr-ovc:last-child{grid-column:1/-1}}
@media(min-width:861px){.gr-ovgrid{grid-template-columns:repeat(3,minmax(0,1fr))}.gr-ovc:last-child{grid-column:auto}}
.gr-trav{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
@media(min-width:620px){.gr-trav{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.gr-trav{grid-template-columns:repeat(3,minmax(0,1fr))}}
.gr-mapbox svg .base{cursor:pointer;outline:none}
.gr-mapbox svg .anc{transition:transform .18s}
.gr-mapbox svg .base:hover .anc,.gr-mapbox svg .base:focus-visible .anc{transform:scale(1.25)}
.gr-mapbox svg .base:focus-visible .anc>circle{stroke:#0b5ea8;stroke-width:4}
.gr-mapbox svg .st,.gr-mapbox svg .air{pointer-events:none}
.gr-mapbox svg text{font-family:'DM Sans','DM Sans Fallback',sans-serif}
@media(max-width:600px){.gr-mapbox svg .isl,.gr-mapbox svg .reg{display:none}.gr-zoomout{padding:6px 10px;font-size:10px;min-height:32px;right:8px;top:8px}.gr-eyebrow{margin-top:10px!important;line-height:1.7}}
.gr-sky{margin-top:22px;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
.gr-sky .gr-f{flex:1 1 150px}
.gr-sky h3,.gr-sky small{flex:1 0 100%}
.gr-sky h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy)}
.gr-sky small{color:var(--mut);font-size:12.5px}
.gr-sky .btn{flex:0 0 auto}
@media(max-width:600px){.gr-sky .btn{flex:1 0 100%;text-align:center}}
.gr-sky small.warn{color:#a33a00}
.gr-clim td:nth-child(2),.gr-clim td:nth-child(3),.gr-clim td:nth-child(5){white-space:nowrap}
@media(max-width:600px){.gr-clim .bar{display:none}.gr-clim td:nth-child(4),.gr-clim th:nth-child(4){display:none}.gr-clim th,.gr-clim td{padding:9px 8px;font-size:13.5px}.gr-clim th{font-size:11.5px}}
@media(prefers-reduced-motion:reduce){.gr-mapbox svg .anc,.gr-tile img,.gr-gal img{transition:none}}
`
