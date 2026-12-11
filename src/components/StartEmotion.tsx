import { Link } from '../router'
import { useLang } from '../i18n'

// Startseite, emotionaler Teil (Dezember 2026): „Wonach sehnen Sie sich?“ (vier Stimmungen statt
// Zielgruppen) und „Ein Tag an Bord“ (kleine Bildgeschichte). Bilder liegen zugeschnitten unter
// /images/startseite/ (WebP, je < 100 KB) und laden erst beim Scrollen.

type Ziel = { label: string; to: string }
type Stimmung = { key: string; titel: string; zeile: string; text: string; alt: string; ziele: Ziel[] }

const STIMMUNGEN: Record<'de' | 'en', Stimmung[]> = {
  de: [
    {
      key: 'durchatmen', titel: 'Endlich durchatmen', zeile: 'Tun Sie sich etwas Gutes.',
      text: 'Morgens in der stillen Bucht schwimmen, mittags unter Segeln dösen, abends in der Konoba sitzen. Um Route, Hafen und Anker kümmert sich Ihr Skipper.',
      alt: 'Frau an Deck einer Segelyacht blickt über das ruhige Meer auf die Inseln',
      ziele: [{ label: 'Segeln in Dalmatien', to: '/packages/dalmatien' }, { label: 'Ohne Vorkenntnisse', to: '/toerns/einsteiger' }],
    },
    {
      key: 'freunde', titel: 'Die beste Zeit mit Ihren Freunden', zeile: 'Eine Yacht, Ihre Leute, eine Woche.',
      text: 'Gemeinsam vom Bug springen, an Deck kochen, bis spät in die Nacht erzählen. Geschichten, über die Sie in zwanzig Jahren noch lachen.',
      alt: 'Freunde entspannen bei Sonnenuntergang auf dem Vordeck eines Katamarans',
      ziele: [{ label: 'Törns mit Freunden', to: '/toerns/freunde' }, { label: 'Dalmatien ab 4 Personen', to: '/packages/dalmatien' }],
    },
    {
      key: 'natur', titel: 'Natur, die zum Staunen bringt', zeile: 'Wasser, so klar wie Glas.',
      text: 'Ankern über hellem Sand, unbewohnte Inseln in den Kornaten, ein Sternenhimmel ohne Stadtlicht. Orte, die Sie nur vom Wasser aus erreichen.',
      alt: 'Segelyacht und Motorboot ankern in türkisblauem Wasser vor einer grünen Insel',
      ziele: [{ label: 'Segeln in den Kornaten', to: '/packages/kornaten' }, { label: 'Karibik – Grenadinen', to: '/packages/karibik-grenadinen' }],
    },
    {
      key: 'luxus', titel: 'Ein Hauch Luxus', zeile: 'Urlaub, der sich nach mehr anfühlt.',
      text: 'Ein Katamaran mit viel Platz, Bord-Service mit Frühstück an Deck und Buchten, in denen nur Ihre Yacht vor Anker liegt.',
      alt: 'Katamaran vor einem Palmenstrand in der Karibik',
      ziele: [{ label: 'Luxury-Törns', to: '/toerns/luxury' }, { label: 'Karibik – BVI', to: '/packages/karibik-bvi' }],
    },
  ],
  en: [
    {
      key: 'durchatmen', titel: 'Finally breathe again', zeile: 'Do something good for yourself.',
      text: 'Swim in a quiet bay in the morning, doze under sail at noon, dine in a harbour tavern at night. Your skipper takes care of route, harbour and anchor.',
      alt: 'Woman on the deck of a sailing yacht looking across the calm sea towards the islands',
      ziele: [{ label: 'Sailing in Dalmatia', to: '/en/cruises/dalmatia-croatia' }, { label: 'No experience needed', to: '/en/cruises/for-beginners' }],
    },
    {
      key: 'freunde', titel: 'The best time with your friends', zeile: 'One yacht, your people, one week.',
      text: 'Jump off the bow together, cook on deck, talk until late at night. Stories you will still be laughing about twenty years from now.',
      alt: 'Friends relaxing on the foredeck of a catamaran at sunset',
      ziele: [{ label: 'Cruises with friends', to: '/en/cruises/for-friends' }, { label: 'Dalmatia from 4 people', to: '/en/cruises/dalmatia-croatia' }],
    },
    {
      key: 'natur', titel: 'Nature that leaves you speechless', zeile: 'Water as clear as glass.',
      text: 'Anchoring over white sand, uninhabited islands in the Kornati, a night sky without city lights. Places you can only reach by sea.',
      alt: 'Sailing yacht and motorboat anchored in turquoise water off a green island',
      ziele: [{ label: 'Sailing the Kornati', to: '/en/cruises/kornati-croatia' }, { label: 'Caribbean – Grenadines', to: '/en/cruises/caribbean-grenadines' }],
    },
    {
      key: 'luxus', titel: 'A touch of luxury', zeile: 'A holiday that feels like more.',
      text: 'A spacious catamaran, on-board service with breakfast on deck and bays where only your yacht lies at anchor.',
      alt: 'Catamaran off a palm-fringed beach in the Caribbean',
      ziele: [{ label: 'Luxury cruises', to: '/en/cruises/luxury' }, { label: 'Caribbean – BVI', to: '/en/cruises/caribbean-bvi' }],
    },
  ],
}

const TAG: Record<'de' | 'en', { zeit: string; text: string; alt: string; bild: string }[]> = {
  de: [
    { zeit: '8:00', text: 'Kaffee an Deck. Die Bucht gehört noch Ihnen.', alt: 'Segelyachten ankern morgens in einer grünen Bucht der Kornaten', bild: 'tag-1-morgen' },
    { zeit: '10:00', text: 'Der erste Sprung ins Wasser – türkis bis zum Grund.', alt: 'Schnorchlerin über hellem Sandgrund in türkisem Wasser', bild: 'tag-2-baden' },
    { zeit: '13:00', text: 'Unter Segeln zur nächsten Insel. Mithelfen dürfen Sie, müssen Sie nicht.', alt: 'Segelyacht mit vollen Segeln vor der dalmatinischen Küste', bild: 'tag-3-segeln' },
    { zeit: '20:00', text: 'Abendessen in der Konoba am Hafen.', alt: 'Gäste beim Abendessen in einem Restaurant am Hafen', bild: 'tag-4-abend' },
    { zeit: '21:30', text: 'Sonnenuntergang an Deck. Und morgen wieder.', alt: 'Segelyachten im Hafen vor orangem Sonnenuntergang', bild: 'tag-5-sonnenuntergang' },
  ],
  en: [
    { zeit: '8 am', text: 'Coffee on deck. The bay is still all yours.', alt: 'Sailing yachts anchored in a green Kornati bay in the morning', bild: 'tag-1-morgen' },
    { zeit: '10 am', text: 'The first jump into the water – turquoise right down to the seabed.', alt: 'Snorkeller above a light sandy seabed in turquoise water', bild: 'tag-2-baden' },
    { zeit: '1 pm', text: 'Sailing on to the next island. Lend a hand if you like – you never have to.', alt: 'Sailing yacht under full sail off the Dalmatian coast', bild: 'tag-3-segeln' },
    { zeit: '8 pm', text: 'Dinner at a tavern by the harbour.', alt: 'Guests having dinner at a harbourside restaurant', bild: 'tag-4-abend' },
    { zeit: '9:30 pm', text: 'Sunset on deck. And again tomorrow.', alt: 'Sailing yachts in the harbour against an orange sunset', bild: 'tag-5-sonnenuntergang' },
  ],
}

export function Sehnsucht() {
  const lang = useLang()
  const en = lang === 'en'
  return (
    <section id="sehnsucht" className="section se-sektion">
      <div className="container">
        <p className="se-kicker">{en ? 'Your kind of holiday' : 'Ihr Urlaub'}</p>
        <h2 className="section-title">{en ? 'What are you longing for?' : 'Wonach sehnen Sie sich?'}</h2>
        <p className="section-subtitle">{en
          ? 'Rest, friends, nature, a little luxury – or all of it at once. On a yacht with skipper, it all fits into one week.'
          : 'Ruhe, Freunde, Natur, ein wenig Luxus – oder alles zusammen. Auf einer Yacht mit Skipper passt das in eine Woche.'}</p>
        <div className="se-raster">
          {STIMMUNGEN[lang].map((s) => (
            <article key={s.key} className="se-karte">
              <img src={`/images/startseite/sehnsucht-${s.key}.webp`} alt={s.alt} width={720} height={960} loading="lazy" decoding="async" />
              <div className="se-inhalt">
                <p className="se-zeile">{s.zeile}</p>
                <h3>{s.titel}</h3>
                <p className="se-text">{s.text}</p>
                <div className="se-ziele">
                  {s.ziele.map((z) => <Link key={z.to} to={z.to}>{z.label} →</Link>)}
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="se-fuer">
          {en ? 'Specially for: ' : 'Speziell für: '}
          <Link to={en ? '/en/cruises/for-beginners' : '/toerns/einsteiger'}>{en ? 'Beginners' : 'Einsteiger'}</Link> ·{' '}
          <Link to={en ? '/en/cruises/for-families' : '/toerns/familien'}>{en ? 'Families' : 'Familien'}</Link> ·{' '}
          <Link to={en ? '/en/cruises/for-friends' : '/toerns/freunde'}>{en ? 'Friends' : 'Freunde'}</Link> ·{' '}
          <Link to={en ? '/en/cruises/luxury' : '/toerns/luxury'}>Luxury</Link> ·{' '}
          <Link to={en ? '/en/holiday-planner' : '/urlaubsplaner'}>{en ? 'Plan a bespoke trip' : 'Individuell planen'}</Link>
        </p>
      </div>
    </section>
  )
}

export function EinTagAnBord() {
  const lang = useLang()
  const en = lang === 'en'
  return (
    <section className="section tag-sektion">
      <div className="container">
        <p className="se-kicker">{en ? 'What it feels like' : 'Wie es sich anfühlt'}</p>
        <h2 className="section-title">{en ? 'A day on board' : 'Ein Tag an Bord'}</h2>
        <ol className="tag-reihe">
          {TAG[lang].map((t) => (
            <li key={t.bild} className="tag-bild">
              <img src={`/images/startseite/${t.bild}.webp`} alt={t.alt} width={800} height={600} loading="lazy" decoding="async" />
              <p><strong>{t.zeit}</strong> {t.text}</p>
            </li>
          ))}
        </ol>
        <div className="tag-cta">
          <Link to={en ? '/en/cruises/dalmatia-croatia' : '/packages/dalmatien'} className="btn btn-gold">
            {en ? 'Dalmatia: see dates & prices' : 'Dalmatien: Termine & Preise ansehen'}
          </Link>
        </div>
      </div>
    </section>
  )
}
