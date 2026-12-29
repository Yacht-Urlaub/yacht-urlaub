import PinselTitel from './PinselTitel'
import { Link } from '../router'
import { useLang } from '../i18n'
import Lotse from './Lotse'
import { istB } from '../lib/seite'

// Seite B: Szenen aus der Serie über den vier Gedanken (Reihenfolge wie karten)
const SZENEN = ['organisieren-polo', 'steuer-polo', 'familie', 'steg2']

// Startseite (29.12.2026): „Klingt das nach euch?“ – die Zielgruppe erkennt sich in echten Gästen wieder.
// Grundlage sind die Google-Rezensionen (src/data/bewertungen.ts): fast alle waren zum ersten Mal an Bord,
// einer hat für die Gruppe organisiert. Zitate sind wörtliche Auszüge, Kürzungen mit […] markiert.
// Zahlen zu Manuel stammen von der Crew-Seite (30.000 Seemeilen, fast 200 begleitete Törns).

type Karte = { gedanke: string; zitat: string; name: string; antwort: string; link: string; to: string }

const T: Record<'de' | 'en', {
  hallo: string; titel: [string, string]; sub: string; google: string; karten: Karte[]
  mTitel: string; mText: string; mZahlen: [string, string][]; mZitat: string; mCta: string; mWa: string; mPfad: string; mAlt: string
  fuer: string; fuerLinks: [string, string][]
}> = {
  de: {
    hallo: 'Kennt ihr das? Hier bin ich gezeichnet, in echt seht ihr mich gleich weiter unten.',
    titel: ['Klingt das nach', 'euch?'],
    sub: 'Die meisten unserer Gäste standen genau da, wo ihr gerade steht. Das haben sie danach geschrieben.',
    google: 'Google-Rezension',
    karten: [
      { gedanke: 'Einer muss es ja organisieren.',
        zitat: 'Wir wollten schon lange mal einen Segelurlaub machen, bisher scheiterte es aber immer an der Organisation. […] Eine kurze E-Mail genügte und prompt wurden mir mehrere Törnvorschläge angeboten.',
        name: 'Gloria', antwort: 'Du sagst uns, wer mitkommt und wann. Yacht, Route und Skipper schlagen wir vor.', link: 'Törn planen lassen', to: '/urlaubsplaner' },
      { gedanke: 'Von uns kann keiner segeln.',
        zitat: 'Wir waren alle Neulinge auf dem Gebiet und zum ersten Mal auf einem Segelboot unterwegs, aber selbst das war kein Problem und wir hatten eine supercoole Kroatien-Segel-Woche.',
        name: 'Stefanie', antwort: 'Der Skipper segelt. Mithelfen dürft ihr, müsst ihr aber nicht.', link: 'Törns für Einsteiger', to: '/toerns/einsteiger' },
      { gedanke: 'Macht das der ganzen Familie Spaß?',
        zitat: 'Für uns als Familientörn war es die erste Reise dieser Art, und wir können es nur wärmstens weiterempfehlen.',
        name: 'Reinhard', antwort: 'Baden vor dem Frühstück, mittags unter Segeln, abends ein Eis im Hafen.', link: 'Törns für Familien', to: '/toerns/familien' },
      { gedanke: 'Bloß kein Massentourismus.',
        zitat: 'Der Segeltörn in den Kornaten war ein wunderschöner Urlaub, weit ab vom Massentourismus! […] Hab mich gut betreut und jederzeit sicher gefühlt!',
        name: 'Alexandra', antwort: 'Ab 4 Personen gehört die Yacht nur euch. Und die Bucht am Abend manchmal auch.', link: 'Törns für Freunde', to: '/toerns/freunde' },
    ],
    mTitel: 'Und das ist Manuel.',
    mText: 'Gründer von Yacht-Urlaub und selbst Skipper. Er sucht Yacht, Route und Crew für euch aus und weiß aus eigener Erfahrung, welche Bucht bei welchem Wind die richtige ist.',
    mZahlen: [['30.000+', 'Seemeilen'], ['fast 200', 'Törns selbst begleitet'], ['seit 2013', 'Yacht-Urlaub']],
    mZitat: '„Einen besseren Skipper als Manuel G. kann man gar nicht bekommen.“ – Markus, Google-Rezension',
    mCta: 'Kostenlos beraten lassen', mWa: 'Per WhatsApp fragen', mPfad: '/kontakt', mAlt: 'Manuel Göschl, Gründer und Skipper von Yacht-Urlaub',
    fuer: 'Speziell für: ',
    fuerLinks: [['Einsteiger', '/toerns/einsteiger'], ['Familien', '/toerns/familien'], ['Freunde', '/toerns/freunde'], ['Luxury', '/toerns/luxury'], ['Individuell planen', '/urlaubsplaner']],
  },
  en: {
    hallo: 'Sound familiar? I’m drawn up here, and in real life a little further down.',
    titel: ['Does this sound like', 'you?'],
    sub: 'Most of our guests were exactly where you are now. This is what they wrote afterwards.',
    google: 'Google review, translated',
    karten: [
      { gedanke: 'Someone has to organise it.',
        zitat: 'We had wanted to go on a sailing holiday for a long time, but it always fell through because of the organisation. […] A short e-mail was enough and I promptly received several cruise suggestions.',
        name: 'Gloria', antwort: 'Tell us who’s coming and when. We’ll suggest the yacht, the route and the skipper.', link: 'Have your trip planned', to: '/en/holiday-planner' },
      { gedanke: 'None of us can sail.',
        zitat: 'We were all newcomers and on a sailing boat for the first time, but even that was no problem and we had a super cool Croatia sailing week.',
        name: 'Stefanie', antwort: 'The skipper sails. You can lend a hand, but you never have to.', link: 'Cruises for beginners', to: '/en/cruises/for-beginners' },
      { gedanke: 'Will the whole family enjoy it?',
        zitat: 'It was our first trip of this kind as a family, and we can only recommend it warmly.',
        name: 'Reinhard', antwort: 'A swim before breakfast, sailing at midday, ice cream in the harbour at night.', link: 'Cruises for families', to: '/en/cruises/for-families' },
      { gedanke: 'Anything but mass tourism.',
        zitat: 'The sailing trip in the Kornati islands was a beautiful holiday, far away from mass tourism! […] I felt well looked after and safe at all times!',
        name: 'Alexandra', antwort: 'From 4 people the yacht is yours alone. And in the evening, sometimes the bay is too.', link: 'Cruises for friends', to: '/en/cruises/for-friends' },
    ],
    mTitel: 'And this is Manuel.',
    mText: 'Founder of Yacht-Holiday and a skipper himself. He picks the yacht, route and crew for you, and knows from experience which bay is right in which wind.',
    mZahlen: [['30,000+', 'nautical miles'], ['nearly 200', 'trips led in person'], ['since 2013', 'Yacht-Holiday']],
    mZitat: '“You simply can’t get a better skipper than Manuel G.” – Markus, Google review, translated',
    mCta: 'Free personal advice', mWa: 'Ask on WhatsApp', mPfad: '/en/contact', mAlt: 'Manuel Göschl, founder and skipper of Yacht-Holiday',
    fuer: 'Specially for: ',
    fuerLinks: [['Beginners', '/en/cruises/for-beginners'], ['Families', '/en/cruises/for-families'], ['Friends', '/en/cruises/for-friends'], ['Luxury', '/en/cruises/luxury'], ['Plan a bespoke trip', '/en/holiday-planner']],
  },
}

export default function StartEuch() {
  const t = T[useLang()]
  return (
    <section id="euch" className="eu-sektion" aria-labelledby="eu-titel">
      <div className="container">
        <div className="eu-kopf">
          <div>
            <h2 id="eu-titel" className="eu-titel"><PinselTitel text={`${t.titel[0]} ${t.titel[1]}`} /></h2>
            <p className="eu-sub">{t.sub}</p>
          </div>
          <Lotse pose="winken" text={t.hallo} seite="rechts" />
        </div>
        <div className="eu-raster">
          {t.karten.map((k, i) => (
            <article key={k.name} className="eu-karte">
              {istB && <img className="eu-szene" src={`/images/tales/${SZENEN[i]}.webp`} alt="" width={800} height={600} loading="lazy" decoding="async" />}
              <h3>{k.gedanke}</h3>
              <figure>
                <blockquote>{k.zitat}</blockquote>
                <figcaption><span aria-hidden="true">★★★★★</span> {k.name} · {t.google}</figcaption>
              </figure>
              <p className="eu-antwort">{k.antwort}</p>
              <Link to={k.to}>{k.link} →</Link>
            </article>
          ))}
        </div>

        <div className="eu-manuel">
          <img src="/images/startseite/manuel-goeschl.webp" alt={t.mAlt} width={640} height={760} loading="lazy" decoding="async" />
          <div>
            <h3>{t.mTitel}</h3>
            <p>{t.mText}</p>
            <dl>{t.mZahlen.map(([z, w]) => <div key={w}><dt>{w}</dt><dd>{z}</dd></div>)}</dl>
            <p className="eu-mzitat">{t.mZitat}</p>
            <div className="eu-ctas">
              <Link to={t.mPfad} className="btn btn-gold">{t.mCta}</Link>
              <a href="https://wa.me/436602652481" target="_blank" rel="noopener noreferrer" className="btn btn-outline">{t.mWa}</a>
            </div>
          </div>
        </div>

        <p className="eu-fuer">{t.fuer}
          {t.fuerLinks.map(([l, to], i) => <span key={to}>{i > 0 && ' · '}<Link to={to}>{l}</Link></span>)}
        </p>
      </div>
    </section>
  )
}

// Ablauf in drei Schritten für alle, die noch nie gebucht haben (Angaben wie auf den Package-Seiten)
const ABLAUF: Record<'de' | 'en', { titel: string; lotse: string; schritte: [string, string][] }> = {
  de: {
    titel: 'So kommt ihr aufs Boot.', lotse: 'Ihr packt die Badesachen ein. Um Yacht und Route kümmern wir uns.',
    schritte: [
      ['Leute fragen, Termin finden', 'Such dir einen Törn aus oder sag uns, wer mitkommt und wann. Beratung und Angebot kosten nichts.'],
      ['Anzahlen, Yacht ist fix', 'Mit der ersten Zahlung (üblicherweise 25 %) ist eure Yacht gebucht.'],
      ['Tasche packen, Leinen los', '2–3 Monate vorher bekommst du Packliste und alle Infos. Am Starttag übernehmt ihr mit eurem Skipper die Yacht.'],
    ],
  },
  en: {
    titel: 'How you get on board.', lotse: 'You pack your swimwear. We take care of the yacht and the route.',
    schritte: [
      ['Ask your people, find a date', 'Pick a trip or tell us who’s coming and when. Advice and quote are free.'],
      ['Pay the deposit, yacht secured', 'With the first payment (usually 25 %) your yacht is booked.'],
      ['Pack a bag, cast off', '2–3 months before departure you get the packing list and all details. On day one you take over the yacht with your skipper.'],
    ],
  },
}

export function StartAblauf() {
  const t = ABLAUF[useLang()]
  return (
    <section className="ab-sektion" aria-labelledby="ab-titel">
      <div className="container">
        <h2 id="ab-titel"><PinselTitel text={t.titel} /></h2>
        <Lotse pose="karte" text={t.lotse} className="lotse-linie" />
        <ol className="ab-schritte">
          {t.schritte.map(([titel, text], i) => <li key={titel}><b aria-hidden="true">{i + 1}</b><h3>{titel}</h3><p>{text}</p></li>)}
        </ol>
      </div>
    </section>
  )
}
