# Zweisprachigkeit: immer Deutsch UND Englisch (verbindlich)

Jede neue Seite, jede neue Funktion und **jede nachträgliche Änderung** (Text, Bild, Preis, Menüpunkt,
Formular, SEO-Angabe, Sitemap, llms.txt) gilt für **beide Sprachen**: Deutsch auf yacht-urlaub.net und Englisch
auf yacht-holiday.net. Das ist der Normalfall und wird ohne Nachfrage so umgesetzt – auch bei kleinen Korrekturen
im Nachgang, nicht nur beim ersten Anlegen.

- **„EN-Seite bleibt“ meint die Adresse.** Steht in einem Briefing, die englische Seite bleibe, ist die URL gemeint,
  nicht der Inhalt: den englischen Inhalt trotzdem mitziehen. Nur ein ausdrückliches „EN nicht ändern“ gilt anders,
  im Zweifel fragen.
- **Nie nur eine Sprache liefern.** Ein Fix oder Inhalt nur auf der deutschen Seite gilt als unfertig.
- **Im Zweifel fragen.** Ist nicht zu 100 % klar, ob etwas in beiden Sprachen angelegt werden soll (z. B. Inhalt,
  der nur für den deutschen Markt gilt, rechtliche Texte, Angebote ohne englisches Pendant), **vor dem Umsetzen
  mit `AskUserQuestion` nachfragen**, nicht raten. Wird bewusst nur eine Sprache umgesetzt, das im Chat benennen.
- **Beim Planen immer mitdenken:** EN-Route und Paar in `src/i18n.ts` (hreflang, Sprachumschalter), Menüpunkt in
  beiden Navigationen (`Navbar.tsx`), Sitemap `public/sitemap.xml` **und** `public/sitemap-en.xml`, englische
  Texte/Alt-Texte/Description/Schema, Snapshots für beide Domains.
- **Gegenprüfen** wie im SEO-Check oben (gerenderte Meta-Tags auf `localhost` und `en.localhost`).
- **Yachtmodelle:** Texte-Änderung in `src/data/yachtModels.json` → `src/data/yachtModels.en.json` mitpflegen und
  `node scripts/check-yachtmodelle-en.cjs` laufen lassen (siehe `docs/yachtmodelle.md`).

# Marke, Skipper-Sprache und Wortwahl (verbindlich)

- **Englische Seiten heißen „Yacht-Holiday“**, nie „Yacht-Urlaub“ (Fließtext, Alt-Texte, Schema, Meta, auch in den
  übersetzten Kundenstimmen). Ausnahmen: Impressum, AGB, Datenschutz und der rechtliche Firmenname
  „YACHT-URLAUB Ing. Manuel Göschl, MBA“; Domains und Dateinamen bleiben.
- **Skipper-Sprache:** auf englischen Seiten „English-speaking skipper“ (nie „German-speaking“, das schreckt
  Gäste aus UK/USA ab), auf deutschen Seiten „deutschsprachiger Skipper“. EN-Törnberichte nicht ändern.
- **„Vertrauens-Skipper“ nicht verwenden** (klingt künstlich): „Skipper, denen wir vertrauen“, EN „trustworthy skippers“.
- Kein `<meta name="keywords">`.
- **Kundenmails auf Englisch:** Absender „Yacht-Holiday“, Antwortadresse office@yacht-holiday.net (`kundenAbsender()` in
  `netlify/functions/contact.mjs`). Neue Bestätigungsmails darüber versenden.

# Englische Seiten: fürs Zielpublikum schreiben, nicht nur übersetzen (verbindlich)

Die englische Seite richtet sich an Gäste aus den **USA und UK, die USA haben Vorrang**. Inhalte, die aus deutscher bzw.
europäischer Sicht geschrieben sind, werden auf diese Sicht umgeschrieben, bei neuen Seiten und bei jeder Änderung:

- **Anreise:** zuerst aus den USA, danach aus UK bzw. Europa. Flugpreise und Frequenzen nicht nennen; Verbindungen
  vor dem Nennen prüfen.
- **Einheiten und Geld:** Temperaturen als `77 °F (25 °C)`; Dollar-Richtwerte aus `src/data/exchangeRate.ts`,
  verbindlich bleibt Euro. Sind Flüge nicht im Preis enthalten, das beim Preis sagen.
- **Begriffe:** „sailing vacation“ neben „holiday“, beim ersten Vorkommen „skipper (captain)“.

# Ansprache auf Deutsch: „du“ (verbindlich)

Die deutsche Website spricht Besucher mit **du** an, gilt auch für alle künftigen Texte: Seiten, SEO-Title/
Description, Schema, Formulare, Fehlermeldungen, Cookie-Banner, Checkboxen und Bestätigungs-Mails an Kunden.

- „du“, „dein“, „dir“, „dich“ **klein** (groß nur am Satzanfang). Spricht man eine Gruppe an, „ihr/euch/euer“.
- Nicht nur Pronomen tauschen: Sätze so formulieren, wie man sie im du natürlich sagen würde. Achtung bei
  Stichpunktlisten unter Überschriften wie „Ja, wenn du …“ (`fitYes`/`fitNo` in `yachtModels.json`): das Verb steht
  dort ohne Pronomen und muss zur du-Form passen („mit 6 Personen reist“).
- **Beim „Sie“ bleiben:** Rechtstexte (Datenschutzerklärung, AGB-Seite und -PDF) und die Reisebüro-Seite
  (`/reisebuero`, Geschäftskunden). Kundenzitate und Bewertungen werden nie umgeschrieben.
- Bei geänderten Texten in `yachtModels.json` die deutschen Schlüssel in `yachtModels.en.json` mitziehen.
- Der Chat mit dem Betreiber läuft ebenfalls per du.

# Wortwahl auf Deutsch: „Etappe“ statt „Schlag“ (verbindlich)

Den Seglerbegriff „Schlag/Schläge“ (Teilstrecke) auf deutschen Seiten nicht verwenden, er klingt für Einsteiger negativ.
Standard ist „Etappe“ bzw. „Tagesetappe“, über offenes Wasser „Überfahrt“, sonst natürlich umformulieren („Gemütlich
hinüber zur …“). Wortwiederholungen vermeiden („kurze Wege – Tagesetappen von …“). Englisch: „passage“ oder „leg“, nicht
„tack“. Ausnahme: `src/data/toernberichte.ts` bleibt unverändert.

# Bildraster: keine leeren Plätze (verbindlich)

Bei Bilder- und Kartenrastern (Galerien, Kachelreihen) darf kein Platz leer bleiben. Die Bildanzahl muss zur
Spaltenzahl passen, und zwar **auf Desktop und mobil** (z. B. 6 Bilder bei 3 bzw. 2 Spalten). Beim Hinzufügen oder
Entfernen eines Bildes die letzte Reihe prüfen und notfalls ein weiteres Bild ergänzen oder die Spaltenzahl anpassen.

# Buttons: kein gelber Schein (verbindlich)

Gold-Buttons sind flach (`.btn-gold` in `src/index.css`: Goldfläche, dunkle Schrift, kein Verlauf, kein Leuchten, kein
Anheben beim Darüberfahren). Gilt für die ganze Website und für neue Seiten; keine eigenen Gold-Buttons mit Schein bauen.

# Cookie-Hinweis (verbindlich)

`src/components/CookieBanner.tsx`: Am Handy (unter 700 px) verdeckt der Hinweis **höchstens etwa ein Viertel des Bildschirms**; dort steht nur der
Kurztext mit Zweck und Anbietern, der volle Text unter „Details“. „Nur notwendige“ und „Alle akzeptieren“ sind **immer gleich groß und gleich
gestaltet** (`.cb-btns`), nie eine der beiden hervorheben. Mindesthöhe je Breite in `src/index.css` nachmessen, wenn sich Texte ändern (kein Layout-Sprung).

# SEO-Check bei neuen/geänderten Seiten

Bei jeder neuen Seite und jeder inhaltlichen Änderung an einer bestehenden
Seite gehört ein kompletter SEO-Check dazu — nicht nur "sieht gut aus im
Browser". Das umfasst mindestens:

- `<SEO>`-Komponente (`src/components/SEO.tsx`) mit spezifischem, nicht
  generischem `title` und `description` (keine Dopplung über mehrere
  Seiten hinweg).
- `image`-Prop gesetzt, wenn die Seite ein eigenes, zur Seite passendes
  Bild hat (sonst greift der generische Default). Bild möglichst nicht als
  `.webp` referenzieren, wenn es als `og:image` dient — WhatsApp, iMessage
  und einige ältere Social-Crawler zeigen WebP-Vorschaubilder teils nicht
  zuverlässig an.
- `schema`-Prop (JSON-LD) wo inhaltlich sinnvoll — z. B. `Product`/`Offer`
  für buchbare Angebote mit Preis, `TouristDestination` für Reiseziele,
  `FAQPage` für FAQ-Inhalte. Siehe bestehende Beispiele in
  `src/pages/PackageDetailPage.tsx` und `src/pages/DestinationPage.tsx`.
- Alt-Texte auf allen Bildern, auf Deutsch und Englisch getrennt formuliert
  (nicht einfach den deutschen Text kopiert).
- Für beide Sprachen prüfen (`useLang()`/`isEnHost()`) — ein Fix nur auf der
  deutschen Seite reicht nicht, siehe das Muster `dict = { de: {...}, en:
  {...} }`.
- **Preview-Infos aktiv gegenprüfen, nicht nur den Code lesen:** Ein
  `title`-Prop, der korrekt zweisprachig ist, heißt nicht, dass
  `description` (oder `schema`) es auch sind — genau das ist schon einmal
  seitenweise übersehen worden (12 Seiten + alle Destinationen-Detailseiten
  hatten eine englische `title` aber eine fest deutsche `description`, die
  unverändert auch auf yacht-holiday.net auftauchte, inkl. in
  WhatsApp-Link-Vorschauen). Bei jeder Änderung an einer Seite mit
  `<SEO>`-Komponente deshalb den tatsächlich gerenderten
  `<meta name="description">`/`og:description` für **beide** Domains
  prüfen (z. B. per Playwright `document.querySelector('meta[name=
  "description"]').content` auf `localhost` und `en.localhost`), nicht nur
  den JSX-Code überfliegen. Dasselbe gilt für Inhalte in `schema` (JSON-LD):
  auch dort auf hartcodierte deutsche Strings, hartcodierte
  `yacht-urlaub.net`-URLs/Bildpfade auf englischen Seiten sowie auf
  inhaltlich veraltete Beschreibungen (z. B. ein Angebot, das es nicht mehr
  gibt) achten.

## Snapshot nach jeder Content-Änderung neu erzeugen

Die Seite ist eine reine Client-Side-React-SPA (Vite, kein SSR). Crawler
ohne JavaScript — WhatsApp, Telegram, iMessage, Slack, LinkedIn, aber auch
die meisten KI-Crawler (GPTBot, CCBot, ClaudeBot, PerplexityBot, ...) —
führen kein JS aus und sehen deshalb nur das aus, was tatsächlich als
statisches HTML ausgeliefert wird. Deshalb gibt es `scripts/prerender.cjs`:
es rendert jede Seite einmal per Headless-Chromium und schreibt das
fertige HTML nach `public/<pfad>/index.html` (Vite kopiert das beim
nächsten `npm run build` unverändert nach `dist/`, kein Zusatzschritt im
Netlify-Build nötig).

**Nach jeder Änderung, die Title/Description/Bild/Inhalt einer Seite
betrifft — neue Seite, neues Angebot, geänderter SEO-Text — muss der
betroffene Snapshot neu erzeugt und mit committet werden:**

```
find public -name index.html -delete
rm -rf dist
npm run build
GLOBAL_NM=$(npm root -g) NODE_PATH="$GLOBAL_NM" node scripts/prerender.cjs
node scripts/update-sitemap-lastmod.cjs
```

Der letzte Schritt pflegt `<lastmod>` in beiden Sitemaps (ChatGPT Search/
OAI-SearchBot, Googlebot & Co. nutzen es zur Re-Crawl-Entscheidung). Das
Datum wird nur dann auf heute gesetzt, wenn sich der inhaltlich relevante
Teil des Snapshots geaendert hat (Hash in `scripts/sitemap-lastmod.json`,
wird mitcommittet) — nicht bei jedem Build/Deploy. Ein reines Neu-Rendern
ohne Inhaltsaenderung muss `0 geaendert` melden; meldet es viele Seiten,
ist irgendwo ein nicht-deterministischer Anteil im Snapshot (dann in
`normalise()` des Skripts ausklammern, wie Inline-Styles/`min`-Datum).
Neue Route: zuerst in die Sitemap eintragen, dann diese Schritte — sie
bekommt beim ersten Lauf automatisch ein lastmod.

Die SPA-Huelle fuer den Prerender ist Vites unveraenderte `index.html`
(von `apply-prerendered-home.cjs` nach `node_modules/.cache/prerender-shell.html`
gesichert). Nicht `dist/index.html` direkt verwenden: die ist nach dem
Build schon der eingefrorene Startseiten-Snapshot und liess sonst
Title/Description der Startseite doppelt in jedem Unterseiten-Snapshot
landen. Gegenpruefung nach dem Lauf: genau ein `<meta name="description"`
pro Snapshot und genau ein `<title>` (zaehlen mit `<title[^>]*>[^<]+</title>`, weil der Kommentar in
`index.html` das Wort selbst enthaelt; der statische Platzhalter-Title der Huelle wird im Skript
entfernt; zwei Titel wuerden je nach Crawler den falschen Seitentitel liefern).

Das `rm -rf dist` vorneweg ist seit dem Umstieg auf Code-Splitting
(`React.lazy()` pro Route in `App.tsx`, siehe Kommentar dort) nicht mehr
optional: Vite/Rolldown leert `dist/` vor einem Build nicht zuverlässig
selbst, und ein `dist/<pfad>/index.html` aus einem fruheren Lauf bleibt
sonst liegen. `scripts/prerender.cjs` serviert Seiten per einfachem
Static-File-Server aus `dist/` (pfad-, nicht hostbasiert) — eine solche
Leiche wird dann fuer JEDE Domain unter diesem Pfad ausgeliefert, auch
wenn eigentlich die SPA-Huelle greifen sollte (identischer
Wirkmechanismus wie der `/faq`-`/yoga`-Host-Kollisions-Bug weiter unten,
nur diesmal durch `dist/`- statt `public/`-Reste ausgeloest). Nach jedem
Lauf gegenpruefen, dass `public/__en/faq/index.html` und
`public/__en/yoga/index.html` wirklich `lang="en"` tragen.

**Zweiter, davon unabhaengiger Mechanismus fuer denselben Bug:** Auch
mit korrekt geleertem `dist/` kann `/faq`/`/yoga` auf Englisch wieder
Deutsch anzeigen, wenn sich zwischen zwei Regenerierungen die
JS-Asset-Hashes geaendert haben (jede Aenderung an einer `.tsx`-Datei
aendert den Hash ihres Chunks). Ursache: `public/faq/index.html` und
`public/yoga/index.html` sind selbst committete, fertig gerenderte
Snapshots mit eingebetteten `<script>`-Tags auf die zum Zeitpunkt
ihrer letzten Erzeugung aktuellen Hashes. `vite build` kopiert sie wie
jede andere Datei aus `public/` unveraendert nach `dist/faq/index.html`
bzw. `dist/yoga/index.html` (normales, korrektes `publicDir`-Verhalten
— kein Bug fuer sich). Zeigt das darin eingebettete `<script>`-Tag auf
einen Hash, den es im frischen `dist/assets/` nicht mehr gibt, 404et
der Ladevorgang, React mountet nie, und die alte (deutsche) Snapshot-
Fassung bleibt unveraendert stehen — auch wenn `prerender.cjs` sie
anschliessend unter `en.localhost` abruft, denn sein Static-Server ist
pfad-, nicht hostbasiert und liefert fuer `/faq` auf jedem Host dasselbe
`dist/faq/index.html` aus. Betrifft nur `/faq` und `/yoga`, weil nur
dort DE und EN denselben URL-Pfad teilen; alle anderen Seiten haben pro
Sprache einen eigenen Pfad, sodass ihr jeweiliger stehengebliebener
Snapshot zufaellig ohnehin zur richtigen Sprache gehoert.
**Fix:** vor jedem Build zusaetzlich alle vorhandenen
`public/**/index.html` loeschen (`find public -name index.html
-delete`), damit `dist/` an diesen Pfaden auf die SPA-Huelle +
aktuelle Chunks faellt statt auf einen alten Snapshot, dann erst
`rm -rf dist`, bauen, neu prerendern. Das `rm -rf dist` allein (siehe
oben) reicht bei diesem Mechanismus nicht, weil `dist/` ja korrekt leer
war — das Problem liegt in den committeten `public/`-Dateien, nicht in
`dist/`-Resten.

Das Skript liest die Routenliste aus `public/sitemap.xml` /
`public/sitemap-en.xml` — eine komplett neue Route (nicht nur neuer Inhalt
auf einer bestehenden) muss also zuerst dort ergänzt werden, sonst wird sie
nicht mit erzeugt. Playwright ist bewusst kein `devDependency` (würde bei
jedem Netlify-Build unnötig einen Chromium-Download anstoßen) — das Paket
ist in dieser Sandbox/lokal global installiert, daher der `NODE_PATH`-Trick.
`.cjs` statt `.mjs`, weil ESM-`import` `NODE_PATH` ignoriert.

Sonderfälle (siehe Kopfkommentare in den Skripten für Details):
- Die Startseite kollidiert mit Vites eigener `dist/index.html` und läuft
  deshalb über `prerendered/home-de.html` + `home-en.html` plus
  `scripts/apply-prerendered-home.cjs` (Teil von `npm run build`).
- `/faq` und `/yoga` heißen auf Deutsch und Englisch gleich; die englische
  Fassung liegt unter `public/__en/...` und wird in `netlify.toml`
  host-gebunden dorthin umgeschrieben.

Wenn unklar ist, ob eine Änderung einen Snapshot ungültig macht: lieber
einmal zu oft neu generieren. Der Lauf dauert für alle ~99 Seiten rund
3–4 Minuten.

## Domain-Trennung: eine Bereitstellung, zwei Hosts (verbindlich)

`dist/` wird von yacht-urlaub.net **und** yacht-holiday.net ausgeliefert. Dateien (Snapshots) gewinnen gegen nicht
erzwungene Netlify-Regeln, deshalb waren deutsche Pfade auf der EN-Domain (und umgekehrt) erreichbar: Status 200,
SPA hydratisiert mit dem Startseiten-Fallback, selbstreferenzierender Canonical -> Duplikate in der Search Console.

- **`public/_redirects` ist generiert** (`npx --yes tsx scripts/generate-host-redirects.ts`), nicht von Hand pflegen:
  je Pfad, der nur in einer Sprache existiert, eine erzwungene 301 auf der falschen Domain (DE-Pfad auf EN-Domain ->
  passende EN-Seite laut `langPair()` in `src/i18n.ts`, ohne EN-Gegenstueck -> deutsche Seite; EN-Pfad auf DE-Domain ->
  EN-Domain). `/`, `/faq`, `/yoga` existieren auf beiden Domains und bleiben unberuehrt. Quelle sind i18n-Tabelle und
  Sitemaps: **neue Route, neuer Slug oder neues Angebot => Skript neu laufen lassen und `public/_redirects` committen.**
- **Unbekannte Pfade = echter 404** (letzte Regel in `netlify.toml`, `/404.html`); die SPA hat keinen Startseiten-Fallback
  mehr, sondern `src/pages/NotFoundPage.tsx` (noindex). Auch unbekannte Slugs auf Detailseiten zeigen diese Ansicht unter der
  aufgerufenen URL (kein `<Navigate>` auf Uebersicht oder `/en/...`; `Navigate`/`Link` nie direkt aus `react-router-dom`, sondern
  aus `src/router.tsx`). Die EN-Domain liefert `public/__en/404.html` (host-gebundene 404-Regel vor der letzten Regel).
- **Live-Test nach dem Deploy:** `docs/live-test-domain-trennung.md`.
- **Pruefung:** `node scripts/check-redirects.cjs` (simuliert Netlifys Regelreihenfolge; benoetigt
  `npm i --prefix /tmp/nlr @netlify/redirect-parser netlify-redirector`). Host-gebundene Regeln lassen sich weder auf
  Deploy-Previews (netlify.app-Host) noch von der Sandbox aus live testen; nach dem Deploy stichprobenartig mit `curl -I` pruefen.
- **Tabs auf /yachten** laufen ueber den Hash (`/yachten/#monohull`, `#katamaran`, `#motoryacht`, `#motorkat`), nicht ueber
  `?tab=` (sonst Query-Varianten der Seite in der Search Console). Neue interne Links und Redirect-Ziele immer mit Hash.

## Dollar-Kurs: eine Quelle, fest 1 EUR = 1,10 USD

Alle ungefähren US-Dollar-Beträge und Kurs-Hinweise kommen aus `USD_RATE` in `src/data/exchangeRate.ts`. Der Kurs ist
**vom Betreiber fest vorgegeben: 1 EUR = 1,10 USD, bis er etwas anderes sagt** (nicht an den EZB- oder Tageskurs
anpassen, keine eigenen Kurse in Seiten oder Datendateien anlegen). Noch nicht angebunden sind die
festen „~ 1,1“-Hinweise in den Package-Texten (passen zum Kurs, stehen aber fest im Text) (`Packages.tsx`, `packagesEn.ts`; dort läuft ein eigener Umbau, PR #108).

## Porto-Heli-Seite: Preise und Termine aktualisieren

Die Seite `/toerns/porto-heli` (EN `/cruises/porto-heli`,
`src/pages/PortoHeliPage.tsx`) zeigt Wochenpreise und Verfuegbarkeit aus
`src/data/portoHeli.ts`. Die Daten kommen woechentlich aus dem Booking
Manager: `PH_PRICES` (Freitag -> Yacht -> [Liste, nach Rabatt, Rabatt %];
fehlt eine Yacht, ist die Woche belegt) und `PH_CONFIG.stand` (Preisstand)
anpassen, danach den normalen Snapshot-Ablauf (siehe oben) laufen lassen und
mit committen. Der Endpreis wird in `priceOf()` (`src/lib/portoHeliPrice.ts`) berechnet (Charter nach
Rabatt + Nebenkosten + Skipper, dann "schoener" Preis: Ankerpreis X.490/X.990
wenn hoechstens 100 EUR darunter oder 150 EUR darueber, sonst aufrunden auf
...50 oder ...90; Preis p. P. in `ppOf()`). Diese Rundungsregeln kommen aus
dem Artefakt "Segeln ab Porto Heli" und muessen mit ihm uebereinstimmen. Die Buchung geht als
Formular `porto-heli-buchung` ueber `sendForm` an `CONTACT_TO`; die Mail
enthaelt die interne Kalkulation und die Booking-Manager-Yacht-ID.
Auf der **EN-Seite** steht neben den Euro-Preisen ein ungefaehrer US-Dollar-Betrag (Seitenleiste, Yacht-Karten, Buchungs-Zusammenfassung, Zahlungs-FAQ):
Kurs aus `src/data/exchangeRate.ts` (siehe unten), auf 10 USD gerundet.
Verbindlich bleibt der Euro-Preis; Schema und Buchungsmail bleiben in EUR.

## Rich Results / Produkt-Schema (verbindlich)

Jede neue oder geänderte Seite mit konkreten Preisen bekommt automatisch Product-Schema mit Offer/AggregateOffer über die
zentrale Funktion, dazu ein image-Array mit mindestens 3 Bildern in 16:9/4:3/1:1. Keine Preise erfinden; Schema-Preise
müssen sichtbar auf der Seite stehen und aus derselben Datenquelle kommen. Neue Bilder laufen durch
`scripts/optimize-images.cjs`.

So geht es (Details und Begründungen in den Kopfkommentaren der Dateien):

- **Zentral:** `<SEO product={{ name, description, images, prices | offers, ... }} />` (`src/lib/productSchema.ts`, eingebunden in
  `SEO.tsx`). Ein Preis -> `Offer`; mehrere verschiedene -> `AggregateOffer` (lowPrice, highPrice, offerCount = tatsächliche
  Anzahl der Preise, bei `offers` mit verschachtelten Einzelangeboten). Kein Preis -> `Product` ohne Offer oder gar kein
  Product (Yachtmodelle mit „Angebot anfragen“ bekommen **kein** Offer). `priceValidUntil` nur, wenn die Daten ein Ende
  hergeben (Abreisedatum, Saisonende), nie geraten. Kein handgeschriebenes Product-JSON in Seiten mehr.
- **Preise nur aus der Datenquelle der sichtbaren Anzeige:** Zahlen einmal pflegen (z. B. `src/data/cabinOffers.ts`,
  `src/data/portoHeli.ts`, `src/data/luxuryPrices.ts`, Paket-`priceBlocks`, `YOGA_PRICES`) und daraus sowohl den sichtbaren
  Text (`eurDe()`/`eurEn()`) als auch das Schema erzeugen. Nie dieselbe Zahl zusätzlich als Literal im Schema ablegen.
  Hat ein Angebot schon ein Ende (ausgebucht, Datum vorbei), kommt es nicht mehr ins Schema.
- **`validFrom` und `priceValidUntil` (Google-Hinweis „Feld validFrom fehlt“ bei Händlereinträgen):** Jedes Offer bekommt, wenn die
  Daten es hergeben, `validFrom` (ISO `YYYY-MM-DD`, Datum, ab dem der Preis gilt, z. B. Preisstand des Booking-Manager-Imports
  `PH_CONFIG.stand`; **nicht** der Abreisetag) und `priceValidUntil` (Ende der Preisgültigkeit: Saisonende, letzte Abreise, Abreisetag
  eines Einzelangebots). Beides kommt über die zentrale Funktion (`<SEO product={{ …, validFrom, priceValidUntil }} />` bzw. je
  Einzelangebot `offers[].validFrom/validUntil`), gilt für DE und EN und stammt aus **derselben Datenquelle** wie die sichtbare Anzeige
  (z. B. das Stand-Datum, das auch auf der Seite steht). **Nie ein Datum erfinden** (kein „heute“, kein geratener Saisonstart): gibt
  die Datenquelle keins her, bleibt das Feld weg, die Seite steht in `NO_VALID_FROM` in `scripts/check-schema.cjs` mit Begründung und
  im Bericht wird dem Betreiber gemeldet, welche Seiten betroffen sind. Eine neue Seite mit Preis braucht entweder `validFrom` oder
  diesen Eintrag, sonst bricht `check-schema.cjs` ab; das Skript prüft außerdem ISO-Format und `validFrom` ≤ `priceValidUntil`.
  Neue Preisdaten daher möglichst gleich mit Stand-/Gültigkeitsdatum pflegen (wie `PH_CONFIG.stand`), damit die Seite es bekommt.
- **Bilder:** `images` = Fotos der Seite (Hero zuerst, dann Galerie), je mindestens 1200 px breit (das erste ≥ ca. 1000 px hoch
  für 1:1). Panorama-Heros (z. B. Paket-Header) taugen nicht, dann handverlesene Fotos nehmen (Pakete:
  `src/data/packageSchemaImages.ts`). Die Zuschnitte `*-1200x675.jpg`, `*-1200x900.jpg`, `*-1200x1200.jpg` erzeugt
  `node scripts/optimize-images.cjs --schema-crops` aus den Snapshots (sharp wie im Kopfkommentar des Skripts); sie werden
  mit committet. Galeriebilder müssen echte `<img src>` im Snapshot sein (kein CSS-Hintergrund, kein Nachladen per JS).
- **Robots/Sitemaps:** `<meta name="robots" content="index, follow, max-image-preview:large">` steht in `index.html`
  (nur dort, nicht zusätzlich in Helmet). Bild-Sitemaps `public/sitemap-images.xml` (DE) und `public/sitemap-images-en.xml`
  (EN) erzeugt `node scripts/generate-image-sitemaps.cjs` (in `robots.txt` eingetragen).
- **Pipeline (nach dem normalen Snapshot-Ablauf, vor dem Commit):**
  ```
  NODE_PATH=/tmp/sharp-tools/node_modules node scripts/optimize-images.cjs --schema-crops
  node scripts/generate-image-sitemaps.cjs
  node scripts/update-sitemap-lastmod.cjs
  NODE_PATH=/tmp/sharp-tools/node_modules node scripts/check-schema.cjs
  ```
  (`npm i --prefix /tmp/sharp-tools sharp`, falls sharp fehlt.) `check-schema.cjs` bricht ab (Exit 1), wenn eine Seite
  sichtbare Preise ohne Offer hat, ein Schema-Preis nicht im sichtbaren Text steht, `image` unter 3 Einträge fällt oder ein
  Zuschnitt fehlt bzw. falsche Maße hat, oder Offer-Details (Währung, url = Canonical, offerCount) nicht stimmen. Es prüft
  DE und EN. Seiten mit Preisen, die bewusst kein Offer bekommen (FAQ, Übersichten, Reiseziel-Seiten, Törnberichte, News),
  stehen mit Begründung in `EXCLUDE` im Skript; eine neue Ausnahme braucht dort eine Begründung. Die Rich-Results-Test-URL
  von Google ist aus der Sandbox nicht erreichbar: `check-schema.cjs` prüft die Pflichtfelder lokal; nach dem Deploy
  stichprobenartig im Rich Results Test gegenprüfen.

## BVI-Seite (`/destinationen/karibik-bvi`, EN `/destinations/caribbean-british-virgin-islands`)

Eigene Seite `src/pages/BviPage.tsx` (nicht die generische `DestinationPage`). Texte je Sprache in `src/data/bvi/de.html`
und `en.html` (Aufbau bewusst verschieden), interne Links dort als `href="@/pfad"`. **Preise nur in
`src/data/bvi/prices.ts`** (Platzhalter `{{price:...}}`; EN in US-Dollar aus `src/data/exchangeRate.ts`, verbindlich bleibt Euro). Die Preise
stammen 1:1 aus der Artefakt-Vorlage des Betreibers und werden nicht automatisch mit Planyo oder der Package-Seite
abgeglichen. Das FAQ-Schema entsteht aus den `<details>` der HTML-Dateien. Kein Product-/Offer-Schema.

## Griechenland-Seite (`/destinationen/griechenland`, EN `/destinations/greece`)

Eigene Seite `src/pages/GriechenlandPage.tsx` (Aufbau wie Kroatien). Texte als Paare [DE, EN] in `src/data/griechenlandTexts.ts`,
Karte in `src/data/griechenland-karte.ts` + `.svg`. **Package-Preise je Monat nur in `src/data/griechenlandPrices.ts`** (mit `stand`),
Porto-Heli-Preise aus `src/lib/portoHeliPrice.ts` (gemeinsam mit der Porto-Heli-Seite, ändern sich also mit deren wöchentlichem
Update; dann auch diese Seite neu prerendern). Die Wikimedia-Bildnachweise am Seitenende sind Lizenzpflicht. Kein Product-/Offer-Schema.

## Revierkarten (Kroatien, Griechenland, Türkei, Kanaren)

Inline-SVG über `dangerouslySetInnerHTML`: immer dasselbe Objekt übergeben (`mapHtml` per `useMemo`), sonst setzt React 19 das SVG bei
jedem Rendern neu und Zoom/Auswahl gehen verloren (z. B. beim Tippen im Formular). Der `ResizeObserver` darf nur bei echter Größenänderung
eingreifen, sonst bricht er den laufenden Zoom ab. Häfen sind klickbar (`HR_BASEROUTE`, `GR_BASEROUTE`).

## JCI-Landingpage (`/jci-sailing`, nur Englisch)

`src/pages/JciSailingPage.tsx`: eigenstaendige Event-Landingpage "JCI Sail Retreat 2027" nur auf yacht-holiday.net (`/jci-sailing`, intern `/en/jci-sailing`),
**bewusst ohne deutsches Gegenstueck** (kein `routePairs`-Eintrag, kein hreflang, nur `sitemap-en.xml`; auf yacht-urlaub.net leitet die generierte `_redirects` um).
Eigener Kopf und Fuss (Fuss: nur Terms, Imprint und "organized by" mit Yacht-Holiday-Logo); Navbar, Footer, Anfrage-Sektion, Schnellkontakt, WhatsApp und Popup
werden ueber `STANDALONE_PAGES` in `App.tsx` ausgeblendet (Cookie-Hinweis bleibt). Eigenes Design (Montserrat + Source Sans 3, selbst gehostet unter `public/fonts/`),
Preise aus einer Quelle (`COST`; Hostess EUR 250/Tag x 7 Tage: bei Kabinenbuchung automatisch im Preis pro Person enthalten (Yacht + Hostess, durch 10), bei der ganzen Yacht optional per Checkbox), Formular `jci-sailing-anfrage` (`sendForm`, englische Eingangsbestaetigung in `netlify/functions/contact.mjs`), Event-Schema ohne Offer
(Ausnahme in `EXCLUDE` von `check-schema.cjs`). Aenderungen an Text oder Preisen: nur EN, kein DE-Pendant anlegen.

## Kabinen-Angebote und Törnseiten (`/kabinen`, `/kabinen/dubrovnik|karibik-bvi|phuket`, EN `/cabin-offers/dubrovnik|british-virgin-islands|phuket`)

- **Die Anker `/kabinen/#dubrovnik` (Google Ads), `#bvi` und `#phuket` müssen immer funktionieren:** die Karten (`CabinTripCard`) bleiben auf
  `/kabinen`, auch nach dem Termin. Keine automatische Weiterleitung des Ankers (Klick-Parameter `gclid`, `utm_*`).
- **Eine Datenquelle:** Preis, Termin, Belegung (`seats`, `booked`), Mindestteilnehmer und `validFrom` (seit wann der Preis auf der Website steht)
  **nur** in `src/data/cabinOffers.ts`. Bei neuer Buchung `booked` anpassen und Snapshots neu erzeugen.
- **Törnseiten:** Aufbau `src/pages/CabinTripPage.tsx`, Texte je Törn in `src/data/cabinTrips/<slug>.ts`, gemeinsame FAQ in `faqCommon.ts`, Adresse ohne Datum.
  **Termin vorbei oder ausgebucht** (`isOpen()`): Seite bleibt erreichbar, zeigt „Nächster Termin in Planung“ bzw. „Dieser Termin ist ausgebucht“ und das
  Kurzformular, ohne Termin, Preis und Offer-Schema. Danach Snapshots neu erzeugen. Neuer Termin: Daten in `cabinOffers.ts` und Datumsangaben in der Törndatei anpassen.
- **Übersicht:** `src/pages/KabinenPage.tsx`, Texte in `src/data/cabinTrips/overview.ts`. Törn-Tabelle, Description (Reviere), Formularauswahl und Schema entstehen aus
  `cabinOffers.ts`: begonnene Törns fallen automatisch heraus, ausgebuchte stehen klein darunter. Überall groß der **Preis pro Person** (Phuket: Kabinenpreis
  durch 2, Kabinenpreis klein darunter). Belegung nur über `seatsText()`.
- **Dubrovnik:** überall „4 Doppelkabinen, davon 3 für Gäste“ (eine belegt der Skipper). BVI: 8 Gästeplätze, nicht ändern.
- Mindestteilnehmer-Regel und Einzelnutzung stehen auf der Törnseite nur in der FAQ. **Bei Phuket keine Zahl nennen**, nur den allgemeinen Satz. FAQ-Antworten sind
  Angaben des Betreibers (30.12.2026), inhaltlich nicht ändern. Nichts darüber schreiben, nach welchen Kriterien Kabinen geteilt werden (z. B. Geschlecht).
- **Formulare:** `CabinRequestForm`, Name `kabinen-buchung` nicht ändern (`generate_lead`), voreingestellt unverbindliche Anfrage (nur Reise, Name, E-Mail Pflicht);
  Adresse, Zahlungsart und AGB erst bei „Verbindlich buchen“. `CabinWishForm` („Kein passender Termin?“), Name `kabinen-wunschtermin`, ohne Namensfeld (siehe `composeMail()`).
- Gästebewertungen kommen aus `src/data/reviews.ts` (auch Startseite), Wortlaut nie ändern; auf Törnseiten nur, wenn sie zu Revier oder Skipper passen (Phuket: derzeit keine).

## SEO-, AEO- und GEO-Standard (verbindlich, alle 14 Tage prüfen)

Für jede neue oder geänderte Seite, jeden Text und jedes Bild gilt `docs/seo-aeo-geo-standards.md`
(Title/Description, Überschriften, Antwort-zuerst, strukturierte Daten, Bilder mit Alt-Text, WebP und
Abmessungen, Texte für DE und EN, Messen). Der Standard trägt ein Stand-Datum und wird alle zwei Wochen
(1. und 15. des Monats) gegen die aktuellen Google-Leitfäden und belegte KI-Such-Erkenntnisse geprüft. Ist
das Stand-Datum älter als 14 Tage, vor der Arbeit an Seiten zuerst diese Prüfung nachholen und das Dokument
aktualisieren. Texte vor dem Veröffentlichen gegen die Regeln in Abschnitt 4 des Dokuments prüfen (belegte
Fakten, eigener Mehrwert, einzigartig pro Seite). Ein Marketing-Skill ist, wenn in der Sitzung geladen, vorher
zu nutzen (Markenstimme, Textqualität).

## Yachtmodelle

Bereich `/yachtmodelle` (Übersicht + 52 sichtbare Modellseiten; die 5 Hanse-Modelle sind per `hidden: true` ausgeblendet, siehe `docs/yachtmodelle.md`) mit englischem Gegenstück `/yacht-models` auf yacht-holiday.net (EN-Texte: `src/data/yachtModels.en.json`, Prüfung `node scripts/check-yachtmodelle-en.cjs`). Daten in
`src/data/yachtModels.json`, Aufbau, Datenschutz-Regeln (Videos/3D erst nach Klick, keine
Fremd-Vorschaubilder) und Ablauf für neue Modelle: `docs/yachtmodelle.md`. Jede Modellseite steht in
`public/sitemap.xml` und bekommt einen Snapshot.

# PR- und Preview-Link immer im Chat durchgeben

Änderungen nie nur stillschweigend committen/pushen und als "fertig"
melden. Sobald ein Pull Request erstellt wird, den PR-Link **immer**
direkt im Chat mitteilen — ebenso den Netlify-Deploy-Preview-Link,
sobald er verfügbar ist (Status-Check `netlify/.../deploy-preview` am
PR, braucht nach dem Erstellen ein paar Minuten). Nichts als "live"
bezeichnen, solange es nicht tatsächlich nach `main` gemergt ist.

# Planyo: Änderungen nur mit größter Sorgfalt

Planyo (Buchungssystem, Site-ID 46954) ist mächtig, aber komplex. Ein
unbedachter API-Aufruf kann Kalender, Preise oder Buchungen für alle
Packages lahmlegen. Das ist schon passiert: Ein „harmloser“ Test, der
alle API-Methoden ohne Parameter aufrief, um die Rechte eines Keys zu
ermitteln, hat per `set_weekly_schedule` den gesamten Sandbox-Kalender
gesperrt. Deshalb gilt verbindlich:

- **Erst Sandbox, dann Live.** Alles wird zuerst gegen
  `sandbox.planyo.com` gebaut und getestet (Kopie der Echtdaten, wird
  jede Nacht überschrieben). Live (`www.planyo.com`) erst, wenn es dort
  nachweislich funktioniert und der User zugestimmt hat.
- **Keine „ich probier mal“-Aufrufe.** Schreibende Methoden (`set_*`,
  `add_*`, `modify_*`, `remove_*`, `delete_*`, `make_reservation`,
  `do_reservation_action`, …) nur gezielt aufrufen: vorher die Doku der
  Methode lesen (`https://www.planyo.com/api.php?topic=<methode>`),
  alle Parameter vollständig und bewusst setzen, Wirkung vorher dem
  User beschreiben. Nie Methoden „durchprobieren“, nie mit Platzhalter-
  IDs wie 0 (manche Methoden gelten dann für die ganze Site).
- **Rechte eines Keys nur mit lesenden Methoden prüfen**, oder den User
  fragen.
- **Kein `admin_mode=true`** bei Buchungen: Er umgeht Verfügbarkeit und
  Regeln und erzeugt Konflikt-Buchungen.
- **Testbuchungen** nur in der Sandbox, mit erkennbarem Testnamen,
  `@example.com`-Adresse und `send_notifications=false`, danach sofort
  stornieren (`do_reservation_action`, `action=Cancel`, `is_quiet=true`).
- **Rate-Limits:** max. 30 Aufrufe in 3 s, 300/min, 3600/h, 12000/Tag
  (sonst Fehlercode 5). Massenabfragen bündeln, z. B. `get_rental_price`
  mit `start_time_2…_50`.
- **Nach jedem schreibenden Test** lesend prüfen, dass nichts anderes
  verändert wurde (Verfügbarkeit, Preise), und Auffälligkeiten sofort
  melden statt weiter zu probieren.
- **Keys nie ins Repo.** Sie gehören in Netlify-Umgebungsvariablen
  (`PLANYO_API_KEY`, ggf. `PLANYO_SANDBOX=1`) bzw. in die Einstellungen
  der Cloud-Umgebung.
- **Keine eigenen Preisregeln außerhalb von Planyo.** Preise, Abzüge
  und Rabatte kommen ausschließlich aus Planyo (Preis-Manager,
  Gutscheine); die Website rechnet nichts Eigenes und übersteuert keinen
  Preis (`custom_price` nicht verwenden). Zeigt das Modul einen anderen
  Preis als das Planyo-Formular, ist das ein Fehler im Modul: Ursache
  suchen (z. B. fehlender Parameter wie `rental_duration_text`), nicht
  beim User nachfragen, ob die Planyo-Regel „gewollt“ ist.
- Die öffentliche Netlify-Function `netlify/functions/planyo.mjs` lässt
  nur die Methoden der Buchungsstrecke durch (Freigabeliste). Verwaltungs-
  Methoden wie `list_reservations` würden Kundendaten öffentlich machen
  und kommen dort nie hinein.

Gesammeltes Wissen zur Planyo-Einrichtung (Ressourcen, Formularfelder,
Preislogik, Trusted Shops, offene Punkte): `docs/planyo.md`.

# Zusammenarbeit und Arbeitsweise (verbindlich)

- **Sprache im Chat:** Antworten an den Betreiber immer auf Deutsch, knapp, ohne ständige Zwischenmeldungen.
  Am Ende benennen, was geändert wurde, was geprüft wurde und was noch offen ist (ehrlich, inkl. Grenzen).
- **Mergen nur auf ausdrückliches Go.** Pull Request anlegen, PR-Link und Netlify-Preview-Link im Chat nennen,
  dann warten. Ein Go zu einem PR gilt nur für diesen PR. Gemergt wird per Squash.
- **Branch:** nur auf dem in der Sitzung vorgegebenen Branch entwickeln. Nach einem Merge den Branch frisch von
  `origin/main` neu aufsetzen, nie auf den alten, bereits gesquashten Stand aufbauen.
- **Snapshots:** nach jeder Änderung an Code oder Inhalt die Schritte aus „Snapshot nach jeder Content-Änderung
  neu erzeugen“ komplett durchlaufen lassen (nie mittendrin abbrechen), prüfen und mit committen.
- **Messung (GA4/Meta):** neue Ereignisse nur nach Einwilligung, nie Feldinhalte oder personenbezogene Daten
  senden, in `docs/analytics.md` dokumentieren und die in GA4 anzulegenden Dimensionen nennen.
  Ausnahme (Entscheidung Sebastian Bauer, 20.12.2026): Meta erweiterter Abgleich + Conversions API bekommen bei
  Lead/Purchase E-Mail, Telefon, Name, Land **nur SHA-256-gehasht** (`netlify/functions/meta-capi.mjs`), nach
  Einwilligung, beschrieben in der Datenschutzerklärung (Abschnitt 6). GA4 bekommt weiterhin keine Kundendaten.
- **Retuschen/Bildbearbeitung:** vorher/nachher kontrollieren (Zoom und normale Anzeigegröße) und im Chat
  ehrlich nennen, was bleibt oder sichtbar ist.
- **Diese Datei pflegen:** Wesentlicher Kontext und allgemeine Regeln, die auch künftig gelten sollen, gehören in
  diese Datei (oder in `docs/…`) und nicht nur in den Chat, damit sie auch nach einer Kontextkürzung
  (Autocompact) und in anderen Chats gelten. Ist unklar, ob eine Anweisung des Betreibers auch in Zukunft
  gelten soll oder nur für den Einzelfall, **kurz per Auswahlfrage (`AskUserQuestion`, Checkbox) nachfragen**
  und die Antwort hier festhalten.

# Startseiten-Hero und Package-Landingpages (seit 13.12.2026)

- **Startseite:** `src/components/Hero.tsx` zeigt wechselnde Videoblöcke (je 6 s, Themen der Meta-Anzeigen +
  Gründe für Yacht-Urlaub). Clips unter `public/video/start/<key>-720.mp4` / `-mobil.mp4` mit Poster `.webp`,
  Stock-Footage von Envato (Lizenz im Workspace „Yacht-Urlaub (EAGLE PICTURES)“, Schnittskript bei Sebastian
  Bauer). Geladen wird nur der laufende und der nächste Block. Anzeigen verlinken mit `?thema=<key>`
  (leben, durchatmen, freunde, familie, natur, luxus, skipper, gaeste), dann startet der passende Block.
  Im normalen Durchlauf (`DURCHLAUF`) stehen Freunde, Familie und Gäste, damit sich die Gäste wiedererkennen. Auf Seite A zeigt der erste Block
  die Yacht unter Segeln (kein fremder Skipper, Rückmeldung Manuel) und „Ruhe“ die stille Bucht.
  Neue Blöcke immer in `BLOECKE.de` **und** `BLOECKE.en` anlegen.
- **Startseite bleibt allgemein:** keine Links/Teaser, die nur auf ein einzelnes Package zielen (Wunsch Manuel).
- **Package-Seiten** sind eigenständige Landingpages (Ziel von Anzeigen): Hero mit Einstiegssatz, Preis,
  „Termine & Preise“ und Vertrauenszeile, klebende Unternavigation, drei Gründe, Bildband „Eindrücke“ vor der
  Buchung, Preisleiste unten am Handy. Texte je Package in `src/data/packageLanding.ts` (DE + EN, nur belegte
  Aussagen aus Route/Leistungen).
- **Conversion-Bausteine (seit 14.12.2026)** in `src/components/PackageLandingTeile.tsx`: echte Google-Rezension unter den
  Gründen (Zuordnung `PACKAGE_BEWERTUNG`), Reiseverlauf als Stationen (Text bleibt vollständig im HTML, nur optisch
  gekürzt; mehrere Routen als Auswahl), „So einfach geht's“, „Was kostet meine Woche wirklich?“ (Grundpreis + Endreinigung
  aus `ENDREINIGUNG` + Sprit/Gebühren-Pauschale aus den Zusatzpaketen, sonst FAQ-Richtwerte; nur Schätzung, keine
  Buchungspreise), Fragen & Antworten (Texte aus `src/data/faqDe.ts` / `faqEn.ts`, nicht doppelt pflegen) und
  „Frage per WhatsApp“. Rezensionen liegen in `src/data/reviews.ts`.
- **Zielgruppe (seit 29.12.2026):** Die Startseite spricht den an, der so etwas zum ersten Mal für seine Gruppe organisiert
  (4–10 Freunde oder Familie, meist am Handy, DACH). Beleg sind die Google-Rezensionen; Abschnitt „Klingt das nach euch?“
  (`src/components/StartEuch.tsx`) zeigt wörtliche Auszüge, Kürzungen mit […], EN als Übersetzung gekennzeichnet.
  Menschen in Clips und Fotos passend zu dieser Zielgruppe wählen (Wunsch Manuel).
- **Pinselworte** (`src/components/PinselWorte.tsx`): Trailer-Schlagworte oben rechts im Hero, Texte je Block in `worte` (DE + EN),
  reine Dekoration (`aria-hidden`), nicht im Snapshot, nicht bei reduzierter Bewegung. Dürfen Überschrift und Preis nicht verdecken.
- **Zwei Fassungen A/B (`src/lib/seite.ts`):** `?seite=a` (Standard: echte Videos und Fotos, ohne Figur) und `?seite=b` (gezeichneter Manuel
  aus „Tales of a Skipper“ führt durch die Seite: Kopfvideos `/video/tales/`, Figur `Lotse.tsx` + `/images/lotse/`).
  **B ist gemischt (Wunsch Manuel, 31.12.2026):** gezeichnet sind nur Kopfvideos und Figur, alle übrigen Bilder sind echte Fotos wie auf A.
  Die Zeichnungen in `/images/tales/` sind seitdem nicht mehr eingebunden.
  Manuel trägt immer das weiße Yacht-Urlaub-Polo (Brust: Welle „Skipper“ und Yacht-Urlaub-Logo, Segel am Ärmel, Rücken: Welle „a taste of paradise“), nie
  „Skipper Ninja“; Vorlage und Schnittskript bei Sebastian Bauer. `?seite=b` bleibt auf allen Unterseiten in der Adresse (`seiteInAdresse`).
  Preise und Buchung sind gleich, Texte bis auf die Figur-Sätze auch. Neue Hero-Blöcke brauchen einen
  Eintrag in `DATEI_B`. Snapshots zeigen immer A. Umschalter `SeitenWahl.tsx` nur auf *.netlify.app und localhost. Die Figur steht höchstens
  einmal pro Abschnitt, ein kurzer belegter Satz.
  Bildband der Package-Seite in B: läuft alle 10 s weiter, Segelboot fährt auf der Linie mit, beginnt nach dem letzten Bild von vorn (`Bildband.tsx`).
- **Überschriften mit Pinselwort (Wunsch Sebastian Bauer, 29.12.2026):** Hauptüberschriften auf Startseite und Package-Seiten über
  `<PinselTitel text=… />`: immer das letzte Wort in Pinselschrift, DE und EN. Farbe immer `var(--gold)`, dasselbe
  Gelb wie die Knöpfe, auf hellem wie dunklem Grund.
- **Videos laufen grundsätzlich im Loop (Entscheidung Sebastian Bauer, 29.12.2026, ersetzt „keine Schleifen“):** Package-Header mit `loop`; die Startseite
  läuft endlos durch ihre Blöcke (dort kein `loop` am einzelnen Video, jeder Clip mindestens so lang wie `DAUER`). Weiterhin nie vor und zurück geschnitten,
  kein Clip doppelt im selben Durchlauf. Keine Szene, in der Manuel einer Frau nachschaut.
- **Knöpfe, Menü, Überzeilen:** normale Schreibweise, keine Großbuchstaben-Zeilen, kein farbiger Schein (Briefing Nr. 27, zentral in
  `src/index.css`). Vertrauenszeile mit Symbolen statt Häkchen (`Icons.tsx`: Münze, Kapitän, Schloss, Headset).
- **Kostenrechner Dalmatien:** Zusatzpakete zum Anhaken; `REALISTISCH` in `PackageDetailPage.tsx` muss der Vorgabe des Rechners
  (6 Personen, Spritpauschale) entsprechen; es ist der Aufschlag auf den aktuellen Planyo-Grundpreis, keine feste Endsumme.
  Rechner und Buchungsstrecke zeigen dieselbe Auswahl (Personen, Extras, Einzelkabine; `RECHNER_EVENT` / `STAND_EVENT` in `direktbuchung.ts`), ab der
  ersten Wahl des Gastes. Der Rechner rechnet pro Person, die Buchung zeigt den Gesamtpreis „für alle … Personen“ aus Planyo.
  „Mit der Crew teilen“ steht in allen Buchungsschritten; der Link enthält die ganze Auswahl, nie Kontaktdaten oder Gutscheincode.
- **Packages findbar über die Destination:** Die Kroatien-Seite zeigt direkt unter dem Kopf alle Packages in Kroatien
  (`<PackagesGrid land=… />`, Kartenliste nach `region` gefiltert), im Menü stehen sie eingerückt
  unter Destinationen > Kroatien. Die Startseite bleibt allgemein.
- **Startseite: Törn-Finder** (`src/components/ToernFinder.tsx`): 3 Fragen, Empfehlung nur aus Package-Tags und Revier,
  verlinkt immer auch die passende Törn-Art. Ereignis `toern_finder` (siehe `docs/analytics.md`).
