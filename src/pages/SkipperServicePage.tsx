/**
 * Skipper und Bordservice – Yachturlaub mit Crew (nur Deutsch)
 * DE https://www.yacht-urlaub.net/charter/skipper-und-bord-service/  (vorher /skipper/, siehe netlify.toml)
 * EN (hreflang-Gegenstueck, unveraendert): /charter/crew-charter -> SkipperPage.tsx
 *
 * Inhalt und Aufbau laut Entwurf "Skipper-Seite neu" (Landingpage fuer "Yachturlaub mit Crew"): Hero mit Kurzantwort,
 * Sprungleiste, Optionen, Skipper, Bordservice, Inklusive-Tabelle, Kinder, Ablauf, FAQ, Anfrage.
 * - Keine Preise und keine Ab-Preise auf der Seite, deshalb kein Offer-/Product-Schema (Service, FAQPage, BreadcrumbList, WebPage).
 * - Kurzantwort, Tabelle und FAQ stehen im prerenderten HTML (kein Nachladen, <details> ist ok).
 * - Formular: unveraendert das bisherige 'skipper-anfrage' (gleiche Felder, gleicher Versand ueber sendForm, gleiche Events).
 * - FAQ-Antworten und FAQPage-Schema kommen aus derselben Liste (nur sichtbare Fragen).
 */
import { useState } from 'react'
import type { FormEvent } from 'react'
import SEO from '../components/SEO'
import RecaptchaHinweis from '../components/RecaptchaHinweis'
import { Link } from '../router'
import { BASE_DE, withSlash } from '../i18n'
import { sendForm } from '../lib/sendForm'

const IMG = '/images/charter'
const PAGE_PATH = '/charter/skipper-und-bord-service'
// Datum der letzten inhaltlichen Aenderung (WebPage.dateModified); bei Textaenderungen mitziehen
const DATE_MODIFIED = '2026-12-20'

const OPTIONS = [
  {
    top: true, who: 'Für Einsteiger & Entspannte', name: 'Nur Skipper',
    text: 'Der Skipper segelt, Sie genießen. Kochen und Einkauf organisieren Sie als Gruppe selbst oder Sie gehen abends essen.',
    list: ['Sicheres Navigieren, An- & Ablegen', 'Revier- und Restauranttipps', 'Mitsegeln möglich, nie Pflicht'],
  },
  {
    who: 'Für Familien & Genießer', name: 'Skipper + Hostess / Koch',
    text: 'Die Komfortvariante: Neben dem Skipper kümmert sich der Bordservice um Einkauf, Frühstück, Mittagssnack und auf Wunsch das Abendessen.',
    list: ['Alles aus „Nur Skipper“', 'Einkauf, Kochen, Abwasch', 'Gemeinschaftsräume sauber'],
  },
  {
    who: 'Für Paare & Alleinreisende', name: 'Kabine auf einem Crew-Törn',
    text: 'Sie buchen nicht die ganze Yacht, sondern eine Kabine bzw. Koje auf einem unserer Törns. Skipper und Route sind schon dabei.',
    list: ['Ideal ohne eigene Gruppe', 'Feste Termine und Routen'], toerns: true,
  },
]

const EXTRAS = ['Yoga-Instruktor', 'Kite-Instruktor', 'Nanny / Kinderbetreuung', 'Moderator für Team- & Business-Events']

const SKIPPER_YES = [
  'navigiert die Yacht sicher entlang der Route',
  'gibt Tipps zu Buchten, Orten und Revier',
  'hilft beim Reservieren von Restaurants und Aktivitäten',
  'reinigt die Außenseite der Yacht',
  'schläft in einer eigenen Kabine an Bord',
]
const SKIPPER_NO = [
  'reinigt keine Innenräume',
  'kocht nicht',
  'kauft keine Lebensmittel ein',
  'passt nicht auf Kinder auf',
  'geht keine unnötigen Risiken ein',
]
const BORD_YES = [
  'übernimmt den Lebensmittel-Einkauf',
  'macht Frühstück und Mittagssnack, Abendessen nach Absprache',
  'spült und räumt die Küche auf',
  'reinigt die Gemeinschaftsräume',
  'empfiehlt und reserviert Restaurants',
]
const BORD_NO = [
  'reinigt keine Kabinen',
  'navigiert die Yacht nicht',
  'reinigt nicht die Außenseite',
  'passt nicht auf Kinder auf',
]

const GALLERY = [
  { src: `${IMG}/tacos-800.webp`, w: 477, h: 600, alt: 'Typisches Essen an Bord – Tacos' },
  { src: `${IMG}/fruehstueck-an-bord-800.webp`, w: 800, h: 533, alt: 'Frühstück an Bord' },
  { src: `${IMG}/essen-an-bord-800.webp`, w: 800, h: 536, alt: 'Essen an Bord' },
  { src: `${IMG}/typisches-fruehstueck-800.webp`, w: 800, h: 450, alt: 'Typisches Frühstück an Bord' },
  { src: `${IMG}/bordservice-800.webp`, w: 800, h: 579, alt: 'Unser Bordservice' },
]

const INKLUSIVE: [string, string, string, string][] = [
  ['Yacht (Charter)', 'ja, bei Buchung über uns', '–', 'Alternativ eigene Yacht, dann nur Crew'],
  ['Skipper-Honorar', 'ja', '–', 'Tagessatz je nach Revier und Saison'],
  ['Hostess / Koch', 'ja, wenn gebucht', '–', 'braucht eigenen Schlafplatz'],
  ['Verpflegung der Crew', '–', 'ja', 'nach seemännischem Brauch aus der Bordkasse'],
  ['Lebensmittel & Getränke', '–', 'ja', 'Einkauf übernimmt der Bordservice'],
  ['Hafen-/Marinagebühren, Bojen', '–', 'ja', 'je nach Route'],
  ['Diesel', 'optional als Diesel-Pauschale', 'ja, ohne Pauschale', 'Mit unserer Diesel-Pauschale ist der Treibstoff fix kalkuliert, sonst Abrechnung nach Verbrauch'],
  ['Endreinigung, Kurtaxe, Kaution', 'je nach Angebot', '–', 'im Angebot ausgewiesen'],
]

const STEPS: [string, string][] = [
  ['Anfrage senden', 'Revier, Termin, Personenzahl und gewünschte Crew angeben, mit oder ohne eigene Yacht.'],
  ['Angebot erhalten', 'Wir schlagen Yacht und Crew vor und schicken das Angebot mit allen Leistungen.'],
  ['Skipper kennenlernen', 'Vor der Abreise meldet sich Ihr Skipper und plant die Route mit Ihnen. Eine Törnbesprechung ist optional.'],
  ['Ablegen', 'Einchecken, Bordkasse einrichten, los geht’s. Die Crew kümmert sich um den Rest.'],
]

const FAQ: [string, string][] = [
  ['Brauche ich einen Segelschein, wenn ich einen Skipper buche?', 'Nein. Der Skipper ist für die Yacht verantwortlich und navigiert. Sie brauchen weder Schein noch Segelerfahrung.'],
  ['Muss ich beim Segeln mithelfen?', 'Nein. Mithelfen und Mitsegeln ist gern gesehen, aber kein Muss. Sie können Leinen und Steuer übernehmen oder einfach entspannen.'],
  ['Wo schläft der Skipper?', 'Der Skipper belegt eine eigene Kabine an Bord. So bleibt der Salon für Ihre Gruppe frei. Auch der Bordservice braucht einen eigenen Schlafplatz.'],
  ['Kocht der Skipper?', 'Nein. Kochen, Einkaufen und Abwasch übernimmt der Bordservice (Hostess oder Koch), den Sie dazubuchen können.'],
  ['Kann ich Skipper oder Hostess zu meiner eigenen Charteryacht buchen?', 'Ja. Sie können Personal auch zu einer Yacht buchen, die Sie bereits gechartert haben.'],
  ['Woher kommen Ihre Skipper?', 'Unsere Vertrauens-Skipper sind handverlesen: Wir wählen sie gezielt für jede Crew aus, schulen und briefen sie vorab und entsenden sie direkt. Kein kurzfristig vor Ort angeheuerter Skipper, keine Fremdfirmen oder Dritte.'],
  ['Wer passt auf die Kinder auf?', 'Weder Skipper noch Bordservice übernehmen die Kinderbetreuung. Dafür können Sie eine Nanny dazubuchen.'],
  ['Was kostet ein Skipper pro Tag?', 'Das hängt von Revier, Saison und Dauer ab. Die Verpflegung des Skippers läuft über die Bordkasse. Ein genaues Angebot erhalten Sie über die Anfrage.'],
]

const JUMP: [string, string][] = [
  ['optionen', 'Optionen'], ['skipper', 'Skipper'], ['bordservice', 'Bordservice'], ['inklusive', 'Was ist inklusive?'],
  ['kinder', 'Mit Kindern'], ['ablauf', 'Ablauf'], ['faq', 'FAQ'], ['anfrage', 'Anfrage'],
]

const CSS = `
.sk .sk-w{max-width:1180px;margin:0 auto;padding:0 20px}
.sk h2,.sk h3{font-family:'DM Sans','DM Sans Fallback',sans-serif;color:var(--navy);line-height:1.15;margin:0 0 .6em;font-weight:800}
.sk h2{font-size:clamp(1.6rem,3.4vw,2.25rem)}
.sk h3{font-size:1.25rem}
.sk section{padding:64px 0;scroll-margin-top:130px}
.sk .sk-lead{font-size:1.1rem;color:var(--gray);max-width:720px;margin:0 0 1.75rem;line-height:1.7}
.sk p{line-height:1.75;margin:0 0 1em}
.sk .sk-sea{background:#E8F3F9}
.sk .sk-hero{background:var(--navy);color:#fff}
.sk .sk-hero .sk-w{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:40px;align-items:center;padding-top:48px;padding-bottom:48px}
.sk .sk-crumb{font-size:.88rem;color:#9fb6cc;margin-bottom:18px}
.sk .sk-crumb a{color:#9fb6cc;text-decoration:none}
.sk .sk-hero h1{font-family:'DM Sans','DM Sans Fallback',sans-serif;font-size:clamp(2rem,4.6vw,3.1rem);line-height:1.07;font-weight:800;color:#fff;margin:0 0 18px}
.sk .sk-answer{background:rgba(255,255,255,.07);border-left:4px solid #4fb3e8;padding:18px 20px;margin:0 0 24px;font-size:1.05rem;line-height:1.7}
.sk .sk-answer b{display:block;font-size:.88rem;color:#9fd6f5;margin-bottom:4px}
.sk .sk-cta{display:flex;gap:12px;flex-wrap:wrap}
.sk .sk-facts{display:flex;gap:22px;flex-wrap:wrap;margin-top:26px;font-size:.88rem;color:#c9d6e2}
.sk .sk-facts span{max-width:230px}
.sk .sk-facts b{color:#fff;display:block;font-size:1rem}
.sk .sk-pic{aspect-ratio:4/3.4;border-radius:3px;overflow:hidden;background:#0b4f78}
.sk .sk-pic img,.sk .sk-ph img{width:100%;height:100%;object-fit:cover;display:block}
.sk .sk-jump{border-bottom:1px solid var(--gray-mid);background:#fff}
.sk .sk-jump .sk-w{display:flex;gap:6px;overflow-x:auto;padding-top:6px;padding-bottom:6px}
.sk .sk-jump a{flex:none;padding:10px 14px;text-decoration:none;color:var(--navy);font-size:.95rem;font-weight:500}
.sk .sk-jump a:hover{color:var(--blue)}
.sk .sk-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.sk .sk-opt{background:#fff;padding:24px;border-top:4px solid var(--gray-mid)}
.sk .sk-opt.top{border-top-color:var(--blue)}
.sk .sk-opt p{margin:.3em 0;color:var(--gray);font-size:.95rem}
.sk .sk-opt ul{padding-left:18px;margin:12px 0 0}
.sk .sk-opt li{margin:4px 0}
.sk .sk-opt .for{font-size:.88rem;font-weight:700;color:var(--blue);margin-bottom:6px}
.sk .sk-extras{margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.sk .sk-extras span{background:#fff;padding:8px 14px;font-size:.95rem;border:1px solid var(--gray-mid)}
.sk .sk-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px;align-items:start}
.sk .sk-two p{max-width:62ch}
.sk .sk-dos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:8px}
.sk .sk-dos>div{border:1px solid var(--gray-mid);background:#fff;padding:18px 20px}
.sk .sk-dos h3{font-size:1rem}
.sk .sk-dos ul{list-style:none;padding:0;margin:0}
.sk .sk-dos li{padding:6px 0 6px 26px;position:relative;border-top:1px solid var(--gray-mid)}
.sk .sk-dos li:first-child{border-top:0}
.sk .sk-yes li::before{content:"✓";position:absolute;left:0;color:#1a8a4a;font-weight:800}
.sk .sk-no li::before{content:"✕";position:absolute;left:2px;color:#b3261e;font-weight:800}
.sk .sk-ph{aspect-ratio:4/3;border-radius:3px;overflow:hidden;margin:0}
.sk .sk-gal{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin-top:12px;padding-bottom:6px}
.sk .sk-gal figure{flex:0 0 46%;margin:0;scroll-snap-align:start}
.sk .sk-gal img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;display:block;border-radius:3px}
.sk .sk-gal figcaption{font-size:.8rem;color:var(--gray);margin-top:4px}
.sk .sk-trust{background:var(--navy);color:#fff;padding:22px 24px;margin:22px 0;border-left:5px solid #4fb3e8}
.sk .sk-trust b{display:block;font-size:1.15rem;margin-bottom:6px}
.sk .sk-trust p{margin:0;color:#d5e1ec}
.sk .sk-scroll{overflow-x:auto}
.sk table{border-collapse:collapse;width:100%}
.sk th,.sk td{text-align:left;padding:14px 12px;border-bottom:1px solid var(--gray-mid);vertical-align:top}
.sk th{font-size:.88rem;color:var(--gray)}
.sk .sk-steps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;counter-reset:s}
.sk .sk-steps li{counter-increment:s;border-top:4px solid var(--blue);padding:18px 4px 0}
.sk .sk-steps li::before{content:counter(s);display:block;font-size:2.5rem;font-weight:800;color:var(--blue);line-height:1;margin-bottom:8px}
.sk .sk-steps b{display:block;margin-bottom:4px}
.sk .sk-steps span{color:var(--gray);font-size:.95rem}
.sk .sk-faq{max-width:820px}
.sk .sk-faq details{background:#fff;border:1px solid var(--gray-mid);margin-bottom:10px}
.sk .sk-faq summary{cursor:pointer;padding:16px 20px;font-weight:700;font-size:1.05rem;list-style:none;min-height:44px}
.sk .sk-faq summary::-webkit-details-marker{display:none}
.sk .sk-faq summary::after{content:"+";float:right;color:var(--blue);font-size:1.4rem;line-height:1}
.sk .sk-faq details[open] summary::after{content:"–"}
.sk .sk-faq details p{margin:0;padding:0 20px 18px;color:var(--gray)}
.sk #anfrage{background:var(--navy);color:#fff}
.sk #anfrage h2{color:#fff}
.sk #anfrage p{color:#c9d6e2}
.sk #anfrage a{color:#9fd6f5}
.sk .sk-form{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.sk .sk-form label{display:grid;gap:6px;font-size:.88rem;color:#c9d6e2}
.sk .sk-form input,.sk .sk-form textarea{font:inherit;font-size:1rem;padding:12px;border:1px solid #2a4560;background:#0c2438;color:#fff;border-radius:4px;min-height:48px;width:100%}
.sk .sk-form textarea{min-height:130px;resize:vertical}
.sk .sk-form .full{grid-column:1/-1}
.sk .sk-form :focus-visible,.sk a:focus-visible,.sk summary:focus-visible{outline:3px solid #4fb3e8;outline-offset:2px}
.sk .sk-ok{background:#0e3a22;border-left:4px solid #3ccf7f;padding:16px 18px;color:#fff}
.sk .sk-err{color:#ffb4ab;font-size:.9rem;margin:0}
@media(min-width:900px){.sk .sk-jump{position:sticky;top:72px;z-index:5}}
@media(max-width:860px){
  .sk .sk-hero .sk-w{grid-template-columns:minmax(0,1fr)}
  .sk .sk-pic{order:-1;aspect-ratio:16/9}
  .sk .sk-opts{grid-template-columns:minmax(0,1fr)}
  .sk .sk-two{grid-template-columns:minmax(0,1fr);gap:24px}
  .sk .sk-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sk section{scroll-margin-top:90px}
}
@media(max-width:600px){
  .sk section{padding:44px 0}
  .sk .sk-form{grid-template-columns:minmax(0,1fr)}
  .sk .sk-gal figure{flex-basis:78%}
  .sk table{font-size:.9rem}
  .sk .sk-stack thead{display:none}
  .sk .sk-stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--gray-mid)}
  .sk .sk-stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}
  .sk .sk-stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;color:var(--gray);font-size:.82rem}
}
@media(max-width:520px){.sk .sk-dos{grid-template-columns:minmax(0,1fr)}}
@media(max-width:480px){.sk .sk-steps{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.sk *{scroll-behavior:auto!important}}
`

function DoDont({ yesTitle, yes, noTitle, no }: { yesTitle: string; yes: string[]; noTitle: string; no: string[] }) {
  return (
    <div className="sk-dos">
      <div className="sk-yes"><h3>{yesTitle}</h3><ul>{yes.map(t => <li key={t}>{t}</li>)}</ul></div>
      <div className="sk-no"><h3>{noTitle}</h3><ul>{no.map(t => <li key={t}>{t}</li>)}</ul></div>
    </div>
  )
}

export default function SkipperServicePage() {
  const [form, setForm] = useState({ name: '', email: '', telefon: '', nachricht: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSending(true)
    setFailed(false)
    // Gleiche Function und gleicher Formularname wie bisher ('skipper-anfrage'), damit Mail und Conversion-Event unveraendert bleiben
    const ok = await sendForm('skipper-anfrage', form)
    setSending(false)
    if (ok) setSent(true)
    else setFailed(true)
  }

  const url = `${BASE_DE}${withSlash(PAGE_PATH)}`
  const org = { '@type': 'Organization', name: 'Yacht-Urlaub', url: `${BASE_DE}/` }
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Start', item: `${BASE_DE}/` },
        { '@type': 'ListItem', position: 2, name: 'Charter', item: `${BASE_DE}/charter/` },
        { '@type': 'ListItem', position: 3, name: 'Skipper und Bordservice', item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Skipper und Bordservice: Yachturlaub mit Crew',
      url,
      inLanguage: 'de',
      dateModified: DATE_MODIFIED,
      isPartOf: { '@type': 'WebSite', name: 'Yacht-Urlaub', url: `${BASE_DE}/` },
      primaryImageOfPage: `${BASE_DE}${IMG}/skipper-hd.jpg`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Yachturlaub mit Crew: Skipper, Hostess und Bordservice',
      serviceType: 'Crewed Yacht Charter',
      description: 'Skipper, Hostess oder Koch zu einer Charteryacht oder zu einem Crew-Törn dazubuchen. Der Skipper navigiert, der Bordservice kocht und hält die Gemeinschaftsräume sauber.',
      url,
      provider: org,
      areaServed: ['Kroatien', 'Griechenland', 'Karibik', 'Seychellen'].map(name => ({ '@type': 'Place', name })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ]

  return (
    <main className="sk" style={{ paddingTop: '72px' }}>
      <SEO
        title="Skipper und Bordservice: Yachturlaub mit Crew | YACHT-URLAUB"
        brandSuffix={false}
        description="Skipper, Hostess oder Koch zubuchen – auch zur eigenen Charteryacht. Was die Crew an Bord macht, was inklusive ist und wie die Buchung abläuft."
        image={`${IMG}/skipper-hd.jpg`}
        schema={schema}
      />
      <style>{CSS}</style>

      {/* Hero mit Kurzantwort */}
      <header className="sk-hero">
        <div className="sk-w">
          <div>
            <nav className="sk-crumb" aria-label="Brotkrumen">
              <Link to="/">Start</Link> › <Link to="/charter">Charter</Link> › Skipper und Bordservice
            </nav>
            <h1>Skipper und Bordservice – Yachturlaub mit Crew</h1>
            <div className="sk-answer"><b>Kurz gesagt</b>Bei einem Yachturlaub mit Crew übernimmt ein professioneller Skipper Navigation, An- und Ablegen. Auf Wunsch kauft eine Hostess bzw. ein Koch ein, kocht und hält Küche und Salon sauber. Sie brauchen keinen Segelschein und müssen nicht mitsegeln. Die Crew können Sie zu einem unserer Törns oder zu einer bereits gecharterten Yacht dazubuchen.</div>
            <div className="sk-cta">
              <a className="btn btn-primary" href="#anfrage">Crew anfragen</a>
              <a className="btn btn-outline" href="#optionen">Optionen vergleichen</a>
            </div>
            <div className="sk-facts">
              <span><b>Handverlesene Skipper von Yacht-Urlaub</b>„Vertrauens-Skipper“: gezielt für Sie ausgewählt &amp; gebrieft</span>
              <span><b>Kontakt vor Abreise</b>Routenplanung mit dem Skipper</span>
              <span><b>Auch zur eigenen Yacht</b>Personal einzeln zubuchbar</span>
            </div>
          </div>
          <div className="sk-pic">
            <img
              src={`${IMG}/skipper-header-1600.webp`}
              srcSet={`${IMG}/skipper-header-800.webp 800w, ${IMG}/skipper-header-1600.webp 1600w`}
              sizes="(max-width: 860px) 100vw, 560px"
              width={1600} height={1004} fetchPriority="high" decoding="async"
              alt="Crew auf dem Vorschiff einer Segelyacht auf Kurs zur Küste"
            />
          </div>
        </div>
      </header>

      <nav className="sk-jump" aria-label="Inhalt">
        <div className="sk-w">
          {JUMP.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
      </nav>

      {/* Optionen */}
      <section id="optionen" className="sk-sea">
        <div className="sk-w">
          <h2>Welche Crew-Option passt zu Ihnen?</h2>
          <p className="sk-lead">Drei Varianten, je nachdem, wie viel Sie an Bord selbst machen möchten. Personal können Sie auch zu einer Yacht buchen, die Sie bereits gechartert haben.</p>
          <div className="sk-opts">
            {OPTIONS.map(o => (
              <div key={o.name} className={`sk-opt${o.top ? ' top' : ''}`}>
                <div className="for">{o.who}</div>
                <h3>{o.name}</h3>
                <p>{o.text}</p>
                <ul>
                  {o.list.map(x => <li key={x}>{x}</li>)}
                  {o.toerns && <li><Link to="/toerns" style={{ color: 'var(--blue)' }}>Zu unseren Törn-Angeboten »</Link></li>}
                </ul>
              </div>
            ))}
          </div>
          <div className="sk-extras"><b>Zusätzlich buchbar:</b>{EXTRAS.map(x => <span key={x}>{x}</span>)}</div>
        </div>
      </section>

      {/* Skipper */}
      <section id="skipper">
        <div className="sk-w sk-two">
          <div>
            <h2>Was macht der Skipper an Bord?</h2>
            <p>Der Skipper navigiert die Yacht sicher von Hafen zu Hafen, legt selbstständig an und ab und kennt das Revier aus erster Hand. Mithelfen und Mitsegeln ist willkommen, aber kein Muss: Sie können Leinen und Steuer übernehmen oder sich einfach zurücklehnen.</p>
            <p>Schon vor der Abreise meldet sich Ihr Skipper, um die Route mit Ihnen zu planen. Auf Wunsch gibt es zusätzlich eine Törnbesprechung zum persönlichen Kennenlernen.</p>
            <div className="sk-trust"><b>Vertrauens-Skipper: handverlesen von Yacht-Urlaub</b><p>Kein Zufallsskipper, der wenige Tage vorher vor Ort angeheuert wird. Wir wählen Ihren Skipper gezielt für Ihre Crew aus, schulen ihn und briefen ihn vorab zu Route, Wünschen und Erfahrung an Bord. Keine Fremdfirmen, keine Vermittlung über Dritte.</p></div>
            <p>Der Skipper belegt eine eigene Kabine und wird nach seemännischem Brauch aus der Bordkasse mitverpflegt. <Link to="/crew" style={{ color: 'var(--blue)' }}>Unser Stamm-Personal kennenlernen »</Link></p>
          </div>
          <div>
            <figure className="sk-ph" style={{ marginBottom: 16 }}>
              <img src={`${IMG}/skipper-hd-1200.webp`} width={1200} height={675} loading="lazy" decoding="async" alt="Yacht-Urlaub-Skipper am Steuer einer Segelyacht vor der istrischen Küste" />
            </figure>
            <DoDont yesTitle="Der Skipper …" yes={SKIPPER_YES} noTitle="Der Skipper … nicht" no={SKIPPER_NO} />
          </div>
        </div>
      </section>

      {/* Bordservice */}
      <section id="bordservice" className="sk-sea">
        <div className="sk-w sk-two">
          <div>
            <figure className="sk-ph">
              <img src={`${IMG}/hostess-an-bord.webp`} width={1000} height={667} loading="lazy" decoding="async" alt="Hostess serviert das Essen an Bord" />
            </figure>
            <div className="sk-gal">
              {GALLERY.map(g => (
                <figure key={g.src}>
                  <img src={g.src} width={g.w} height={g.h} loading="lazy" decoding="async" alt={g.alt} />
                  <figcaption>{g.alt}</figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div>
            <h2>Hostess &amp; Koch: der Bordservice</h2>
            <p>Mit Bordservice müssen Sie sich um nichts kümmern, was mit Essen zu tun hat. Die Hostess bzw. der Koch erledigt den Einkauf vor dem Start, bereitet Frühstück und Mittagssnack zu und kocht nach Absprache das Abendessen. Danach wird gespült und die Küche aufgeräumt. Der Skipper bleibt am Steuer, Sie haben Urlaub.</p>
            <DoDont yesTitle="Der Bordservice …" yes={BORD_YES} noTitle="Der Bordservice … nicht" no={BORD_NO} />
            <p style={{ fontSize: '.9rem', color: 'var(--gray)' }}>Der Bordservice braucht einen eigenen Schlafplatz an Bord. Planen Sie bei der Yachtwahl also eine Kabine mehr ein.</p>
          </div>
        </div>
      </section>

      {/* Inklusive */}
      <section id="inklusive">
        <div className="sk-w">
          <h2>All-inclusive mit Crew: Was ist drin, was nicht?</h2>
          <p className="sk-lead">Die Grundfrage hinter „Katamaran mit Skipper und Hostess all inclusive“: Was zahlen Sie im Angebot, was über die Bordkasse vor Ort?</p>
          <div className="sk-scroll">
            <table className="sk-stack">
              <thead><tr><th>Posten</th><th>Im Crew-Angebot</th><th>Bordkasse vor Ort</th><th>Hinweis</th></tr></thead>
              <tbody>
                {INKLUSIVE.map(r => (
                  <tr key={r[0]}>
                    <td data-l="Posten"><b>{r[0]}</b></td>
                    <td data-l="Im Crew-Angebot">{r[1]}</td>
                    <td data-l="Bordkasse vor Ort">{r[2]}</td>
                    <td data-l="Hinweis">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Kinder */}
      <section id="kinder" className="sk-sea">
        <div className="sk-w sk-two">
          <div>
            <h2>Yachturlaub mit Crew und Kindern</h2>
            <p>Gerade Familien profitieren von einer Crew: Der Skipper wählt geschützte Buchten und kurze Etappen, und die Eltern müssen nicht gleichzeitig segeln und auf die Kinder achten. Wichtig ist, dass weder Skipper noch Bordservice die Kinderbetreuung übernehmen. Dafür können Sie eine Nanny dazubuchen.</p>
            <p>Für Familien eignet sich meist ein Segelkatamaran: Er liegt ruhig im Wasser, krängt kaum und bietet viel Platz an Deck. <Link to="/toerns/familien" style={{ color: 'var(--blue)' }}>Familientörns ansehen »</Link></p>
          </div>
          <div className="sk-dos" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
            <div className="sk-yes">
              <h3>Gut zu wissen</h3>
              <ul>
                <li>Rettungswesten in Kindergrößen vorab anfragen</li>
                <li>Nanny bzw. Kinderbetreuung an Bord zubuchbar</li>
                <li>Route und Etappenlänge planen Sie gemeinsam mit dem Skipper vor der Abreise</li>
                <li>Katamaran: getrennte Kabinen, große Netze am Bug, stabil vor Anker</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Ablauf */}
      <section id="ablauf">
        <div className="sk-w">
          <h2>So buchen Sie Ihre Crew – in 4 Schritten</h2>
          <ol className="sk-steps">
            {STEPS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sk-sea">
        <div className="sk-w">
          <h2>Häufige Fragen zum Yachturlaub mit Crew</h2>
          <div className="sk-faq">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      {/* Anfrage */}
      <section id="anfrage">
        <div className="sk-w sk-two">
          <div>
            <h2>Crew für Ihren Yachturlaub anfragen</h2>
            <p>Sagen Sie uns, wann und wo es hingehen soll. Wir melden uns mit einem passenden Vorschlag für Yacht und Crew. Sie haben bereits eine Yacht gechartert? Dann buchen wir nur das Personal dazu.</p>
            <p>Lieber direkt sprechen? Kontakt über <Link to="/kontakt">yacht-urlaub.net/kontakt</Link></p>
          </div>
          {sent ? (
            <div className="sk-ok" role="status">Vielen Dank! Ihre Anfrage wurde übermittelt — wir melden uns schnellstmöglich.</div>
          ) : (
            <form className="sk-form" onSubmit={handleSubmit} data-form-name="skipper-anfrage">
              <label>Name *<input id="skp-name" required name="name" autoComplete="name" value={form.name} onChange={e => set('name', e.target.value)} /></label>
              <label>E-Mail *<input id="skp-email" required type="email" name="email" autoComplete="email" value={form.email} onChange={e => set('email', e.target.value)} /></label>
              <label className="full">Telefonnummer<input id="skp-telefon" type="tel" name="telefon" autoComplete="tel" value={form.telefon} onChange={e => set('telefon', e.target.value)} /></label>
              <label className="full">Nachricht *<textarea id="skp-nachricht" required name="nachricht" rows={5} placeholder="Revier, Zeitraum, Personenzahl, gewünschte Crew, Kinder dabei?" value={form.nachricht} onChange={e => set('nachricht', e.target.value)} /></label>
              {failed && <p className="sk-err full" role="alert">Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie an info@yacht-urlaub.net.</p>}
              <div className="full">
                <button type="submit" disabled={sending} className="btn btn-primary" style={{ opacity: sending ? 0.6 : 1 }}>{sending ? 'wird gesendet …' : 'Anfrage senden'}</button>
                <RecaptchaHinweis />
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}
