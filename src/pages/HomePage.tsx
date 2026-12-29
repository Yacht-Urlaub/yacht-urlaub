import SEO from '../components/SEO'
import { useLang, isEnHost, BASE_DE, BASE_EN, MAIL } from '../i18n'
import Hero from '../components/Hero'
import StartEuch, { StartAblauf } from '../components/StartEuch'
import { EinTagAnBord } from '../components/StartEmotion'
import Packages from '../components/Packages'
import ToernFinder from '../components/ToernFinder'
import News from '../components/News'
import Bewertungen from '../components/Bewertungen'
import SektionTeaser from '../components/SektionTeaser'
import Partner from '../components/Partner'

export default function HomePage() {
  const lang = useLang()
  const base = isEnHost() ? BASE_EN : BASE_DE
  const homeSchema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: lang === 'en' ? 'Yacht-Holiday' : 'Yacht-Urlaub',
    description: lang === 'en' ? 'Quality sailing and yacht trips since over 10 years' : 'Segel- und Yachtreisen mit Qualität seit über 10 Jahren',
    url: base,
    telephone: '+43-1-997-15-82',
    email: MAIL[lang],
    founder: { '@type': 'Person', name: 'Manuel Göschl' },
    areaServed: lang === 'en'
      ? ['Croatia', 'Greece', 'Balearic Islands', 'Caribbean', 'Seychelles', 'Thailand']
      : ['Kroatien', 'Griechenland', 'Balearen', 'Karibik', 'Seychellen', 'Thailand'],
    sameAs: [
      'https://www.facebook.com/yachturlaub/',
      'https://www.instagram.com/yacht.holiday/',
      'https://www.linkedin.com/company/yacht-urlaub',
    ],
  }
  return (
    <main className="seite-klar">
      <SEO
        title={lang === 'en' ? "Sailing Holidays & Yacht Trips with Skipper | Yacht-Holiday" : "Segelurlaub & Yachtreisen mit Skipper | Yacht-Urlaub"}
        description={lang === 'en'
          ? 'Sailing holidays with skipper that stay with you: quiet bays, time with friends, a touch of luxury. 10+ years, from Croatia to the Caribbean – no experience needed.'
          : 'Segelurlaub mit Skipper, der bleibt: stille Buchten, Zeit mit Freunden, ein Hauch Luxus. Seit über 10 Jahren, von Kroatien bis Karibik – auch ohne Vorkenntnisse.'}
        schema={homeSchema}
      />
      <Hero />
      {/* Briefing PR 108 Nr. 6: Package-Karten mit Preis innerhalb von zwei Bildschirmhöhen */}
      <Packages />
      <StartEuch />
      <EinTagAnBord />
      <StartAblauf />
      <Bewertungen />
      <ToernFinder />
      <News />
      <SektionTeaser />
      <Partner />
    </main>
  )
}
