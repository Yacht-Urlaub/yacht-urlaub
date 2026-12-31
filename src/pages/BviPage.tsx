/**
 * Destination "Karibik – British Virgin Islands" (DE /destinationen/karibik-bvi, EN /en/destinations/caribbean-british-virgin-islands).
 *
 * 1:1 aus dem Artefakt "Sailing the BVI" (Stand 22.12.2026). Texte je Sprache: src/data/bvi/de.html und en.html
 * (Aufbau bewusst verschieden: EN mit Yacht-oder-Kreuzfahrt und Inselhuepfen, DE mit "Fuer wen" und Leeward/Windward).
 * In den HTML-Dateien: href="@/pfad" = interner Link, {{price:...}} = Preis aus src/data/bvi/prices.ts.
 * Das FAQ-Schema wird aus den <details> der HTML-Datei gelesen, steht also immer so auch sichtbar auf der Seite.
 * Kein Product-/Offer-Schema (Reiseziel-Seite, Angebot steht auf /packages/karibik-bvi).
 * Drohnen-Videos und Flugsuche laufen nicht beim Prerender (window.__PRERENDER__), sonst aendert sich der Snapshot taeglich.
 */
import { useEffect, useMemo, useRef } from 'react'
import type { MouseEvent as MouseEvt } from 'react'
import { istB } from '../lib/seite'
import SEO from '../components/SEO'
import { useLang, isEnHost, BASE_DE, BASE_EN, linkHref, withSlash } from '../i18n'
import { useNavigate } from '../navigate'
import { BVI_PRICES } from '../data/bvi/prices'
import { USD_RATE } from '../data/exchangeRate'
import htmlDe from '../data/bvi/de.html?raw'
import htmlEn from '../data/bvi/en.html?raw'

const IMG = '/images/destinationen/karibik-bvi'
const SKYSCANNER = 'https://skyscanner.pxf.io/c/2944578/1027991/13416?associateid=AFF_TRA_19354_00001'

const SEO_TXT = {
  de: {
    title: 'Segeln in der Karibik (BVI): Inseln, Route & Reisezeit',
    desc: 'Karibik-Segelurlaub auf den British Virgin Islands: die schönsten Inseln, eine 10-Tage-Route mit Skipper, beste Reisezeit und für wen sich der Törn eignet.',
    place: 'Segeln in der Karibik – British Virgin Islands',
    tourist: ['Segelurlaub', 'Inselhüpfen', 'Schnorcheln'],
    attractions: ['The Baths, Virgin Gorda', 'White Bay, Jost Van Dyke', 'Riff von Anegada', 'Cane Garden Bay, Tortola', 'The Indians', 'Sandy Cay'],
    crumbAll: 'Destinationen',
    crumbHere: 'Karibik – BVI',
  },
  en: {
    title: 'Sailing the BVI: Tortola, The Baths & Island Hopping',
    desc: 'Things to do in Tortola and the British Virgin Islands by yacht: The Baths, Jost Van Dyke, Anegada & more, plus a 10-day sailing route with skipper.',
    place: 'Sailing the British Virgin Islands',
    tourist: ['Sailing holiday', 'Island hopping', 'Snorkelling'],
    attractions: ['The Baths, Virgin Gorda', 'White Bay, Jost Van Dyke', 'Anegada reef', 'Cane Garden Bay, Tortola', 'The Indians', 'Sandy Cay'],
    crumbAll: 'Destinations',
    crumbHere: 'Caribbean – BVI',
  },
}

// Platzhalter fuellen und interne Links in die Adressform der jeweiligen Domain bringen
function fill(html: string, lang: 'de' | 'en'): string {
  const price = (eur: number) => (lang === 'en' ? `$${(Math.ceil(Math.round(eur * USD_RATE.usd * 100) / 1000) * 10).toLocaleString('en-US')}` : `€ ${eur.toLocaleString('de-DE')}`)
  return html
    .replace(/\{\{price:(\w+)\}\}/g, (_, k: keyof typeof BVI_PRICES) => price(BVI_PRICES[k]))
    .replace(/\{\{rate\}\}/g, USD_RATE.usd.toFixed(2))
    .replace(/href="@([^"#?]*)/g, (_, path: string) => `href="${linkHref(path)}`)
}

const plain = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')

export default function BviPage() {
  const lang = useLang() as 'de' | 'en'
  const t = SEO_TXT[lang]
  const navigate = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const html = useMemo(() => fill(lang === 'en' ? htmlEn : htmlDe, lang), [lang])
  const inner = useMemo(() => {
    if (!istB) return { __html: html }
    // Seite B: gezeichnete Szene statt Drohnenvideo im Kopf, auch auf dem Handy
    const b = '/video/tales/karibik-bvi1-720'
    return { __html: html.replace('<section class="hero">', '<section class="hero szene-hero">').replace(/<img class="scene" src="[^"]+"/, `<img class="scene" src="${b}.webp"`).replace('data-src="/videos/bvi/hero-sandy-spit.mp4"', `data-src="${b}.mp4"`) }
  }, [html])

  const base = isEnHost() ? BASE_EN : BASE_DE
  const destPath = lang === 'en' ? '/destinations' : '/destinationen'
  const pageUrl = `${base}${withSlash(lang === 'en' ? '/destinations/caribbean-british-virgin-islands' : '/destinationen/karibik-bvi')}`
  const faq = [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)]
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      '@id': `${pageUrl}#destination`,
      name: t.place,
      description: t.desc,
      url: pageUrl,
      image: [`${base}${IMG}/bvi-sandy-spit.jpg`, `${base}${IMG}/bvi-baths.webp`, `${base}${IMG}/bvi-palmenstrand.webp`],
      touristType: t.tourist,
      includesAttraction: t.attractions.map(name => ({ '@type': 'TouristAttraction', name })),
    },
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': pageUrl, name: t.title, inLanguage: lang, dateModified: '2026-12-23', about: { '@id': `${pageUrl}#destination` } },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.crumbAll, item: `${base}${withSlash(destPath)}` },
        { '@type': 'ListItem', position: 2, name: t.crumbHere, item: pageUrl },
      ],
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([, q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) },
  ]

  // Interne Links ohne Neuladen der Seite oeffnen
  const onClick = (e: MouseEvt) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element).closest('a')
    const href = a?.getAttribute('href')
    if (!a || a.target || !href?.startsWith('/')) return
    e.preventDefault()
    navigate(href)
  }

  // Drohnen-Loops: erst laden, wenn sichtbar; nicht bei Save-Data/2G/reduzierter Bewegung; Hero-Video nur ab 768 px
  useEffect(() => {
    const el = root.current
    if (!el || (window as { __PRERENDER__?: boolean }).__PRERENDER__) return
    const nc = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || nc?.saveData || /2g/.test(nc?.effectiveType ?? '')) return
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const v = e.target as HTMLVideoElement
      if (e.isIntersecting) {
        if (!v.src) {
          v.muted = true
          v.src = v.dataset.src!
          v.addEventListener('playing', () => v.classList.add('on'), { once: true })
        }
        v.play().catch(() => {})
      } else if (v.src) v.pause()
    }), { rootMargin: '200px' })
    el.querySelectorAll<HTMLVideoElement>('video[data-src]').forEach(v => {
      if (istB || !v.closest('.hero') || matchMedia('(min-width: 768px)').matches) io.observe(v)
    })
    return () => io.disconnect()
  }, [html])

  // Flugsuche: baut den Skyscanner-Partnerlink (Impact) mit Zielsuche. Partner-ID nie entfernen.
  useEffect(() => {
    const box = root.current?.querySelector<HTMLElement>('[data-fly]')
    if (!box || (window as { __PRERENDER__?: boolean }).__PRERENDER__) return
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const plus = (s: string, n: number) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)) }
    const f = (k: string) => box.querySelector<HTMLInputElement>(`[data-f="${k}"]`)!
    const fields = box.querySelectorAll<HTMLInputElement>('[data-f]')
    const link = box.querySelector<HTMLAnchorElement>('a.btn')!
    const today = iso(new Date())
    f('out').min = today
    f('out').value = plus(today, 60)
    f('back').value = plus(today, 72)
    fields.forEach(x => { try { const v = localStorage.getItem(`fly-${x.id}`); if (v !== null && (x.type !== 'date' || v >= today)) x.value = v } catch { /* ohne Speicher */ } })
    const update = () => {
      const out = f('out').value
      if (out) { f('back').min = out; if (!f('back').value || f('back').value < out) f('back').value = plus(out, 12) }
      const c = (s: string) => s.slice(2).replaceAll('-', '')
      link.href = f('from').value && out
        ? `${SKYSCANNER}&u=${encodeURIComponent(`https://www.skyscanner.net/transport/flights/${f('from').value}/${f('to').value}/${c(out)}/${c(f('back').value)}/?adultsv2=${f('pax').value}`)}`
        : SKYSCANNER
      fields.forEach(x => { try { localStorage.setItem(`fly-${x.id}`, x.value) } catch { /* ohne Speicher */ } })
    }
    box.addEventListener('change', update)
    update()
    return () => box.removeEventListener('change', update)
  }, [html])

  return (
    <main className="bv" style={{ paddingTop: '72px' }}>
      <SEO title={t.title} brandSuffix={lang !== 'en'} description={t.desc} image={`${IMG}/bvi-sandy-spit.jpg`} schema={schema} />
      <div ref={root} onClick={onClick} dangerouslySetInnerHTML={inner} />
      <style>{CSS}</style>
    </main>
  )
}

// Stile der Seite (alles unter .bv), aus dem Artefakt uebernommen; Buttons kommen aus index.css
const CSS = `
.bv{--navy:#071b2f;--navy2:#0f2d47;--navy3:#0d1e2e;--blue:#0275b2;--blue2:#0369a1;--sky:#0ea5e9;--pale:#e0f2fe;--gold:#f59e0b;--gold2:#fbbf24;--g1:#f4f7fa;--g2:#e2e8f0;--ink:#1e293b;--mut:#64748b;--wa:#25d366;color:var(--ink);line-height:1.6;overflow-x:clip}
.bv *{min-width:0}
.bv [id]{scroll-margin-top:90px}
.bv a:not(.btn){color:var(--blue)}
.bv h1,.bv h2,.bv h3,.bv p{margin:0}
.bv h1,.bv h2,.bv h3{font-family:'DM Sans','DM Sans Fallback',sans-serif}
.bv p+p{margin-top:12px}
.bv .wrap{max-width:1200px;margin:0 auto;padding-left:max(4vw,16px);padding-right:max(4vw,16px)}
.bv h2{font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:12px;text-wrap:balance}
.bv h3{color:var(--navy)}
.bv .btn.bv-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)}
.bv .btn.bv-wa{background:var(--wa);color:var(--navy);box-shadow:none}
.bv .hero{position:relative;color:#fff;background:var(--navy);overflow:hidden;min-height:min(76vh,680px);display:flex;align-items:flex-end}
.bv .hero img.scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%}
.bv .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,.2) 20%,rgba(7,27,47,.55) 55%,rgba(7,27,47,.9))}
.bv .hero .wrap{position:relative;z-index:2;padding-bottom:52px;padding-top:120px;width:100%}
.bv .crumbs{font-size:12.8px;color:#fff;margin-bottom:14px;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.bv .crumbs a{color:inherit;text-decoration:none}
.bv .eyebrow{font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}
.bv .hero h1{font-size:clamp(34px,5.2vw,58px);line-height:1.05;margin:10px 0 14px;max-width:860px;text-wrap:balance;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.bv .hero p.lead{font-size:clamp(17px,1.6vw,20px);max-width:680px;color:rgba(255,255,255,.92);text-shadow:0 2px 14px rgba(0,0,0,.35)}
.bv .hero .ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.bv .badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.bv .badge{font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:3px;background:var(--gold);color:var(--navy)}
.bv .band{padding:clamp(40px,5vw,72px) 0}
.bv .band.gray{background:var(--g1)}
.bv .kick{font-size:13.6px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--blue);margin-bottom:6px}
.bv h2{font-size:clamp(24px,2.6vw,30px);line-height:1.2;color:var(--navy);margin-bottom:12px;text-wrap:balance}
.bv h3{color:var(--navy)}
.bv .intro{max-width:760px;margin-bottom:28px}
.bv .two{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start}
@media(max-width:960px){.bv .two{grid-template-columns:minmax(0,1fr)}}
.bv .answer{background:var(--pale);border-left:4px solid var(--blue);border-radius:3px;padding:18px 22px;font-size:16.5px;max-width:900px}
.bv .answer b{color:var(--navy);display:block;font-size:13px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
.bv .answerband{padding:28px 0 0}
.bv .side{position:sticky;top:96px;background:var(--navy);color:#fff;border-radius:3px;padding:24px}
.bv .side h3{font-size:17.6px;margin-bottom:12px;color:#fff}
.bv .side table{width:100%;border-collapse:collapse;font-size:14px}
.bv .side td{padding:8px 0;border-top:1px solid rgba(255,255,255,.12);vertical-align:top}
.bv .side td:first-child{color:rgba(255,255,255,.65);width:46%;padding-right:8px}
.bv .side .btn{width:100%;margin-top:18px}
.bv .side .from{margin-top:16px;font-size:13px;color:rgba(255,255,255,.75)}
.bv .side .from b{display:block;font-size:26px;color:#fff;line-height:1.2}
.bv .side .bvilogo{background:#fff;margin:-24px -24px 20px;padding:22px 24px;border-radius:3px 3px 0 0;border-bottom:4px solid var(--gold)}
.bv .side .bvilogo img{display:block;width:100%;max-width:210px;height:auto;margin:0 auto}
.bv .txt figure{margin:22px 0;position:relative}
.bv .txt figure img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:3px;display:block}
.bv .txt figcaption{font-size:13px;color:var(--mut);margin-top:6px}
.bv .note{margin-top:18px;background:#fff4dc;border-left:4px solid #e3b83a;border-radius:3px;padding:14px 16px;font-size:15px;color:#4a3500}
.bv .note b{color:#4a3500}
.bv .tw{overflow-x:auto;border:1px solid var(--g2);border-radius:3px;background:#fff}
.bv table.t{width:100%;border-collapse:collapse;font-size:15px}
.bv .t th,.bv .t td{padding:12px 14px;text-align:left;border-bottom:1px solid var(--g2);vertical-align:top}
.bv .t th{background:var(--navy);color:#fff;font-weight:600;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.bv .t td:first-child{font-weight:700;color:var(--navy);min-width:170px}
.bv .t td small{display:block;font-weight:500;color:var(--mut);font-size:13px}
.bv .t tr:last-child td{border-bottom:0}
.bv .t .y{color:#0a7a3d;font-weight:600}
.bv .route{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:36px;align-items:start}
@media(max-width:900px){.bv .route{grid-template-columns:minmax(0,1fr)}}
.bv .map{margin:0;position:sticky;top:96px}
.bv .map img{width:100%;height:auto;display:block;border-radius:4px;box-shadow:0 2px 12px rgba(0,0,0,.1)}
.bv .map figcaption{font-size:12.8px;color:var(--mut);margin-top:8px}
@media(max-width:900px){.bv .map{position:static}}
.bv .stops{list-style:none;margin:0;padding:0;border-left:3px solid #f5c330;margin-left:12px;counter-reset:s}
.bv .stops li{position:relative;padding:0 0 18px 28px;counter-increment:s}
.bv .stops li::before{content:counter(s);position:absolute;left:-15px;top:0;width:26px;height:26px;border-radius:50%;background:#0b5ea8;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff}
.bv .stops li.home::before{content:"⚓";background:var(--navy)}
.bv .stops b{color:var(--navy);display:block}
.bv .stops span{font-size:14.8px;color:#444}
.bv .facts{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 22px}
.bv .facts span{font-size:13px;font-weight:600;background:#fff;border:1px solid var(--g2);border-radius:3px;padding:4px 10px;color:var(--navy)}
.bv .pkg{margin-top:28px;background:var(--navy);color:#fff;border-radius:3px;padding:24px 28px;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}
.bv .pkg div{flex:1 1 340px}
.bv .pkg h3{font-size:21px;margin:4px 0 6px;color:#fff}
.bv .pkg p{color:rgba(255,255,255,.88)}
.bv .pkg .pr{font-size:28px;font-weight:700;color:#fff;line-height:1.1}
.bv .pkg .pr small{display:block;font-size:13px;font-weight:400;color:rgba(255,255,255,.75)}
.bv .pkg .act{display:flex;flex-direction:column;gap:8px;align-items:stretch}
.bv .pricebox{margin-top:36px;max-width:760px}
.bv .pricebox h3{font-size:21px;margin-bottom:12px}
.bv .pnote{font-size:13.5px;color:var(--mut);margin-top:10px}
.bv .cmp td:nth-child(2){background:#f1f9ff}
.bv .ex{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}
.bv .ex>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px}
.bv .ex>div.top{border:2px solid var(--blue);box-shadow:0 6px 20px rgba(2,117,178,.15)}
.bv .ex h3{font-size:19px;margin-bottom:6px}
.bv .ex small{display:block;color:var(--mut);font-size:13px;margin-bottom:8px}
.bv .ex .badge{display:inline-block;margin-bottom:10px}
.bv .trav{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}
.bv .trav>div{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:22px;display:flex;flex-direction:column;gap:8px}
.bv .trav h3{font-size:19px}
.bv .trav p{font-size:15px}
.bv details{background:#fff;border:1px solid var(--g2);border-radius:3px;padding:16px 20px;margin-bottom:10px}
.bv summary{font-weight:700;color:var(--navy);cursor:pointer}
.bv details p{margin-top:10px}
.bv .cta{background:var(--navy);color:#fff;border-radius:3px;padding:clamp(26px,4vw,44px);display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}
.bv .cta h2{color:#fff}
.bv .cta p{color:rgba(255,255,255,.88);max-width:620px}
.bv .cta .act{display:flex;flex-direction:column;gap:10px}
.bv .cta .act small{font-size:13px;color:rgba(255,255,255,.7);text-align:center}
.bv .cta .kick{color:var(--gold2)}
.bv .links{margin-top:18px;font-size:15px}
.bv .hero video.scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .8s}
.bv .hero video.scene.on{opacity:1}
.bv .hlgrid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:16px}
.bv .hl{position:relative;overflow:hidden;border-radius:4px;background:var(--navy);color:#fff;min-height:440px;display:flex;align-items:flex-end}
.bv .hl.w5{grid-column:span 5}
.bv .hl.w7{grid-column:span 7}
.bv .hl.w12{grid-column:span 12;min-height:560px}
.bv .hl img,.bv .hl video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.bv .hl video{opacity:0;transition:opacity .8s}
.bv .hl video.on{opacity:1}
.bv .hl::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,27,47,0) 30%,rgba(7,27,47,.6) 62%,rgba(7,27,47,.92))}
.bv .hl>div{position:relative;z-index:2;padding:26px 28px;max-width:620px;text-shadow:0 1px 10px rgba(0,0,0,.45)}
.bv .hl h3{color:#fff;font-size:clamp(25px,2.8vw,36px);line-height:1.1;margin:0 0 8px}
.bv .hl p{margin:0;font-size:16px;color:rgba(255,255,255,.95)}
.bv .hl .where{font-size:13.5px;font-weight:700;color:#fff;margin-bottom:6px}
.bv .hl.still img{animation:bv-drift 22s ease-in-out infinite alternate}
.bv .hl.still.b img{animation-direction:alternate-reverse}
@keyframes bv-drift{from{transform:scale(1)}to{transform:scale(1.12) translate(-2%,-1.5%)}}
@media(max-width:860px){.bv .hl.w5,.bv .hl.w7,.bv .hl.w12{grid-column:span 12;min-height:400px}.bv .hl>div{padding:20px}}
.bv .film{display:flex;align-items:center;gap:18px;margin-top:16px;background:var(--navy);color:#fff;text-decoration:none;border-radius:4px;overflow:hidden;min-height:96px;position:relative;padding-right:20px}
.bv .film img{width:170px;height:96px;object-fit:cover;flex:none}
.bv .film b{display:block;color:#fff;font-size:18px}
.bv .film small{font-size:13.5px;color:rgba(255,255,255,.75)}
.bv .film .play{position:absolute;left:61px;top:50%;margin-top:-24px;width:48px;height:48px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center}
.bv .film .play::before{content:"";border-left:15px solid var(--navy);border-top:10px solid transparent;border-bottom:10px solid transparent;margin-left:4px}
.bv .fly{background:var(--navy);color:#fff;border-radius:4px;padding:26px 28px;margin-bottom:20px}
.bv .fly .badge{display:inline-block;margin-bottom:10px}
.bv .fly h3{color:#fff;font-size:22px;margin-bottom:4px}
.bv .fly>p{color:rgba(255,255,255,.88);max-width:720px}
.bv .fform{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:18px 0 14px;align-items:end}
.bv .fform label{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600}
.bv .fform select,.bv .fform input{font:inherit;font-size:16px;font-weight:400;padding:10px 12px;min-height:46px;width:100%;border:0;border-radius:3px;background:#fff;color:var(--ink)}
.bv .fform .btn{min-height:46px;padding:12px 16px}
.bv .fly small{font-size:13px;color:rgba(255,255,255,.75);display:block}
@media (prefers-reduced-motion:reduce){.bv *,.bv *::before,.bv *::after{animation:none!important;transition:none!important}}
@media(max-width:960px),(max-height:860px){.bv .side{position:static}}
.bv .stops li:last-child{padding-bottom:0}
@media(max-width:620px){
.bv .t.stack,.bv .t.stack tbody,.bv .t.stack tr,.bv .t.stack td{display:block}
.bv .t.stack thead{display:none}
.bv .t.stack tr{padding:6px 0;border-bottom:1px solid var(--g2)}
.bv .t.stack tr:last-child{border-bottom:0}
.bv .t.stack td{border:0;padding:6px 14px}
.bv .t.stack td[data-label]::before{content:attr(data-label);display:block;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}
}
`
