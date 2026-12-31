import PinselTitel from './PinselTitel'
import { Link } from '../router'
import { useLang } from '../i18n'

// Startseite, „Ein Tag an Bord“ (kleine Bildgeschichte, Dezember 2026). Bilder liegen zugeschnitten unter
// /images/startseite/ (WebP, je < 100 KB) und laden erst beim Scrollen.

const TAG: Record<'de' | 'en', { zeit: string; text: string; alt: string; bild: string }[]> = {
  de: [
    { zeit: '8:00', text: 'Aufwachen in der stillen Bucht, Frühstück an Deck.', alt: 'Segelyachten ankern morgens in einer grünen Bucht der Kornaten', bild: 'tag-1-morgen' },
    { zeit: '10:00', text: 'Baden und Schnorcheln direkt von der Yacht.', alt: 'Schnorchlerin über hellem Sandgrund in türkisem Wasser', bild: 'tag-2-baden' },
    { zeit: '13:00', text: 'Unter Segeln zur nächsten Insel, mithelfen ist freiwillig.', alt: 'Segelyacht mit vollen Segeln vor der dalmatinischen Küste', bild: 'tag-3-segeln' },
    { zeit: '18:30', text: 'Festmachen im Hafen und Landgang durch die Altstadt.', alt: 'Segelyachten im Hafen vor orangem Sonnenuntergang', bild: 'tag-5-sonnenuntergang' },
    { zeit: '20:30', text: 'Abendessen in einer Taverne, dann ausklingen lassen an Deck.', alt: 'Freunde sitzen bei Sonnenuntergang mit einem Glas Wein an Deck', bild: 'tag-4-freunde' },
  ],
  en: [
    { zeit: '8 am', text: 'Waking up in a quiet bay, breakfast on deck.', alt: 'Sailing yachts anchored in a green Kornati bay in the morning', bild: 'tag-1-morgen' },
    { zeit: '10 am', text: 'Swimming and snorkelling straight from the yacht.', alt: 'Snorkeller above a light sandy seabed in turquoise water', bild: 'tag-2-baden' },
    { zeit: '1 pm', text: 'Sailing on to the next island; helping out is optional.', alt: 'Sailing yacht under full sail off the Dalmatian coast', bild: 'tag-3-segeln' },
    { zeit: '6:30 pm', text: 'Mooring in the harbour and a stroll through the old town.', alt: 'Sailing yachts in the harbour against an orange sunset', bild: 'tag-5-sonnenuntergang' },
    { zeit: '8:30 pm', text: 'Dinner at a tavern, then winding down on deck.', alt: 'Friends sitting on deck with a glass of wine at sunset', bild: 'tag-4-freunde' },
  ],
}

export function EinTagAnBord() {
  const lang = useLang()
  const en = lang === 'en'
  const tage = TAG[lang]
  return (
    <section className="section tag-sektion">
      <div className="container">
        <p className="se-kicker">{en ? 'What it feels like' : 'Wie es sich anfühlt'}</p>
        <h2 className="section-title"><PinselTitel text={en ? 'A day on board' : 'Ein Tag an Bord'} /></h2>
        <ol className="tag-reihe">
          {tage.map((t) => (
            <li key={t.bild} className="tag-bild">
              <img src={`/images/startseite/${t.bild}.webp`} alt={t.alt} width={800} height={600} loading="lazy" decoding="async" />
              <p><strong>{t.zeit}</strong><span>{t.text}</span></p>
            </li>
          ))}
        </ol>
        <div className="tag-cta">
          <Link to={en ? '/en/cruises' : '/toerns'} className="btn btn-gold">
            {en ? 'All trips: dates & prices' : 'Alle Törns: Termine & Preise'}
          </Link>
        </div>
      </div>
    </section>
  )
}
