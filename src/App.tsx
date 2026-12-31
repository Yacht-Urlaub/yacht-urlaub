import { BrowserRouter, Routes, Route, useLocation, useParams } from 'react-router-dom'
import { LanguageContext, langFromPath, canonicalPath, isEnHost, toInternal, toHref, enPkgSlugs } from './i18n'
import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Kontakt from './components/Kontakt'
import WhatsApp from './components/WhatsApp'
import SeitenWahl from './components/SeitenWahl'
import { seiteInAdresse } from './lib/seite'
import CookieBanner from './components/CookieBanner'
import { initAnalytics, trackContactClick } from './analytics'
import { initEngagement } from './engagement'
import BlackFridayPopup from './components/BlackFridayPopup'
import SideContact from './components/SideContact'
import PageLoader from './components/PageLoader'

// Jede Unterseite ein eigenes, erst bei Bedarf geladenes JS-Chunk statt
// eines einzigen ~1,4-MB-Bundles fuer die gesamte Seite (siehe
// scripts/prerender.cjs — das wartet beim Snapshot explizit auf diese
// Chunks, daher bleibt das statische HTML fuer Crawler unveraendert
// vollstaendig).
const HomePage = lazy(() => import('./pages/HomePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const DestinationenPage = lazy(() => import('./pages/DestinationenPage'))
const DestinationPage = lazy(() => import('./pages/DestinationPage'))
const YachtenPage = lazy(() => import('./pages/YachtenPage'))
const CharterPage = lazy(() => import('./pages/CharterPage'))
const ToernberichtePage = lazy(() => import('./pages/ToernberichtePage'))
const FaqPage = lazy(() => import('./pages/FaqPage'))
const ImpressumPage = lazy(() => import('./pages/ImpressumPage'))
const DatenschutzPage = lazy(() => import('./pages/DatenschutzPage'))
const AgbPage = lazy(() => import('./pages/AgbPage'))
const ToernsPage = lazy(() => import('./pages/ToernsPage'))
const ToernDetailPage = lazy(() => import('./pages/ToernDetailPage'))
const NewsCharterModelle2027Page = lazy(() => import('./pages/NewsCharterModelle2027Page'))
const NewsSailIntoTheSeasons2026Page = lazy(() => import('./pages/NewsSailIntoTheSeasons2026Page'))
const BuchenPage = lazy(() => import('./pages/BuchenPage'))
const PackageDetailPage = lazy(() => import('./pages/PackageDetailPage'))
const YachtModelleOverviewPage = lazy(() => import('./pages/yachtmodelle/Overview'))
const YachtModellDetailPage = lazy(() => import('./pages/yachtmodelle/Detail'))
const KabinenPage = lazy(() => import('./pages/KabinenPage'))
const KabinenDubrovnikPage = lazy(() => import('./pages/KabinenDubrovnikPage'))
const KabinenBviPage = lazy(() => import('./pages/KabinenBviPage'))
const KabinenPhuketPage = lazy(() => import('./pages/KabinenPhuketPage'))
const UrlaubsplanerPage = lazy(() => import('./pages/UrlaubsplanerPage'))
const CrewPage = lazy(() => import('./pages/CrewPage'))
const ReisebueroPage = lazy(() => import('./pages/ReisebueroPage'))
const SkipperServicePage = lazy(() => import('./pages/SkipperServicePage'))
const SailAwayPage = lazy(() => import('./pages/SailAwayPage'))
const JciSailingPage = lazy(() => import('./pages/JciSailingPage'))
const ToernberichtDetailPage = lazy(() => import('./pages/ToernberichtDetailPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const YogaPage = lazy(() => import('./pages/YogaPage'))
const PortoHeliPage = lazy(() => import('./pages/PortoHeliPage'))
const SegelurlaubPage = lazy(() => import('./pages/SegelurlaubPage'))
const TuerkeiPage = lazy(() => import('./pages/TuerkeiPage'))
const KroatienPage = lazy(() => import('./pages/KroatienPage'))
const KanarenPage = lazy(() => import('./pages/KanarenPage'))
const GriechenlandPage = lazy(() => import('./pages/GriechenlandPage'))
const BviPage = lazy(() => import('./pages/BviPage'))

function LangProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  return <LanguageContext.Provider value={langFromPath(pathname)}>{children}</LanguageContext.Provider>
}

// Messung (GA4, nur nach Einwilligung): fruehere Zustimmung wiederherstellen
// und Klicks auf Telefon/WhatsApp/E-Mail erfassen. Seitenaufrufe kommen aus
// SEO.tsx. Ohne Einwilligung tut trackEvent nichts, siehe analytics.ts.
// Englisch: /cruises/<slug> ist entweder ein Package (dalmatia-croatia, greece, ...)
// oder eine Kategorie (for-beginners, luxury, ...). Die Adressen der Packages
// hiessen frueher /cruises/book-now/<slug> (301 in netlify.toml).
function CruiseOrPackage() {
  const { id } = useParams<{ id: string }>()
  return id && id in enPkgSlugs ? <PackageDetailPage /> : <ToernDetailPage />
}

// Solange der Kopfbereich zu sehen ist, bleibt das Trusted-Shops-Siegel ausgeblendet (Regel body.ganz-oben in index.css)
function KopfSichtbar() {
  useEffect(() => {
    const pruefen = () => document.body.classList.toggle('ganz-oben', window.scrollY < window.innerHeight * 0.6)
    pruefen()
    window.addEventListener('scroll', pruefen, { passive: true })
    return () => window.removeEventListener('scroll', pruefen)
  }, [])
  return null
}

function Analytics() {
  useEffect(() => {
    initAnalytics()
    document.addEventListener('click', trackContactClick)
    const stopEngagement = initEngagement()
    return () => {
      document.removeEventListener('click', trackContactClick)
      stopEngagement()
    }
  }, [])
  return null
}

// Fassung B in der Adresse halten (src/lib/seite.ts)
function SeiteMerken() {
  const { pathname, search } = useLocation()
  useLayoutEffect(seiteInAdresse, [pathname, search])
  return null
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  // Sprachwechsel = gleiche Seite ⇒ Scrollposition behalten
  const key = canonicalPath(toInternal(pathname))
  useLayoutEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      // Die Zielseite ist seit dem Code-Splitting (React.lazy() pro Route,
      // siehe Kommentar in AnimatedRoutes) beim ersten Durchlauf oft noch
      // nicht gemountet — das Ankerelement existiert dann noch nicht im
      // DOM. Deshalb mehrfach per rAF nachschauen, statt nur einmal, sonst
      // landet man (wie zuvor beobachtet bei z. B. #dubrovnik/#bvi auf
      // /kabinen) am Seitenanfang statt beim Anker.
      let cancelled = false
      let raf = 0
      const tryScroll = (attemptsLeft: number) => {
        if (cancelled) return
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
          return
        }
        if (attemptsLeft > 0) {
          raf = requestAnimationFrame(() => tryScroll(attemptsLeft - 1))
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
        }
      }
      tryScroll(180) // ~3s bei 60fps — reicht für jeden Lazy-Chunk-Ladevorgang
      return () => { cancelled = true; if (raf) cancelAnimationFrame(raf) }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [key, hash])
  return null
}

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as [number, number, number, number] } },
}

// Seiten, die nicht zum normalen Auftritt gehoeren (eigener Kopf/Fuss, kein Navbar/Footer/Schnellkontakt/WhatsApp/Popup).
// Der Cookie-Hinweis bleibt: Messung laeuft weiter nur nach Einwilligung.
const STANDALONE_PAGES = ['/en/jci-sailing', '/jci-sailing']
const isPreviewHost = () => typeof window !== 'undefined' && window.location.hostname.endsWith('.netlify.app')
const isStandalonePage = (internal: string) => STANDALONE_PAGES.includes(internal)

function AnimatedRoutes() {
  const location = useLocation()
  const internal = toInternal(location.pathname)
  const enHost = isEnHost()
  // Globale "Anfrage starten"-Sektion auf Seiten ausblenden, die selbst ein Formular sind
  const hideKontakt = ['/urlaubsplaner', '/en/holiday-planner', '/kontakt', '/en/contact'].includes(internal)
  const isYogaPage = internal === '/yoga' || internal === '/en/yoga'
  // Eigenstaendige Landingpage mit eigenem Kopf und Fuss: kein Standard-Footer, keine Anfrage-Sektion
  const standalone = isStandalonePage(internal)
  return (
    // Suspense bewusst AUSSERHALB von AnimatePresence/m.div: haengt es
    // innen (pro Seite neu gemountet), spielt beim Seitenwechsel zuerst die
    // Exit-Animation der ALTEN Seite ab, bevor der Fallback ueberhaupt
    // erscheint — man sieht kurz noch die alte Seite, dann erst das
    // Ladesymbol. Aussen ersetzt ein Chunk-Wechsel sofort den gesamten
    // Baum durch den Fallback, ohne Zwischenzustand.
    <Suspense fallback={<PageLoader />}>
    <AnimatePresence mode="wait">
      <m.div key={canonicalPath(internal)} variants={pageVariants} initial="initial" animate="animate" exit="exit">
        <Routes location={location}>
          {/* Deutsche Routen gibt es nur auf der deutschen Domain */}
          {!enHost && <>
          <Route path="/" element={<HomePage />} />
          <Route path="/destinationen" element={<DestinationenPage />} />
          <Route path="/destinationen/tuerkei" element={<TuerkeiPage />} />
          <Route path="/destinationen/kroatien" element={<KroatienPage />} />
          <Route path="/destinationen/kanaren" element={<KanarenPage />} />
          <Route path="/destinationen/griechenland" element={<GriechenlandPage />} />
          <Route path="/destinationen/karibik-bvi" element={<BviPage />} />
          <Route path="/destinationen/:id" element={<DestinationPage />} />
          <Route path="/yachten" element={<YachtenPage />} />
          {/* Yachtmodelle: deutsche Fassung; die englische steht unten (/en/yacht-models) */}
          <Route path="/yachtmodelle" element={<YachtModelleOverviewPage />} />
          <Route path="/yachtmodelle/:id" element={<YachtModellDetailPage />} />
          <Route path="/charter" element={<CharterPage />} />
          <Route path="/toerns" element={<ToernsPage />} />
          <Route path="/segelurlaub" element={<SegelurlaubPage />} />
          <Route path="/toerns/porto-heli" element={<PortoHeliPage />} />
          <Route path="/toerns/:id" element={<ToernDetailPage />} />
          <Route path="/news/charter-modelle-2027" element={<NewsCharterModelle2027Page />} />
          <Route path="/news/sail-into-the-seasons-2026" element={<NewsSailIntoTheSeasons2026Page />} />
          <Route path="/buchen" element={<BuchenPage />} />
          <Route path="/packages/:id" element={<PackageDetailPage />} />
          <Route path="/toernberichte" element={<ToernberichtePage />} />
          <Route path="/toernberichte/:slug" element={<ToernberichtDetailPage />} />
          <Route path="/kabinen" element={<KabinenPage />} />
          <Route path="/kabinen/dubrovnik" element={<KabinenDubrovnikPage />} />
          <Route path="/kabinen/karibik-bvi" element={<KabinenBviPage />} />
          <Route path="/kabinen/phuket" element={<KabinenPhuketPage />} />
          <Route path="/urlaubsplaner" element={<UrlaubsplanerPage />} />
          <Route path="/crew" element={<CrewPage />} />
          <Route path="/reisebuero" element={<ReisebueroPage />} />
          <Route path="/charter/skipper-und-bord-service" element={<SkipperServicePage />} />
          <Route path="/sailaway" element={<SailAwayPage />} />
          <Route path="/yoga" element={<YogaPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="/datenschutz" element={<DatenschutzPage />} />
          <Route path="/agb" element={<AgbPage />} />
          <Route path="/kontakt" element={<ContactPage />} />
          </>}
          {/* ── Englische Routen ──
              Auf yacht-holiday.net ohne /en-Praefix registriert, damit die
              gewachsenen Adressen (/cruises, /destinations/croatia, /yachts …)
              unveraendert bleiben. toHref() nimmt das Praefix dort weg. */}
          <Route path={toHref('/en')} element={<HomePage />} />
          <Route path={toHref("/en/destinations")} element={<DestinationenPage />} />
          <Route path={toHref("/en/destinations/turkey")} element={<TuerkeiPage />} />
          <Route path={toHref("/en/destinations/croatia")} element={<KroatienPage />} />
          <Route path={toHref("/en/destinations/canaries")} element={<KanarenPage />} />
          <Route path={toHref("/en/destinations/greece")} element={<GriechenlandPage />} />
          <Route path={toHref("/en/destinations/caribbean-british-virgin-islands")} element={<BviPage />} />
          <Route path={toHref("/en/destinations/:id")} element={<DestinationPage />} />
          <Route path={toHref("/en/yachts")} element={<YachtenPage />} />
          <Route path={toHref("/en/yacht-models")} element={<YachtModelleOverviewPage />} />
          <Route path={toHref("/en/yacht-models/:id")} element={<YachtModellDetailPage />} />
          <Route path={toHref("/en/faq")} element={<FaqPage />} />
          <Route path={toHref("/en/book-now")} element={<BuchenPage />} />
          <Route path={toHref("/en/cruises")} element={<ToernsPage />} />
          <Route path={toHref("/en/sailing-holiday")} element={<SegelurlaubPage />} />
          <Route path={toHref("/en/cruises/porto-heli")} element={<PortoHeliPage />} />
          <Route path={toHref("/en/cruises/:id")} element={<CruiseOrPackage />} />
          <Route path={toHref("/en/cabin-offers")} element={<KabinenPage />} />
          <Route path={toHref("/en/cabin-offers/dubrovnik")} element={<KabinenDubrovnikPage />} />
          <Route path={toHref("/en/cabin-offers/british-virgin-islands")} element={<KabinenBviPage />} />
          <Route path={toHref("/en/cabin-offers/phuket")} element={<KabinenPhuketPage />} />
          <Route path={toHref("/en/holiday-planner")} element={<UrlaubsplanerPage />} />
          <Route path={toHref("/en/charter/yacht-charter")} element={<CharterPage />} />
          <Route path={toHref("/en/charter/crew-charter")} element={<SkipperServicePage />} />
          <Route path={toHref("/en/contact/crew")} element={<CrewPage />} />
          <Route path={toHref("/en/contact/travel-agencies")} element={<ReisebueroPage />} />
          <Route path={toHref("/en/imprint")} element={<ImpressumPage />} />
          <Route path={toHref("/en/data-privacy")} element={<DatenschutzPage />} />
          <Route path={toHref("/en/terms")} element={<AgbPage />} />
          <Route path={toHref("/en/contact")} element={<ContactPage />} />
          <Route path={toHref("/en/yoga")} element={<YogaPage />} />
          {/* Eigenstaendige Landingpage (nur EN, kein DE-Pendant, eigener Kopf/Fuss): siehe JciSailingPage.tsx */}
          <Route path={toHref("/en/jci-sailing")} element={<JciSailingPage />} />
          {/* Nur Netlify-Deploy-Previews (*.netlify.app, kein EN-Host): dort wuerde /jci-sailing/ sonst als "nicht gefunden" erscheinen,
              weil der Snapshot unter dem EN-Pfad liegt. Auf yacht-urlaub.net leitet eine erzwungene 301 auf die EN-Domain um. */}
          {!enHost && isPreviewHost() && <Route path="/jci-sailing" element={<JciSailingPage />} />}
          <Route path={toHref("/en/trip-reports")} element={<ToernberichtePage />} />
          <Route path={toHref("/en/trip-reports/:slug")} element={<ToernberichtDetailPage />} />
          <Route path={toHref("/en/news/charter-models-2027")} element={<NewsCharterModelle2027Page />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        {!hideKontakt && !standalone && <Kontakt showYoga={isYogaPage} />}
        {!standalone && <Footer />}
      </m.div>
    </AnimatePresence>
    </Suspense>
  )
}

// Globale Elemente (Navbar, Schnellkontakt, WhatsApp, Popup) ausser auf eigenstaendigen Landingpages
function Chrome({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  const standalone = isStandalonePage(toInternal(pathname))
  return (
    <>
      <SeiteMerken />
      <ScrollToTop />
      <Analytics />
      <KopfSichtbar />
      {!standalone && <Navbar />}
      {children}
      {!standalone && <SideContact />}
      {!standalone && <WhatsApp />}
      <CookieBanner />
      <SeitenWahl />
      {!standalone && <BlackFridayPopup />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>
      <Chrome>
        <AnimatedRoutes />
      </Chrome>
      </LangProvider>
    </BrowserRouter>
  )
}
