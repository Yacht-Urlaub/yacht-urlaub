import { useState } from 'react'
import { m } from 'framer-motion'
import SEO from '../components/SEO'
import { faqsEn } from '../data/faqEn'
import { faqsDe as faqs } from '../data/faqDe'
import { useLang } from '../i18n'

// FAQ 1:1 von yacht-urlaub.net/faq übernommen

const isBordkassa = (f: { q: string }) => /^(Was ist|What exactly is).*Bordkassa/.test(f.q)

export default function FaqPage() {
  const lang = useLang()
  const list = lang === 'en' ? faqsEn : faqs
  // /faq#bordkassa (verlinkt von den Toernseiten unter /kabinen): diese Frage ist dann gleich aufgeklappt
  const [open, setOpen] = useState<number | null>(() =>
    typeof window !== 'undefined' && window.location.hash === '#bordkassa' ? list.findIndex(isBordkassa) : 0)

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <main style={{ paddingTop: '72px' }}>
      <SEO
        title={lang === 'en' ? "FAQ – frequently asked questions | Yacht-Holiday" : "FAQ – Häufige Fragen zum Yacht-Urlaub"}
        description={lang === 'en'
          ? 'All the answers about your sailing holiday: booking, getting there, life on board, the onboard kitty, deposit, catering, costs and more.'
          : 'Alle Antworten rund um deinen Segelurlaub: Buchung, Anreise, Leben an Bord, Bordkassa, Kaution, Verpflegung, Kosten und mehr.'}
        schema={schema}
      />

      {/* Hero */}
      <div style={{ background: 'var(--navy)', padding: '4rem 0 3.5rem' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--blue-light)', fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600 }}>
            {lang === 'en' ? 'Good to know' : 'Gut zu wissen'}
          </p>
          <h1 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', fontSize: 'clamp(2rem, 5vw, 3rem)', color: '#fff', marginBottom: '0.75rem' }}>FAQ</h1>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.95rem', maxWidth: '480px', margin: '0 auto' }}>
            {lang === 'en' ? 'Frequently asked questions about your yacht holiday — and our answers.' : 'Häufig gestellte Fragen rund um deinen Yacht-Urlaub — und unsere Antworten.'}
          </p>
        </div>
      </div>

      {/* Accordion */}
      <section style={{ background: 'var(--gray-light)', padding: '4rem 0' }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {list.map((f, i) => (
              <div key={f.q} id={isBordkassa(f) ? 'bordkassa' : undefined} style={{ scrollMarginTop: '96px', background: '#fff', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '1.15rem 1.5rem',
                    background: 'none', border: 'none', cursor: 'pointer',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem',
                    fontFamily: 'DM Sans, DM Sans Fallback, sans-serif',
                  }}
                >
                  <span style={{ color: 'var(--navy)', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.45 }}>{f.q}</span>
                  <span style={{ color: 'var(--blue)', fontSize: '1.2rem', flexShrink: 0, transform: open === i ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s' }}>+</span>
                </button>
                <m.div
                  initial={false}
                  animate={{ height: open === i ? 'auto' : 0, opacity: open === i ? 1 : 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: 'hidden' }}
                >
                  <p style={{ padding: '0 1.5rem 1.35rem', color: '#444', fontSize: '0.9rem', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                    {f.a}
                  </p>
                </m.div>
              </div>
            ))}
          </div>

          {/* Noch Fragen? */}
          <div style={{ marginTop: '3rem', background: 'var(--navy)', borderRadius: '6px', padding: '2.5rem', textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'DM Sans, DM Sans Fallback, sans-serif', color: '#fff', fontSize: '1.3rem', marginBottom: '0.5rem' }}>
              {lang === 'en' ? 'Still have questions? We are happy to hear from you!' : 'Bei noch offenen Fragen freuen wir uns über deine Nachricht!'}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {lang === 'en' ? 'Call us or write to us — we reply personally.' : 'Ruf uns an oder schreib uns — wir antworten persönlich.'}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="tel:+43199715820" className="btn btn-outline">+43 1 997 15 82</a>
              <a href="#kontakt" className="btn btn-primary">{lang === 'en' ? 'Send a message →' : 'Nachricht senden →'}</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}