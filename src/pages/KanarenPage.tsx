/**
 * Destination "Kanaren" (DE /destinationen/kanaren, EN /en/destinations/canaries -> /destinations/canaries/)
 *
 * Ersetzt die fruehere DestinationPage-Fassung. 1:1 aus dem Artefakt "Segeln Kanaren im Winter" (Stand 15.12.2026),
 * im Stil der Tuerkei-/Kroatien-Seite (Praefix kn-, Farben/Buttons aus index.css): Hero, Warum Kanaren + Reisedaten,
 * Ehrlich-Bereich (Atlantik), Ausgangshaefen, Routen mit Revierkarte (Tabs), Erlebnisse, Galerie mit Lightbox,
 * Reisezeit, Anfrage, Anreise (Fluege), FAQ.
 *
 * - Texte DE und EN: src/data/kanarenTexts.ts (EN ist eine eigene Fassung).
 * - Revierkarte: src/data/kanaren-karte.svg (inline, Kuestenlinie (c) OpenStreetMap-Mitwirkende, ODbL, Namensnennung steht unter
 *   der Karte). Nur Beschriftungen werden fuer EN ersetzt (svgFor). Kein <title> in der Karte (ein Seitentitel pro Snapshot).
 * - Keine Preise auf der Seite: reine Anfrageseite, deshalb kein Product-/Offer-Schema (TouristDestination, FAQPage, BreadcrumbList).
 * - Kanaren sind Winterrevier (Oktober bis April): Anreisedatum im Sommer wird abgelehnt (Hinweis im Formular).
 * - Anfrage: sendForm('kanaren-anfrage') -> Mail ans Team + Eingangsbestaetigung (netlify/functions/contact.mjs).
 * - Fotos von Wikimedia Commons: Namensnennung und Lizenz stehen im Fusstext (creditsIntro/credits).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as KeyEvt, MouseEvent as MouseEvt, ReactNode } from 'react'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { Link } from '../router'
import { useLang, isEnHost, BASE_DE, BASE_EN, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'
import { DE, EN } from '../data/kanarenTexts'
import type { KnRouteKey, KnTexts } from '../data/kanarenTexts'
import mapSvg from '../data/kanaren-karte.svg?raw'

type Lang = 'de' | 'en'

const IMG = '/images/destinationen/kanaren'
const WA = 'https://wa.me/436602652481'
const ORDER: KnRouteKey[] = ['ost', 'sued', 'gc']
// Reihenfolge der Chips "Ausgangshafen" (Index) <-> Route (3 = "Bitte beraten")
const BASE_IDX: Record<KnRouteKey, number> = { ost: 0, sued: 1, gc: 2 }
// Flughafen-Karten je Route: 'fit' = passt, 'alt' = Alternative
const ROUTE_AIR: Record<KnRouteKey, Record<string, 'fit' | 'alt'>> = {
  ost: { tfs: 'fit', tfn: 'alt' },
  sued: { tfs: 'fit' },
  gc: { lpa: 'fit' },
}
const MAPW = 1193

// Galerie: [Bild, breit(0/1)]. 16 Bilder, 8 davon breit = 24 Felder, teilbar durch 2, 3 und 4 -> keine leeren Plaetze.
const GALLERY: [string, 0 | 1][] = [
  ['gigantes', 1], ['grindwal', 1], ['sansebastian', 0], ['mogan', 1], ['vgr', 1], ['santiago', 0], ['teresitas', 1], ['dunas', 0],
  ['agando', 0], ['vegueta', 0], ['yuanaga', 0], ['teide', 1], ['garajonay', 0], ['segel', 1], ['sonne', 1], ['yusonne', 0],
]
// Monat: Luft, Wasser, Top (Oktober bis April)
const CLIMATE: [number, number, 0 | 1][] = [[27, 23, 0], [25, 22, 1], [23, 21, 0], [22, 20, 0], [22, 19, 0], [23, 19, 1], [23, 19, 0]]
const WHY_ICONS = [
  <g key="a"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g>,
  <path key="b" d="M2 14c3 0 4-4 8-4 5 0 7 4 12 3-2 3-5 5-10 5-4 0-7-2-10-4zM9 10c0-2 1-4 3-5" />,
  <path key="c" d="M2 20h20M5 20l5-11 3 4 2-3 4 10M10 9l1-3 2 2" />,
  <path key="d" d="M4 11h16M6 11V7a6 6 0 0 1 12 0v4M5 11l1 9h12l1-9" />,
]
const HON_ICONS = [
  <path key="a" d="M3 12c3-3 6-3 9 0s6 3 9 0M3 17c3-3 6-3 9 0s6 3 9 0M3 7c3-3 6-3 9 0s6 3 9 0" />,
  <path key="b" d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6" />,
  <g key="c"><path d="M12 6v6l4 2" /><circle cx="12" cy="12" r="9" /></g>,
  <path key="d" d="M12 3v10M8 13a4 4 0 1 0 8 0" />,
]

const TXT: Record<Lang, KnTexts> = { de: DE, en: EN }

// Revierkarte: Beschriftungen der Sprache anpassen, kein <title> (Crawler ohne JS sollen genau einen Seitentitel finden)
function svgFor(t: KnTexts): string {
  const w = t.mapWords
  return mapSvg
    .replace(/<title id="mapT">[^<]*<\/title>/, '').replace('aria-labelledby="mapT"', `aria-label="${t.mapTitle}"`)
    .replace('>Flughafen Teneriffa Süd<', `>${w.tfs}<`).replace('>Flughafen Teneriffa Nord<', `>${w.tfn}<`).replace('>Flughafen Gran Canaria<', `>${w.lpa}<`)
    .replace('>O</text>', `>${w.east}</text>`)
}

const rich = (s: string): ReactNode[] => s.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))

// Beschriftungs-Positionen (wie im Artefakt)
const POS: [number, number, string][] = [[0, 0, ''], [11, 5, 'start'], [-11, 5, 'end'], [0, -11, 'middle'], [0, 21, 'middle'], [9, -8, 'start'], [-9, -8, 'end']]
const BPOS: [number, number, string][] = [[0, 0, ''], [21, 5, 'start'], [-21, 5, 'end'], [0, -23, 'middle'], [0, 36, 'middle']]

// ───────────────────────────── Seite ─────────────────────────────
export default function KanarenPage() {
  const lang = useLang() as Lang
  const en = lang === 'en'
  const t = TXT[lang]
  const base = isEnHost() ? BASE_EN : BASE_DE
  const pageUrl = `${base}${withSlash(en ? '/destinations/canaries' : '/destinationen/kanaren')}`
  const destUrl = `${base}${withSlash(en ? '/destinations' : '/destinationen')}`
  const svg = useMemo(() => svgFor(t), [t])
  // Gleiches Objekt bei jedem Rendern: sonst setzt React das innerHTML neu und die Karte verliert Zoom und Auswahl
  const mapHtml = useMemo(() => ({ __html: svg }), [svg])

  const [cur, setCur] = useState<KnRouteKey>('sued')
  const [lb, setLb] = useState<number | null>(null)
  const mapBox = useRef<HTMLDivElement>(null)
  const orderRef = useRef<string[]>([])

  // Anfrage
  const [req, setReq] = useState({ base: 1, type: 0, crew: 0, dur: 0, from: 0 })
  const [f, setF] = useState({ date: '', ad: '4', ch: '0', name: '', mail: '', tel: '', msg: '' })
  const [agb, setAgb] = useState(false)
  const [bad, setBad] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<null | { name: string }>(null)

  // Wintersaison: Anreise fruehestens heute, spaetestens Ende April der uebernaechsten Saison; Mai bis September wird abgelehnt
  const { dMin, dMax } = useMemo(() => {
    const now = new Date()
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const year = now.getMonth() <= 3 ? now.getFullYear() : now.getFullYear() + 1
    return { dMin: iso(now), dMax: `${year + 1}-04-30` }
  }, [])
  const summer = (d: string) => { const m = new Date(`${d}T12:00`).getMonth() + 1; return m >= 5 && m <= 9 }
  const dateWarn = f.date && summer(f.date) ? t.summerErr : ''

  const getSvg = () => mapBox.current?.querySelector('svg') as SVGSVGElement | null

  // ── Revierkarte: Namen nie abgeschnitten oder uebereinander (erst andere Position, sonst ausblenden) ──
  const fitLabels = () => {
    const svgEl = getSvg()
    if (!svgEl) return
    const b = svgEl.getBoundingClientRect()
    const placed: DOMRect[] = []
    const out = (r: DOMRect) => r.left < b.left + 2 || r.right > b.right - 2 || r.top < b.top + 2 || r.bottom > b.bottom - 2
    const hit = (r: DOMRect) => placed.some(q => r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom + 1 && r.bottom > q.top - 1)
    orderRef.current.forEach(id => { const c = svgEl.querySelector(`.st[data-s="${id}"] circle`); if (c) placed.push(c.getBoundingClientRect()) })
    svgEl.querySelectorAll('.base').forEach(g => placed.push(g.getBoundingClientRect()))
    const place = (el: SVGElement) => {
      const list = el.closest('.st')?.classList.contains('bs') ? BPOS : POS
      el.style.visibility = ''
      if (!el.dataset.o) el.dataset.o = [el.getAttribute('x'), el.getAttribute('y'), el.getAttribute('text-anchor')].join('|')
      const o = el.dataset.o.split('|')
      for (const pos of list) {
        const [x, y, a] = pos[2] ? pos : [o[0], o[1], o[2]]
        el.setAttribute('x', String(x)); el.setAttribute('y', String(y)); el.setAttribute('text-anchor', String(a))
        const r = el.getBoundingClientRect()
        if (!out(r) && !hit(r)) { placed.push(r); return }
      }
      el.setAttribute('x', o[0]); el.setAttribute('y', o[1]); el.setAttribute('text-anchor', o[2])
      el.style.visibility = 'hidden'
    }
    svgEl.querySelectorAll<SVGGElement>('.air').forEach(g => { g.style.visibility = ''; placed.push(g.getBoundingClientRect()) }) // Flughaefen immer sichtbar
    orderRef.current.forEach(id => { const tx = svgEl.querySelector<SVGElement>(`.st[data-s="${id}"] text`); if (tx) place(tx) })
  }
  const applyScale = () => {
    const svgEl = getSvg()
    if (!svgEl) return
    svgEl.style.setProperty('--k', ((MAPW / Math.max(1, svgEl.clientWidth)) * (svgEl.clientWidth < 600 ? 0.72 : 1)).toFixed(4))
  }

  // Auswahl: Klassen in der Karte setzen (die gewaehlte Route wird nur hervorgehoben)
  useEffect(() => {
    const svgEl = getSvg()
    if (!svgEl) return
    svgEl.querySelectorAll<SVGElement>('.rp').forEach(p => p.classList.toggle('on', p.dataset.r === cur))
    const onP = svgEl.querySelector('.rp.on'), all = svgEl.querySelectorAll('.rp')
    if (onP && all.length) all[all.length - 1].after(onP) // gewaehlte Route oben, aber unter den Symbolen
    const ids = new Set(t.routes[cur].days.map(d => d[5]).filter(Boolean))
    orderRef.current = [...ids]
    svgEl.querySelectorAll<SVGElement>('.st').forEach(s => s.classList.toggle('on', ids.has(s.dataset.s || '')))
    svgEl.querySelectorAll<SVGElement>('.base').forEach(b => b.classList.toggle('on', ids.has(b.dataset.b || '')))
    applyScale()
    const id = requestAnimationFrame(fitLabels)
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, lang])

  useEffect(() => {
    const el = getSvg()
    if (!el) return
    const ro = new ResizeObserver(() => { applyScale(); fitLabels() })
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const hover = (e: MouseEvt) => {
    const svgEl = getSvg()
    if (!svgEl) return
    const li = (e.target as HTMLElement).closest('li[data-s]') as HTMLElement | null
    svgEl.querySelectorAll('.st.hl').forEach(s => s.classList.remove('hl'))
    if (li?.dataset.s) svgEl.querySelector(`.st[data-s="${li.dataset.s}"]`)?.classList.add('hl')
  }

  const showRoute = (k: KnRouteKey, scroll = false) => {
    setCur(k)
    if (scroll) document.getElementById('routen')?.scrollIntoView()
  }
  const onTabKey = (e: KeyEvt) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = ORDER.indexOf(cur)
    const n = ORDER[(i + (e.key === 'ArrowRight' ? 1 : ORDER.length - 1)) % ORDER.length]
    setCur(n)
    requestAnimationFrame(() => document.getElementById(`kn-t-${n}`)?.focus())
  }
  const askRoute = (k: KnRouteKey) => setReq(q => ({ ...q, base: BASE_IDX[k] }))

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

  // ── Anfrage ──
  const ad = +f.ad || 0, ch = +f.ch || 0
  const fmtDate = (d: string) => (d ? new Date(`${d}T12:00`).toLocaleDateString(t.dateLoc, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }) : t.sumOpen)
  const sumRows: [string, string][] = [
    [t.sumKeys[0], t.opts.base[req.base].replace(/ \(.*\)/, '')],
    [t.sumKeys[1], t.opts.type[req.type]],
    [t.sumKeys[2], t.opts.crew[req.crew]],
    [t.sumKeys[3], fmtDate(f.date)],
    [t.sumKeys[4], t.opts.dur[req.dur]],
    [t.sumKeys[5], `${ad} ${t.sumAd}${ch ? `, ${ch} ${t.sumCh}` : ''}`],
    [t.sumKeys[6], t.opts.from[req.from]],
  ]

  const submit = async () => {
    const badNow: string[] = []
    if (f.name.trim().length < 3) badNow.push('name')
    if (!/^\S+@\S+\.\S+$/.test(f.mail.trim())) badNow.push('mail')
    if (!f.date || f.date < dMin || f.date > dMax || summer(f.date)) badNow.push('date')
    if (!(+f.ad >= 1)) badNow.push('ad')
    setBad(badNow)
    if (badNow.length) { setErr(t.errFields); document.getElementById(`kn-f-${badNow[0]}`)?.focus(); return }
    if (!agb) { setErr(t.errAgb); return }
    setErr('')
    setSending(true)
    // Das Formular geht ans deutschsprachige Team: Werte immer deutsch, plus Sprache der Seite
    const ok = await sendForm('kanaren-anfrage', {
      hafen: DE.opts.base[req.base],
      yachtTyp: DE.opts.type[req.type],
      crew: DE.opts.crew[req.crew],
      anreise: f.date,
      reisedauer: DE.opts.dur[req.dur],
      erwachsene: f.ad,
      kinder: f.ch || '0',
      abflug: DE.opts.from[req.from],
      name: f.name.trim(),
      email: f.mail.trim(),
      telefon: f.tel.trim(),
      nachricht: f.msg.trim(),
      sprache: lang,
    })
    setSending(false)
    if (ok) { setDone({ name: f.name.trim().split(' ')[0] }); document.getElementById('anfrage')?.scrollIntoView() }
    else setErr(t.errSend)
  }

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: t.tdSchemaName,
      description: t.tdSchemaDesc,
      url: pageUrl,
      image: [`${base}${IMG}/kn-gigantes.jpg`, `${base}${IMG}/kn-vgr.jpg`, `${base}${IMG}/kn-grindwal.jpg`],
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
    <div className="kn-chips" style={style}>
      {list.map((o, i) => (
        <button key={o} type="button" className="kn-chip" aria-pressed={req[key] === i} onClick={() => setReq(q => ({ ...q, [key]: i }))}>{o}</button>
      ))}
    </div>
  )
  const air = ROUTE_AIR[cur]
  const airRank = (id: string) => (air[id] === 'fit' ? 0 : air[id] === 'alt' ? 1 : 2)
  const airOrder = ['tfs', 'lpa', 'tfn'].sort((a, b) => airRank(a) - airRank(b))
  const cn = t.climNote

  return (
    <main className="kn" style={{ paddingTop: '72px' }}>
      <SEO title={t.seoTitle} description={t.seoDesc} image={`${IMG}/kn-gigantes.jpg`} schema={schema} />

      {/* Hero */}
      <section className="kn-hero" id="top">
        <img className="kn-scene" src={`${IMG}/kn-gigantes.jpg`} alt={t.heroAlt} fetchPriority="high" width={1500} height={831} />
        <div className="container kn-hero-in">
          <p className="kn-crumbs"><Link to={t.destPath}>{t.crumbDest}</Link> › {t.crumbHere}</p>
          <div className="kn-badges"><span className="kn-badge">{t.badge}</span></div>
          <p className="kn-eyebrow">{t.eyebrow}</p>
          <h1>{t.h1}</h1>
          <p className="kn-lead">{t.lead}</p>
          <div className="kn-ctas">
            <a className="btn btn-gold" href="#anfrage">{t.ctaOffer}</a>
            <a className="btn kn-ghost" href="#routen">{t.ctaRoutes}</a>
          </div>
        </div>
      </section>

      {/* Warum Kanaren + Reisedaten */}
      <section className="kn-band">
        <div className="container kn-two">
          <div>
            <p className="kn-kick">{t.whyKick}</p>
            <h2>{t.whyH2}</h2>
            <p className="kn-intro">{t.whyIntro}</p>
            <div className="kn-why">
              {t.why.map(([h, p], i) => (
                <div key={h}><svg viewBox="0 0 24 24" aria-hidden="true">{WHY_ICONS[i]}</svg><span><b>{h}</b><p>{p}</p></span></div>
              ))}
            </div>
            <p className="kn-answer">{rich(t.answer)}</p>
          </div>
          <aside className="kn-side" aria-label={t.sideH}>
            <h3>{t.sideH}</h3>
            <table><tbody>{t.side.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
            <a className="btn btn-gold" href="#anfrage">{t.sideBtn}</a>
          </aside>
        </div>
      </section>

      {/* Ehrlich: Atlantik statt Mittelmeer */}
      <section className="kn-band gray" id="ehrlich">
        <div className="container">
          <p className="kn-kick">{t.honKick}</p>
          <h2>{t.honH2}</h2>
          <p className="kn-intro">{t.honIntro}</p>
          <div className="kn-honest">
            <div className="kn-hlist">
              {t.hon.map(([h, p], i) => (
                <div key={h}><svg viewBox="0 0 24 24" aria-hidden="true">{HON_ICONS[i]}</svg><span><b>{h}</b><p>{p}</p></span></div>
              ))}
            </div>
            <figure>
              <img src={`${IMG}/${t.honImg}-s.jpg`} alt={t.honAlt} loading="lazy" width={700} height={253} />
              <figcaption>{t.honCap}</figcaption>
              <p className="kn-plus"><b>{t.honTip[0]}</b>{t.honTip[1]}</p>
            </figure>
          </div>
        </div>
      </section>

      {/* Ausgangshaefen */}
      <section className="kn-band" id="basen">
        <div className="container">
          <p className="kn-kick">{t.basesKick}</p>
          <h2>{t.basesH2}</h2>
          <p className="kn-intro">{t.basesIntro}</p>
          <div className="kn-bases">
            {t.bases.map(b => (
              <article className="kn-bc" key={b.id}>
                <div className="kn-ph"><img src={`${IMG}/${b.img}-s.jpg`} alt={b.alt} loading="lazy" width={700} height={400} /><b>{b.name}</b></div>
                <div className="bd">
                  <p className="tag">{b.tag}</p><p style={{ fontSize: '.95rem' }}>{b.text}</p>
                  <ul><li><b>{t.baseLabels[0]}</b>{b.air}</li><li><b>{t.baseLabels[1]}</b>{b.best}</li><li><b>{t.baseLabels[2]}</b>{b.hi}</li></ul>
                  <button className="btn btn-navy" type="button" onClick={() => showRoute(b.id as KnRouteKey, true)}>{t.baseBtn}</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Routen */}
      <section className="kn-band gray" id="routen">
        <div className="container">
          <p className="kn-kick">{t.routesKick}</p>
          <h2>{t.routesH2}</h2>
          <p className="kn-intro">{t.routesIntro}</p>
          <div className="kn-tabs" role="tablist" aria-label={t.tabsLabel} onKeyDown={onTabKey}>
            {ORDER.map(k => (
              <button key={k} className="kn-tab" role="tab" type="button" id={`kn-t-${k}`} aria-selected={cur === k} aria-controls={`kn-route-${k}`} tabIndex={cur === k ? 0 : -1} onClick={() => showRoute(k)}>
                {t.routes[k].tab}<small>{t.routes[k].sub}</small>
              </button>
            ))}
          </div>
          <figure className="kn-mapbox">
            <div ref={mapBox} dangerouslySetInnerHTML={mapHtml} />
            <div className="kn-legend2">
              <span><svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="21" fill="#e3b83a" /><g fill="none" stroke="#2b2b2b" strokeWidth="3.6" strokeLinecap="round" transform="scale(.58)"><circle cx="0" cy="-17" r="6" /><path d="M0 -11V20M-11 -3H11M-19 5Q-17 21 0 21Q17 21 19 5" /></g></svg>{t.legend[0]}</span>
              <span><i className="dot" />{t.legend[1]}</span>
              <span><i className="ln" style={{ background: '#e3b83a' }} />{t.legend[2]}</span>
              <span><svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0 -18L4 -6L18 2V6L4 2L3 12L8 16V18L0 16L-8 18V16L-3 12L-4 2L-18 6V2L-4 -6Z" fill="#2b2b2b" /></svg>{t.legend[3]}</span>
            </div>
            <figcaption>{t.mapCap}</figcaption>
          </figure>
          {/* Alle Routen stehen immer im HTML (Snapshot, Suche ohne JavaScript); die nicht gewaehlten nur per hidden ausgeblendet */}
          <div id="kn-route" aria-live="polite">
            {ORDER.map(k => {
              const r = t.routes[k]
              return (
                <div key={k} id={`kn-route-${k}`} role="tabpanel" aria-labelledby={`kn-t-${k}`} hidden={cur !== k}>
                  <div className="kn-rhead">
                    <div>
                      <p className="kn-kick">{r.tab} · {t.nights7} · {r.sm}</p>
                      <h3>{r.title}</h3><p>{r.intro}</p>
                      <div className="kn-facts">
                        <span>{t.changeDay}</span><span>{r.sm}</span><span>{t.roundTrip}</span><span className="lvl">{r.lvl}</span>
                      </div>
                    </div>
                    <img src={`${IMG}/${r.img}.jpg`} alt={r.alt} loading="lazy" width={1500} height={1000} />
                  </div>
                  <ol className="kn-days" onMouseOver={hover}>
                    {r.days.map((d, i) => (
                      <li key={i} className={d[4] === 1 ? 'hi' : d[4] === 'port' ? 'port' : ''} data-s={d[5] || ''}>
                        <p className="d">{d[0]}<span>{d[1]}</span></p><h3 data-tag={d[4] === 1 ? t.tagHi : d[4] === 'port' ? t.tagPort : undefined}>{d[2]}</h3><p>{d[3]}</p>
                      </li>
                    ))}
                  </ol>
                  <div className="kn-ext">
                    <div><p className="kn-kick gold" style={{ margin: 0 }}>{r.tip[0]}</p><h3>{r.tip[1]}</h3><p>{r.tip[2]}</p></div>
                    <a className="btn kn-ghost" href="#anfrage" onClick={() => askRoute(k)}>{t.askRoute}</a>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Erlebnisse */}
      <section className="kn-band" id="erlebnisse">
        <div className="container">
          <p className="kn-kick">{t.expKick}</p>
          <h2>{t.expH2}</h2>
          <p className="kn-intro">{t.expIntro}</p>
          <div className="kn-tiles">
            {t.tiles.map(([img, alt, h, p]) => (
              <div className="kn-tile" key={h}><img src={`${IMG}/${img}-s.jpg`} alt={alt} loading="lazy" width={700} height={467} /><div><h3>{h}</h3><p>{p}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Galerie */}
      <section className="kn-band gray" id="galerie">
        <div className="container">
          <p className="kn-kick">{t.galKick}</p>
          <h2>{t.galH2}</h2>
          <p className="kn-intro">{t.galIntro}</p>
          <div className="kn-gal">
            {GALLERY.map(([img, wide], i) => (
              <button type="button" key={img} className={wide ? 'w' : ''} aria-label={`${t.galOpen}: ${t.gal[i]}`} onClick={() => setLb(i)}>
                <img src={`${IMG}/kn-${img}-s.jpg`} alt={t.gal[i]} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reisezeit */}
      <section className="kn-band" id="reisezeit">
        <div className="container">
          <p className="kn-kick">{t.climKick}</p>
          <h2>{t.climH2}</h2>
          <p className="kn-intro">{rich(t.climIntro)}</p>
          <div className="kn-climwrap">
            <table className="kn-clim">
              <thead><tr>{t.climHead.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {t.climate.map(([m, txt], i) => (
                  <tr key={m} className={CLIMATE[i][2] ? 'top' : ''}>
                    <td><b>{m}</b></td>
                    <td><span className="bar" style={{ width: (CLIMATE[i][0] - 15) * 5 }} />{CLIMATE[i][0]} °C</td>
                    <td><span className="bar" style={{ width: (CLIMATE[i][1] - 14) * 6 }} />{CLIMATE[i][1]} °C</td>
                    <td>{txt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="kn-note2">{cn[0]}<Link to={t.climPaths[0]}>{cn[1]}</Link>{cn[2]}<Link to={t.climPaths[1]}>{cn[3]}</Link>{cn[4]}<Link to={t.climPaths[2]}>{cn[5]}</Link>{cn[6]}</p>
        </div>
      </section>

      {/* Anfrage */}
      <section className="kn-band gray" id="anfrage">
        <div className="container">
          <p className="kn-kick">{t.reqKick}</p>
          <h2>{t.reqH2}</h2>
          <p className="kn-intro">{t.reqIntro}</p>
          {done ? (
            <div className="kn-done" role="status">
              <h3>{t.doneH.replace('{n}', done.name)}</h3>
              <p>{t.doneP}</p>
              <div className="kn-row">
                <a className="btn kn-wa" href={waHref} target="_blank" rel="noopener noreferrer">{t.waBtn}</a>
                <button className="btn btn-navy" type="button" onClick={() => { setDone(null); setAgb(false) }}>{t.doneNew}</button>
              </div>
            </div>
          ) : (
            <div className="kn-req">
              <form data-form-name="kanaren-anfrage" noValidate onSubmit={e => { e.preventDefault(); submit() }}>
                <div className="kn-card"><h3>{t.step[0]}</h3>{chipRow('base', t.opts.base)}</div>
                <div className="kn-card"><h3>{t.step[1]}</h3>{chipRow('type', t.opts.type, { marginBottom: 12 })}{chipRow('crew', t.opts.crew)}
                  {req.crew === 2 && <p className="kn-owhint"><b>{t.bareHint[0]}</b>{t.bareHint[1]}</p>}</div>
                <div className="kn-card"><h3>{t.step[2]}</h3>
                  <div className="kn-formgrid">
                    <label className="kn-f">{t.fArr}<input id="kn-f-date" className="kn-inp" type="date" min={dMin} max={dMax} required aria-invalid={bad.includes('date') || !!dateWarn || undefined} value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></label>
                    <label className="kn-f">{t.fDur}<select className="kn-inp" value={req.dur} onChange={e => setReq({ ...req, dur: +e.target.value })}>{t.opts.dur.map((o, i) => <option key={o} value={i}>{o}</option>)}</select></label>
                    <label className="kn-f">{t.fAd}<input id="kn-f-ad" className="kn-inp" type="number" min={1} max={12} required aria-invalid={bad.includes('ad') || undefined} value={f.ad} onChange={e => setF({ ...f, ad: e.target.value })} /></label>
                    <label className="kn-f">{t.fCh}<input className="kn-inp" type="number" min={0} max={10} value={f.ch} onChange={e => setF({ ...f, ch: e.target.value })} /></label>
                  </div>
                  {dateWarn && <p className="kn-warn" role="alert">{dateWarn}</p>}
                </div>
                <div className="kn-card"><h3>{t.step[3]}</h3>
                  <div className="kn-formgrid">
                    <label className="kn-f">{t.fName}<input id="kn-f-name" className="kn-inp" autoComplete="name" required aria-invalid={bad.includes('name') || undefined} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
                    <label className="kn-f">{t.fMail}<input id="kn-f-mail" className="kn-inp" type="email" autoComplete="email" required aria-invalid={bad.includes('mail') || undefined} value={f.mail} onChange={e => setF({ ...f, mail: e.target.value })} /></label>
                    <label className="kn-f">{t.fTel}<input className="kn-inp" type="tel" autoComplete="tel" value={f.tel} onChange={e => setF({ ...f, tel: e.target.value })} /></label>
                    <label className="kn-f">{t.fFrom}<select className="kn-inp" value={req.from} onChange={e => setReq({ ...req, from: +e.target.value })}>{t.opts.from.map((o, i) => <option key={o} value={i}>{o}</option>)}</select></label>
                  </div>
                  <label className="kn-f" style={{ marginTop: 14 }}>{t.fMsg}<textarea className="kn-inp" rows={3} placeholder={t.fMsgPh} value={f.msg} onChange={e => setF({ ...f, msg: e.target.value })} /></label>
                  <RecaptchaHinweis />
                </div>
              </form>
              <aside className="kn-side2" aria-live="polite">
                <h3>{t.sumH}</h3>
                <dl>{sumRows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <ul>{t.sumList.map(x => <li key={x}>{x}</li>)}</ul>
                <label className="chk"><input type="checkbox" checked={agb} onChange={e => setAgb(e.target.checked)} /><span>{t.agbA} <Link to={t.agbPath}>{t.agbLink}</Link>.</span></label>
                {err && <p className="kn-err" role="alert">{err}</p>}
                <button className="btn btn-gold" type="button" disabled={sending} onClick={submit}>{sending ? t.sending : t.submit}</button>
                <p className="note">{t.note24}</p>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Anreise */}
      <section className="kn-band" id="anreise">
        <div className="container">
          <p className="kn-kick">{t.travKick}</p>
          <h2>{t.travH2}</h2>
          <p className="kn-intro">{t.travIntro}</p>
          <p className="kn-airnote" aria-live="polite">{rich(t.airNotes[cur])} <a href="#routen">{t.changeRoute}</a></p>
          <div className="kn-trav">
            {t.trav.map(([id, h, p, s]) => (
              <div key={id} className={air[id] === 'fit' ? 'top' : ''} style={{ order: airOrder.indexOf(id) }}>
                {air[id] && <span className="kn-badge">{air[id] === 'fit' ? t.airFit : t.airAlt}</span>}
                <h3>{h}</h3><p>{p}</p><small>{s}</small>
              </div>
            ))}
          </div>
          <div className="kn-climwrap">
            <table className="kn-flights">
              <thead><tr>{t.flightsHead.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {t.flights.map(([city, airlines]) => (
                  <tr key={city}><td>{city}</td><td className="ok" aria-label="✓">✓</td><td className="ok" aria-label="✓">✓</td><td>{airlines}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="kn-note2">{t.flightsNote}</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="kn-band gray" id="faq">
        <div className="container" style={{ maxWidth: 900 }}>
          <p className="kn-kick">FAQ</p>
          <h2 style={{ marginBottom: '1.4rem' }}>{t.faqH}</h2>
          {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      {/* Beratung */}
      <section className="kn-band" id="beratung">
        <div className="container">
          <div className="kn-cta">
            <div><p className="kn-kick gold">{t.ctaKick}</p><h2>{t.ctaH2}</h2><p>{t.ctaText}</p></div>
            <div className="act">
              <a className="btn btn-gold" href="#anfrage">{t.ctaBtn}</a>
              <a className="btn kn-wa" href={waHref} target="_blank" rel="noopener noreferrer">{t.ctaWa}</a>
              <small>{t.ctaPhone}</small>
            </div>
          </div>
          <p className="kn-credits">
            {t.creditsIntro}
            {t.credits.map(([what, who, lic, file], i) => (
              <span key={file}>{what}: <a href={`https://commons.wikimedia.org/wiki/File:${file}`} target="_blank" rel="noopener noreferrer">{who}</a>, {lic}{i < t.credits.length - 1 ? '; ' : '.'}</span>
            ))}
            {t.creditsOutro}
          </p>
        </div>
      </section>

      {/* Lightbox */}
      {lb !== null && (
        <div className="kn-lb" role="dialog" aria-modal="true" aria-label={t.lbLabel} onClick={e => { if (e.target === e.currentTarget) setLb(null) }}>
          <button className="btn btn-navy x" type="button" aria-label={t.lbClose} onClick={() => setLb(null)} autoFocus>✕</button>
          <button className="btn btn-navy nv pv" type="button" aria-label={t.lbPrev} onClick={() => setLb((lb - 1 + GALLERY.length) % GALLERY.length)}>‹</button>
          <img src={`${IMG}/kn-${GALLERY[lb][0]}.jpg`} alt={t.gal[lb]} />
          <p>{t.gal[lb]}</p>
          <button className="btn btn-navy nv nx" type="button" aria-label={t.lbNext} onClick={() => setLb((lb + 1) % GALLERY.length)}>›</button>
        </div>
      )}

      <style>{CSS}</style>
    </main>
  )
}

// Stile der Seite (Praefix kn-), aus dem Artefakt uebernommen; Farben/Buttons kommen aus index.css
const CSS = `
.kn{--navy:#071b2f;--navy2:#0f2d47;--navy3:#0d1e2e;--blue:#0275b2;--blue2:#0369a1;--sky:#0ea5e9;--pale:#e0f2fe;--gold:#f59e0b;--gold2:#fbbf24;--g1:#f4f7fa;--g2:#e2e8f0;--ink:#1e293b;--mut:#64748b;--wa:#25d366;color:var(--ink)}
.kn [id]{scroll-margin-top:90px}
.kn a:not(.btn){color:var(--blue)}
.kn h1,.kn h2,.kn h3,.kn p{margin:0}
.kn-hero{position:relative;color:#fff;background:var(--navy);overflow:hidden;min-height:min(78vh,700px);display:flex;align-items:flex-end}
.kn-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.kn-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,.2) 20%,rgba(7,27,47,.55) 55%,rgba(7,27,47,.9))}
.kn-hero-in{position:relative;z-index:2;padding-bottom:56px;padding-top:96px;width:100%}
.kn-crumbs{font-size:12.8px;color:#fff;margin-bottom:14px!important;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.kn .kn-crumbs a{color:inherit;text-decoration:none}
.kn .kn-crumbs a:hover{text-decoration:underline}
.kn-badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.kn-badge{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:3px;background:var(--gold);color:var(--navy)}
.kn-eyebrow{font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.kn-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(34px,5.2vw,58px);line-height:1.05;margin:10px 0 14px;max-width:820px;text-wrap:balance;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.kn-lead{font-size:clamp(17px,1.6vw,20px);max-width:660px;color:rgba(255,255,255,.92);text-shadow:0 2px 14px rgba(0,0,0,.35)}
.kn-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.kn .btn.kn-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
.kn .btn.kn-wa{background:var(--wa);color:var(--navy);box-shadow:none}
.kn-band{padding:clamp(40px,5vw,72px) 0}
.kn-band.gray{background:var(--g1)}
.kn-kick{font-size:13.6px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--blue);margin-bottom:6px!important}
.kn-kick.gold{color:var(--gold2)}
.kn h2{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:10px!important;text-wrap:balance}
.kn-intro{max-width:720px;margin-bottom:28px!important;color:#334155}
.kn-two{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
@media(max-width:960px){.kn-two{grid-template-columns:minmax(0,1fr)}}
.kn-why{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px}
.kn-why>div{display:flex;gap:14px}
.kn-why svg{flex:none;width:44px;height:44px;padding:11px;border-radius:50%;background:var(--navy);stroke:var(--gold);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.kn-why b{display:block;color:var(--navy)}
.kn-why p{font-size:15px}
.kn-answer{margin-top:26px!important;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:16px 20px;font-size:15.5px}
.kn-answer b{color:var(--navy)}
.kn-side{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px}
@media(max-width:960px){.kn-side{position:static}}
.kn-side h3{font-size:17.6px;margin-bottom:12px!important;color:#fff}
.kn-side table{width:100%;border-collapse:collapse;font-size:14px}
.kn-side td{padding:8px 0;border-top:1px solid rgba(255,255,255,.12);vertical-align:top}
.kn-side td:first-child{color:rgba(255,255,255,.65);width:42%;padding-right:8px}
.kn-side .btn{width:100%;margin-top:18px}
.kn-bc{background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden;display:flex;flex-direction:column}
.kn-ph{position:relative;aspect-ratio:16/10;background:linear-gradient(180deg,#0f2d47,#0275b2 70%,#0ea5e9);overflow:hidden}
.kn-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.kn-ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(7,27,47,.7))}
.kn-ph b{position:absolute;left:16px;bottom:12px;z-index:2;color:#fff;font-size:24px;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.kn-bc .bd{padding:18px 20px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.kn-bc .tag{font-weight:700;color:var(--blue);font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.kn-bc ul{list-style:none;margin:0;padding:10px 0;border-top:1px solid var(--g2);border-bottom:1px solid var(--g2);display:grid;gap:5px;font-size:14.5px}
.kn-bc li b{color:var(--navy);display:inline-block;min-width:92px}
.kn-bc .btn{margin-top:auto;align-self:flex-start}
.kn-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.kn-tab{font:700 13px/1.2 "DM Sans","DM Sans Fallback",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 18px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px;text-align:left}
.kn-tab small{display:block;font-weight:500;text-transform:none;letter-spacing:0;color:var(--mut);font-size:12.5px;margin-top:2px}
.kn-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.kn-tab[aria-selected=true] small{color:rgba(255,255,255,.7)}
.kn-legend2{display:flex;flex-wrap:wrap;gap:6px 18px;background:#eeebe6;padding:12px 16px;border-radius:0 0 4px 4px;font-style:italic;font-size:14px;color:#555;box-shadow:0 2px 12px rgba(0,0,0,.1)}
.kn-legend2 span{display:inline-flex;align-items:center;gap:7px}
.kn-legend2 svg{width:24px;height:24px}
.kn-legend2 .dot{width:11px;height:11px;border-radius:50%;background:#0b5ea8;display:inline-block}
.kn-legend2 .ln{width:30px;height:4px;border-radius:2px;display:inline-block}
.kn-legend2 .dash{background:repeating-linear-gradient(90deg,#e3b83a 0 8px,transparent 8px 13px)}
.kn-rhead{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:26px;align-items:start;margin-bottom:24px}
@media(max-width:860px){.kn-rhead{grid-template-columns:minmax(0,1fr)}}
.kn-rhead img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:3px;display:block}
.kn-rhead h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:24px;color:var(--navy);line-height:1.2;margin:4px 0 8px!important}
.kn-facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.kn-facts span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:4px 10px;color:var(--navy)}
.kn-facts span.warn{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.kn-days{list-style:none;margin:0 0 0 14px;padding:0;border-left:3px solid #f5c330;max-width:820px}
.kn-days li{position:relative;padding:0 0 26px 30px}
.kn-days li::before{content:"";position:absolute;left:-10px;top:3px;width:12px;height:12px;border-radius:50%;background:#0b5ea8;border:3px solid #fff;box-shadow:0 0 0 1px #0b5ea8}
.kn-days .d{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.kn-days .d span{color:var(--mut);font-weight:600;letter-spacing:0;text-transform:none;margin-left:8px}
.kn-days h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:16.8px;color:var(--navy);margin:2px 0 4px!important}
.kn-days p{font-size:14.9px;line-height:1.75;color:#444}
.kn-days h3[data-tag]::after{content:attr(data-tag);margin-left:8px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:2px}
.kn-ext{margin-top:28px;background:var(--navy);color:#fff;border-radius:3px;padding:24px 28px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}
.kn-ext h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:21px;margin:4px 0 6px!important;color:#fff}
.kn-ext p{color:rgba(255,255,255,.88)}
.kn-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}
.kn-tile{position:relative;border-radius:3px;overflow:hidden;min-height:300px;display:flex;align-items:flex-end;color:#fff;background:var(--navy)}
.kn-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.kn-tile:hover img{transform:scale(1.04)}
.kn-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,0) 30%,rgba(7,27,47,.9))}
.kn-tile div{position:relative;z-index:2;padding:20px 22px}
.kn-tile h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:20px;margin-bottom:4px!important;color:#fff}
.kn-tile p{font-size:15px;color:rgba(255,255,255,.92)}
.kn-lb{position:fixed;inset:0;z-index:1000;background:rgba(7,27,47,.94);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px}
.kn-lb img{max-width:min(1400px,100%);max-height:82vh;object-fit:contain;border-radius:3px}
.kn-lb p{color:rgba(255,255,255,.88);font-size:14px;text-align:center}
.kn-lb .x{position:absolute;top:14px;right:16px}
.kn-lb .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;padding:0}
.kn-lb .pv{left:12px}.kn-lb .nx{right:12px}
.kn-climwrap{overflow-x:auto}
.kn-clim{width:100%;border-collapse:collapse;font-size:14.5px;background:#fff;border:1px solid var(--g2);border-radius:3px;overflow:hidden}
.kn-clim th,.kn-clim td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--g2)}
.kn-clim th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.kn-clim tr.top td:first-child::after{content:"Top";margin-left:8px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:3px;background:var(--gold);color:var(--navy);vertical-align:1px}
.kn-clim .bar{display:inline-block;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--sky),var(--blue));vertical-align:middle;margin-right:8px}
.kn-note2{font-size:13px;color:var(--mut);margin-top:10px!important}
.kn-req{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start}
@media(max-width:960px){.kn-req{grid-template-columns:minmax(0,1fr)}}
.kn-card{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;margin-bottom:18px}
.kn-card h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:17px;color:var(--navy);margin-bottom:10px!important}
.kn-chips{display:flex;flex-wrap:wrap;gap:8px}
.kn-chip{font:inherit;font-size:14.5px;padding:10px 14px;border-radius:3px;border:2px solid var(--g2);background:#fff;color:var(--navy);cursor:pointer;min-height:44px}
.kn-chip[aria-pressed=true]{border-color:var(--navy);background:var(--navy);color:#fff}
.kn-owhint{margin-top:12px!important;background:#fff4dc;border-left:4px solid #e3b83a;border-radius:3px;padding:10px 14px;font-size:14px;color:#5a3f00}
.kn-formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
.kn-f{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600;color:var(--navy)}
.kn-inp{font:inherit;font-size:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:3px;color:var(--ink);background:#fff;width:100%}
.kn-inp[aria-invalid=true]{border-color:#dc2626}
.kn-err{font-size:13.6px;color:#fecaca;font-weight:600;background:rgba(220,38,38,.18);padding:8px 10px;border-radius:3px}
.kn-side2{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px;display:flex;flex-direction:column;gap:14px}
@media(max-width:960px){.kn-side2{position:static}}
.kn-side2 h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:#fff}
.kn-side2 dl{margin:0;display:grid;gap:7px;font-size:14.5px;border-top:1px solid rgba(255,255,255,.18);padding-top:14px}
.kn-side2 dl div{display:flex;justify-content:space-between;gap:12px}
.kn-side2 dt{color:rgba(255,255,255,.65)}
.kn-side2 dd{margin:0;text-align:right;font-weight:600}
.kn-side2 ul{margin:0;padding-left:18px;font-size:13px;color:rgba(255,255,255,.82);display:grid;gap:3px}
.kn-side2 .chk{display:flex;gap:10px;font-size:13px;color:rgba(255,255,255,.92);cursor:pointer;align-items:flex-start}
.kn-side2 .chk input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--gold)}
.kn-side2 .chk a{color:#fff!important}
.kn-side2 .note{font-size:12.8px;color:rgba(255,255,255,.7);text-align:center}
.kn-side2 .btn:disabled{background:#94a3b8;box-shadow:none;cursor:not-allowed}
.kn-done{background:#fff;border:2px solid var(--navy);border-radius:3px;padding:32px;display:flex;flex-direction:column;gap:14px;max-width:820px}
.kn-done h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:26px;color:var(--navy)}
.kn-row{display:flex;gap:12px;flex-wrap:wrap}
.kn-airnote{margin:-6px 0 18px!important;padding:10px 14px;background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;font-size:15px}
.kn .kn-airnote a{font-weight:600}
.kn-trav>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;display:flex;flex-direction:column;gap:8px;transition:border-color .3s,box-shadow .3s}
.kn-trav>div.top{border:2px solid var(--blue);box-shadow:0 6px 20px rgba(2,117,178,.15)}
.kn-trav h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:19px;color:var(--navy)}
.kn-trav small{font-size:13px;color:var(--mut)}
.kn-trav .kn-badge{align-self:flex-start}
.kn details{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:16px 20px;margin-bottom:10px}
.kn summary{font-weight:700;color:var(--navy);cursor:pointer}
.kn details p{margin-top:10px!important}
.kn-cta{background:var(--navy);color:#fff;border-radius:3px;padding:clamp(26px,4vw,44px);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
.kn-cta h2{color:#fff}
.kn-cta p{color:rgba(255,255,255,.9);max-width:620px}
.kn-cta>div:first-child{flex:1 1 420px}
.kn-cta .act{display:flex;flex-direction:column;gap:10px}
.kn-cta .act small{font-size:13px;color:rgba(255,255,255,.75);text-align:center}
.kn-credits{margin-top:18px!important;font-size:12px;color:var(--mut)}
@media(prefers-reduced-motion:reduce){.kn *{scroll-behavior:auto}}
.kn [hidden]{display:none!important}


.kn-days li.hi h3::after{background:var(--gold);color:var(--navy)}
.kn-days li.port h3::after{background:var(--pale);color:var(--navy)}
.kn-ext>div{flex:1 1 360px}
.kn-ext .btn{flex:0 0 auto}
.kn-warn{margin-top:12px!important;font-size:13.6px;color:#b91c1c;font-weight:600}
.kn-facts span.lvl{background:#fff4dc;border-color:#e3b83a;color:#7a5400}
.kn-tab{min-width:0}
.kn-tabs{flex-wrap:wrap}
@media(max-width:600px){.kn-tabs{flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.kn-tab{flex:none;scroll-snap-align:start}}
/* Karte */
.kn-mapbox{margin:0 0 30px}
.kn-mapbox svg{width:100%;height:auto;aspect-ratio:2/1;display:block;border-radius:4px 4px 0 0;background:#58a8dc}
.kn-mapbox svg .z{transform:scale(var(--k,1))}
@media(max-width:600px){.kn-mapbox svg .compass,.kn-mapbox svg .deco{display:none}}
.kn-mapbox svg .rp{stroke:#fff;stroke-opacity:.6;stroke-width:2.5;stroke-dasharray:2 7;transition:stroke .3s}
.kn-mapbox svg .rp.on{stroke:#e3b83a;stroke-opacity:1;stroke-width:5;stroke-dasharray:none}
.kn-mapbox svg .st{opacity:0;transition:opacity .3s}
.kn-mapbox svg .st.on,.kn-mapbox svg .st.bs{opacity:1}
.kn-mapbox svg .st.hl circle{r:8}
.kn-mapbox svg .base{opacity:.55;transition:opacity .3s}
.kn-mapbox svg .base.on{opacity:1}
.kn-mapbox figcaption{font-size:12.8px;color:var(--mut);margin-top:8px;text-align:center}
.kn-mapbox .kn-legend2 svg{width:24px;height:24px;aspect-ratio:auto;background:none;border-radius:0}
/* Ehrlich-Bereich */
.kn-honest{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:36px;align-items:start}
@media(max-width:900px){.kn-honest{grid-template-columns:minmax(0,1fr)}}
.kn-honest figure{margin:0;position:relative}
.kn-honest figure img{width:100%;height:auto;aspect-ratio:700/253;object-fit:cover;border-radius:3px;display:block}
.kn-honest figcaption{font-size:12.8px;color:var(--mut);margin-top:6px}
.kn-hlist{display:grid;gap:16px;margin-top:6px}
.kn-hlist>div{display:flex;gap:14px;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:14px 16px}
.kn-hlist svg{flex:none;width:40px;height:40px;padding:9px;border-radius:50%;background:var(--navy);stroke:var(--gold);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.kn-hlist b{display:block;color:var(--navy)}
.kn-hlist p{font-size:15px}
.kn-plus{margin-top:18px!important;background:var(--navy);color:#fff;border-radius:3px;padding:18px 20px}
.kn-plus b{color:var(--gold2)}
/* Fluege */
.kn-flights{width:100%;border-collapse:collapse;font-size:14.5px;background:#fff;border:1px solid var(--g2);margin-top:22px}
.kn-flights th,.kn-flights td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--g2);vertical-align:top}
.kn-flights th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.kn-flights td:first-child{font-weight:700;color:var(--navy);white-space:nowrap}
.kn-flights .ok{color:#0a7a3d;font-weight:700}
.kn-credits a{color:inherit!important;text-decoration:underline}
/* Raster ohne leere Plaetze: 3 Reviere, 3 Flughaefen, 4 Gruende, 6 Kacheln, 24 Galeriefelder */
.kn-why{grid-template-columns:minmax(0,1fr)}
@media(min-width:560px){.kn-why{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kn-bases,.kn-trav{display:grid;gap:20px;grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.kn-bases,.kn-trav{grid-template-columns:repeat(3,minmax(0,1fr))}}
.kn-tiles{grid-template-columns:minmax(0,1fr)}
@media(min-width:620px){.kn-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1040px){.kn-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
.kn-bc li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:6px}
.kn-bc li b{min-width:0}
.kn-bc .btn{margin-top:auto;align-self:flex-start}
.kn-formgrid{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.kn-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:150px;grid-auto-flow:dense;gap:10px}
@media(min-width:700px){.kn-gal{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:170px}}
@media(min-width:1000px){.kn-gal{grid-template-columns:repeat(4,minmax(0,1fr))}}
.kn-gal button{padding:0;border:0;cursor:zoom-in;border-radius:3px;overflow:hidden;background:var(--g2)}
.kn-gal button.w{grid-column:span 2}
.kn-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.kn-gal button:hover img{transform:scale(1.05)}
`
