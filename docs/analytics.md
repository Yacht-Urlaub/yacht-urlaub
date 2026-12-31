# Analytics, Einwilligung und Ereignisse

Stand: Dezember 2026. Code: `src/analytics.ts`, `src/metaPixel.ts`,
`src/consent.ts`, `src/components/CookieBanner.tsx`.

## Aufbau

- **Google Analytics 4**, Property „Yacht-Urlaub - GA4“, Mess-ID `G-CRH1CYGY1C`,
  für beide Domains (yacht-urlaub.net, yacht-holiday.net; GA4 trennt sie über
  den Hostnamen).
- **Direkt per gtag**, kein Google Tag Manager. Der alte Container
  `GTM-K5DMXXN` wird bewusst **nicht** eingebaut.
- **Google Ads** (Konto 617-671-8961) ist in GA4 verknüpft. Conversions werden
  aus den GA4-Schlüsselereignissen **importiert** — es gibt keine direkte
  `AW-…`-Conversion im Code.
- **Meta-Pixel** (Facebook/Instagram), Pixel-ID `934962698069526`, für beide
  Domains. Läuft über dieselbe Einwilligung und dieselben Aufrufstellen wie
  GA4 (siehe Abschnitt „Meta-Pixel“ unten). Seit 20.12.2026 zusätzlich `Purchase`,
  `ViewContent` und die **Conversions API** (`netlify/functions/meta-capi.mjs`, Abschnitt unten).
- Planyo-Buchungen (`purchase`): Für Packages mit eigener Buchungsstrecke
  (Block 1, Pilot Dalmatien) feuert `purchase` im Browser auf der
  Bestätigungsseite. Noch **nicht** als Schlüsselereignis markiert; Meta-Gegenstück
  `Purchase` seit 20.12.2026; serverseitige Messung über die Planyo-Webhooks folgt
  in Block 2. Für alle anderen Packages bleibt der Planyo-iFrame.

## Einwilligung (Consent Mode v2, „Advanced“)

Seit PR „Consent Mode Advanced“ steht der Google-Tag fest im `<head>` von
`index.html` und lädt auf **jeder** Seite, auch vor der Einwilligung.

| Zustand | gtag.js geladen | analytics_storage | ad_storage | ad_user_data | ad_personalization | Cookies | Treffer an Google |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Noch keine Wahl | ja | denied | denied | denied | denied | keine | cookielose Signale |
| „Nur notwendige“ | ja | denied | denied | denied | denied | keine | cookielose Signale |
| „Alle akzeptieren“ | ja | granted | granted | granted | granted | `_ga*`, `_gcl_*` | volle Messung |

- Der Default (alles `denied`, `ads_data_redaction: true`) wird in `index.html`
  gesetzt, bevor gtag lädt. Ein gespeichertes „accepted“ (`localStorage`
  `yu_cookie_consent`) wird dort sofort wieder angewendet, noch vor dem
  ersten Treffer; `initAnalytics` wiederholt das nur.
- Ohne Einwilligung sendet der Tag **cookielose Signale** (u. a. IP-Adresse,
  Browserdaten, aufgerufene Seite, Ereignisse) an Google. Aus ihnen
  modelliert Google Conversions und Verhalten für Nutzer, die ablehnen
  (Mindestmengen laut Google beachten, sonst keine Modellierung). Es entstehen
  keine Cookies.
- **Datenschutz:** Die Datenschutzerklärung beschreibt die Signale vor der
  Einwilligung bewusst **nicht** (Entscheidung des Betreibers). Der frühere
  Satz „Ohne Ihre Einwilligung werden die Google-Dienste nicht geladen“ wurde
  entfernt, weil er mit Advanced nicht mehr stimmt. Rechtlich nicht geklärt.
- **Widerruf:** Footer-Link „Cookie-Einstellungen“ / „Cookie settings“ öffnet
  den Banner erneut. „Nur notwendige“ setzt alle vier Signale auf `denied` und
  löscht die Google-Cookies (`_ga*`, `_gid`, `_gcl_*`, `_gac_*`). Die
  cookielosen Signale laufen weiter.
- Nach „Alle akzeptieren“ wird für GA4 **kein** zweiter `page_view` gesendet
  (die Seite ist schon als Treffer gezählt). Der Meta-Pixel bekommt seinen
  `PageView`, weil er erst dann lädt.
- Der Seitenaufbau-Snapshot (`scripts/prerender.cjs`) blockiert alle Anfragen
  an Google (`window.__PRERENDER__`), der Tag-Block steht aber im Snapshot-HTML
  (Prüfer von Search Console/Ads, ChatGPT & Co. sehen ihn).
- Die Tag-ID `G-CRH1CYGY1C` steht in `index.html` (zweimal) und nicht mehr in
  `analytics.ts`; bei einem Wechsel nur dort ändern.

## Meta-Pixel

Code: `src/metaPixel.ts` (eingehängt in `src/analytics.ts`).

| Zustand | fbevents.js geladen | fbq-Aufrufe | Cookies |
| --- | --- | --- | --- |
| Noch keine Wahl | nein | keine | keine |
| „Nur notwendige“ | nein | keine | keine |
| „Alle akzeptieren“ | ja | `set autoConfig false`, `init`, Ereignisse | `_fbp` (`_fbc` nur mit `fbclid`) |
| Widerruf nach Zustimmung | bleibt im Speicher | nur `consent revoke`, danach keine | `_fbp`/`_fbc` gelöscht |

- Ohne Einwilligung geht **kein** Request an `connect.facebook.net` /
  `facebook.com`, und es wird kein `fbq(...)` aufgerufen.
- Wieder zustimmen im selben Seitenaufruf: `fbq('consent','grant')` + PageView.
- Die automatische Ereigniserkennung (`autoConfig`: Button-Klicks,
  Seiten-Metadaten) ist ausgeschaltet — es gehen nur die Ereignisse der
  Tabelle unten raus. „Automatischer erweiterter Abgleich“ ist im Events
  Manager bewusst **an** (Entscheidung Sebastian Bauer, 20.12.2026; in der
  Datenschutzerklärung, Abschnitt 6, beschrieben): das Pixel liest E-Mail/Telefon/
  Name aus Formularen und sendet sie gehasht an Meta.
  „Automatische Events“ (Meta fügt per KI selbst erkannte Events hinzu) ist **aus**, die für
  07.01.2027 geplante Aktivierung wurde am 20.12.2026 abgelehnt. Nicht wieder einschalten: Doppelzählung
  (z. B. Klicks als zweite Leads) und nicht in der Datenschutzerklärung beschrieben.
- **Domain-Bestätigung:** `<meta name="facebook-domain-verification">` je
  Domain (yacht-urlaub.net / yacht-holiday.net) in `src/components/SEO.tsx`;
  steht dadurch auch in den Prerender-Snapshots (Meta-Crawler führt kein JS aus).

| GA4-Ereignis | Meta-Ereignis | Parameter |
| --- | --- | --- |
| `page_view` | `PageView` | – |
| `generate_lead` | `Lead` | `content_name` = `form_name` (nicht für `form_name` = `urlaubsplaner`, dort kommt der `Lead` von `planner_submit`) |
| `planner_start` | `PlannerStart` (Custom) | – |
| `planner_step` | `PlannerStep` (Custom) | `step_number`, `step_name`, `destination` |
| `planner_yacht_select` | `PlannerYachtSelect` (Custom) | `yacht_model`, `destination` |
| `planner_submit` | `Lead` | `content_name` = `urlaubsplaner`, `content_category` = `destination`, `yacht_model` |
| `contact_click` | `Contact` | `content_category` = `method` (`phone` \| `whatsapp` \| `email`) |
| `booking_start` | `InitiateCheckout` | `value`, `currency` = `EUR`, `content_name` = `package_name` |
| `view_item` | `ViewContent` | `content_type` = `product`, `content_ids` = [Package-ID], `content_name` = Package-Titel (Aufruf einer Package-Seite, `PackageDetailPage.tsx`) |
| `purchase` | `Purchase` | `value` = Gesamtpreis, `currency` = `EUR`, `content_ids` = [Package-ID], `content_name`, `num_items` = Personen (nur echte Direktbuchung, nie Sandbox; keine Kundendaten) |

`booking_search`, `booking_step`, `affiliate_click`, `toern_finder` und `cost_calculator` haben kein Meta-Gegenstück. Für Kampagnen-Optimierung in Meta: `Lead` (Anfragen/Urlaubsplaner), `Purchase` (Direktbuchung), Zwischenstufen `InitiateCheckout`, `ViewContent`, `Contact`. Die `Planner…`-Ereignisse sind Meta-Custom-Events (`fbq('trackCustom', …)`), `Lead` ein Standardereignis.

**eventID:** Jedes Meta-Ereignis bekommt eine UUID und sendet sie als
`eventID` mit (`fbq('track', name, params, { eventID })`). `trackMetaEvent` /
`trackMetaPageView` geben die ID zurück. Dieselbe ID geht als `event_id` an die
Conversions API, dann dedupliziert Meta Browser- und Server-Ereignis.

## Conversions API (seit 20.12.2026)

- **Ablauf:** `src/metaPixel.ts` (`sendeCapi`) schickt jedes Pixel-Ereignis (PageView + Tabelle oben)
  mit derselben `event_id` per `fetch(..., keepalive)` an `/.netlify/functions/meta-capi`. Nur bei
  Einwilligung (dieselbe `active`-Prüfung wie `fbq`). Die Function ergänzt IP und User-Agent aus der
  Anfrage, `_fbp`/`_fbc` (bzw. `fbclid` aus der URL) kommen vom Browser, und sendet an
  `graph.facebook.com/v25.0/934962698069526/events` (`action_source=website`).
- **Kontaktdaten (nur `Lead`/`Purchase`):** `setMetaNutzerdaten()` direkt vor dem Ereignis
  (`src/lib/sendForm.ts`: aus den Formularfeldern email/mail, telefon/phone/tel, vorname/nachname bzw.
  name, land/country; `Buchungsstrecke.tsx`: aus dem Kontakt-Schritt). Sie gehen im Klartext nur an
  die eigene Function, werden dort nach Meta-Vorgaben normalisiert und **SHA-256-gehasht**; nie an GA4,
  nie in Logs. Ohne Einwilligung werden sie nicht einmal zwischengespeichert.
- **Schutz:** Freigabeliste der Ereignisnamen, nur eigene Domains/Previews als `event_source_url`,
  `custom_data` nur flache kurze Werte.
- **Netlify-Umgebungsvariablen:** `META_CAPI_TOKEN` (Events Manager → Datensatz „Yacht-Urlaub Pixel“ →
  Einstellungen → Conversions API → „Zugriffstoken generieren“; nie ins Repo). Ohne Token antwortet die
  Function 204 und sendet nichts. Optional `META_CAPI_TEST_CODE` (Code aus „Test-Events“) zum Prüfen,
  danach wieder löschen.
- **Prüfen:** Events Manager → Test-Events (mit Testcode) bzw. Übersicht: je Ereignis „Browser · Server“
  und Deduplizierung; Fehler stehen im Netlify-Function-Log (`meta-capi`).

## Ereignisse

| Ereignis | Wann | Parameter |
| --- | --- | --- |
| `page_view` | Bei jedem Seitenwechsel der SPA (aus `SEO.tsx`) und direkt nach „Alle akzeptieren“ | `page_title`, `page_location`, `page_path` |
| `generate_lead` | Nach **erfolgreich** abgesendetem Formular (zentral in `src/lib/sendForm.ts`, gilt für alle Formulare) | `form_name` |
| `contact_click` | Klick auf WhatsApp-, `tel:`- oder `mailto:`-Link (ein Listener in `App.tsx`) | `method`: `whatsapp` \| `phone` \| `email`; `link_location`: `fab` \| `side_contact` \| `header` \| `footer` \| `contact_page` \| `contact_section` \| `content` |
| `booking_start` | Klick auf „Jetzt buchen“ bei einem Package (öffnet das Planyo-Buchungsfenster) | `package_name`, `package_id`, `value` (Einstiegspreis pro Person), `currency` = `EUR` |
| `booking_search` | Suche im Planyo-Widget auf /buchen abgeschickt | – |
| `view_item` | Aufruf einer Package-Seite (`PackageDetailPage.tsx`), einmal je Package-Wechsel, nicht im Prerender | `currency` = `EUR`, `items` = [{`item_id`, `item_name`}] |
| `booking_start` (Direktbuchung) | Packages mit eigener Buchungsstrecke (Pilot Dalmatien): erste Interaktion mit der Strecke (Klick/Fokus), einmal pro Seitenaufruf | wie oben, `value` = günstigster Wochenpreis p.P. aus Planyo |
| `booking_step` | Eigene Buchungsstrecke: Wechsel auf Schritt 1–4 (Termin, Yacht & Extras, Kontakt, Prüfen) | `package_id`, `step` (1–4) |
| `purchase` | Eigene Buchungsstrecke: Buchung in Planyo **erfolgreich angelegt** (Bestätigungsseite), nicht bei Sandbox-Buchungen | `transaction_id` = Planyo-Buchungsnummer, `value` = Gesamtpreis, `currency` = `EUR`, `items` |
| `planner_start` | Urlaubsplaner (`/urlaubsplaner`, EN `/holiday-planner`): erste echte Interaktion (erste Auswahl oder Eingabe), **einmal pro Sitzung** (Merker `yu_planner_started` in `sessionStorage`) | – |
| `planner_step` | Urlaubsplaner: jeder Schrittwechsel (weiter, zurück, Klick auf einen abgeschlossenen Schritt); nicht beim Laden | `step_number` (1–5), `step_name`, `destination` (falls schon gewählt) |
| `planner_yacht_select` | Urlaubsplaner: Klick auf eine Yachtkachel (auch bei Änderung der Wahl) | `yacht_model`, `destination` (falls schon gewählt) |
| `planner_submit` | Urlaubsplaner: Anfrage **erfolgreich** abgeschickt (nach dem `generate_lead`) | `yacht_model`, `destination` |
| `scroll_depth` | Scrolltiefe erreicht (25, 50, 75, 90 %), je Stufe **einmal pro Seitenaufruf**, nur bei Einwilligung | `percent_scrolled` |
| `form_start` | Erste Interaktion (Fokus) in einem Formular, je Formular einmal, nur bei Einwilligung | `form_name`, `field_name` (zuerst berührtes Feld) |
| `form_progress` | Ein Feld wurde ausgefüllt (Textfeld beim Verlassen, Auswahl/Haken sofort), je Feld einmal, nur bei Einwilligung | `form_name`, `field_name`, `fields_completed` |
| `element_visible` | Bereich mit `data-track-visible` war zur Hälfte im Bild, je Name einmal pro Seitenaufruf, nur bei Einwilligung | `element_name` |
| `select_item` | Klick auf eine Package-/Törn-Kachel (`data-select-item`), nur bei Einwilligung | `item_list_name`, `items` = `[{ item_id, item_name, item_category }]` |
| `toern_finder` | Startseite, Törn-Finder: dritte Frage beantwortet (Empfehlung wird gezeigt), nur bei Einwilligung | `finder_wer` (`familie` \| `freunde` \| `zweit`), `finder_wohin` (`mittelmeer` \| `karibik` \| `egal`), `finder_art` (`einsteiger` \| `entdecken` \| `luxus`) |

`generate_lead` – `form_name`-Werte: `anfrage` (Kontaktformular auf den
Seiten, u. a. Yoga), `kontakt` (Kontaktseite), `urlaubsplaner`,
`kabinen-buchung`, `kabinen-wunschtermin` (Kurzformular „Kein passender Termin?“ auf `/kabinen`),
`charter-anfrage`, `skipper-anfrage`, `crew-anfrage`,
`partner-anfrage` (Reisebüro), `sailaway-anfrage`, `yachtmodell-anfrage`
(Yachtmodell-Detailseiten), `porto-heli-buchung`, `tuerkei-anfrage` (Anfrage auf der
Destination Türkei), `kroatien-anfrage` (Anfrage auf der Destination Kroatien),
`kanaren-anfrage` (Anfrage auf der Destination Kanaren), `griechenland-anfrage` (Anfrage auf der
Destination Griechenland), `jci-sailing-anfrage`
(JCI-Landingpage `/jci-sailing`, nur EN; keine Feldinhalte, nur nach Einwilligung).

`link_location`: `fab` = schwebender WhatsApp-Button, `side_contact` =
Kontaktleiste am rechten Rand, `header`/`footer` = Navigation bzw. Fußzeile,
`contact_page` = Kontaktseite, `contact_section` = Kontaktbereich (`#kontakt`)
auf einer Seite, `content` = alles andere.

In GA4 als **Schlüsselereignisse** markiert: `generate_lead`, `contact_click`,
`booking_start`. Ereignisnamen nicht ändern, sonst bricht der Ads-Import.

## Urlaubsplaner-Ereignisse

Code: `src/pages/UrlaubsplanerPage.tsx` (Aufrufe über `trackEvent`), Meta-Zuordnung in
`src/metaPixel.ts`. Gleiche Einwilligungslogik wie alle anderen Ereignisse (GA4 mit
Consent Mode v2, Meta nur nach „Alle akzeptieren“).

- **Werte sind sprachunabhängig**, DE und EN senden dasselbe, und enthalten keine
  personenbezogenen Daten.
- `step_name`: `yacht`, `destination`, `dates`, `crew`, `contact` (= Schritt 1–5).
- `yacht_model`: Der Planer fragt den **Schiffstyp**, kein konkretes Modell:
  `segelyacht`, `katamaran`, `motoryacht` oder `beratung` („Beraten lassen“).
- `destination`: gewählte Reviere als Kleinbuchstaben ohne Umlaute und Klammerzusatz,
  mehrere kommagetrennt (`kroatien,griechenland`; `italien` für „Italien (Festland)“;
  `balearen`, `kanaren`, `suedsee`, …); `sonstiges`, wenn ein eigenes Revier eingetragen
  wurde. Der Parameter fehlt, solange noch kein Revier gewählt ist (also bei
  `planner_start`, bei der ersten Yachtwahl und beim Wechsel auf Schritt 2).
- **`generate_lead`** (`form_name` = `urlaubsplaner`) sendet weiterhin `sendForm`
  selbst, direkt vor `planner_submit`. Er wird bewusst **nicht** zusätzlich im
  Planer ausgelöst (sonst zählt jede Anfrage doppelt). `planner_submit` ist daher
  **kein** Schlüsselereignis, die Lead-Zählung läuft über `generate_lead`.
- **Meta:** `planner_submit` sendet `Lead`; damit es nicht doppelt zählt, sendet
  `generate_lead` mit `form_name` = `urlaubsplaner` **keinen** Meta-`Lead` (siehe
  `META_EVENTS`). Die anderen drei sind Custom-Events (`PlannerStart`, `PlannerStep`,
  `PlannerYachtSelect`).
- **GA4 einrichten (einmalig, damit die Parameter in Berichten erscheinen):**
  Verwaltung → Benutzerdefinierte Definitionen → benutzerdefinierte Dimensionen
  (Bereich „Ereignis“): `step_number`, `step_name`, `yacht_model`, `destination`.
  Erst ab dem Anlegen werden die Werte erfasst und berichtet.

## Engagement-Ereignisse (Scrolltiefe, Formulare, Sichtbarkeit, Kacheln)

Code: `src/engagement.ts` (ein Aufruf `initEngagement()` in `App.tsx`), gesendet über
`trackConsentedEvent` in `src/analytics.ts`. Gilt für beide Domains, die Werte sind
sprachunabhängig (außer `item_name`, siehe unten).

- **Nur bei Einwilligung** (`yu_cookie_consent` = `accepted`). Anders als `page_view`,
  `generate_lead` & Co. senden diese vier Ereignisse **auch keine cookielosen Signale**, wenn
  jemand nichts oder „Nur notwendige“ wählt. **Kein Meta-Pixel-Gegenstück.**
- **Keine Feldinhalte, nie.** Bei Formularen gehen nur der Formularname und der Feldname aus
  dem Code raus (`name`-Attribut, sonst `id`, sonst `feld_<Nr.>`, nur `a-z 0-9 _ -`). Ob ein Feld
  gefüllt ist, wird lokal geprüft, der Wert wird nicht gelesen weitergegeben. Ausgenommen sind
  `hidden`, `password`, `file`, Absende-Buttons sowie unsichtbare Felder
  (`aria-hidden`, `tabindex="-1"`, z. B. der Newsletter-Honeypot) und alles in `data-track-ignore`.

| Ereignis | Parameter | Werte |
| --- | --- | --- |
| `scroll_depth` | `percent_scrolled` | `25`, `50`, `75`, `90` (Zahl). Berechnet aus der zurückgelegten Scrollstrecke (nicht aus der Seitenhöhe), Seiten mit weniger als 300 px Scrollstrecke senden nichts. Nach einem Seitenwechsel 0,8 s Pause (Rücksprung nach oben). |
| `form_start` | `form_name`, `field_name` | `form_name` = Wert von `data-form-name` am `<form>` (gleich dem `form_name` des `generate_lead`: `anfrage`, `kontakt`, `kabinen-buchung`, `charter-anfrage`, `skipper-anfrage`, `crew-anfrage`, `partner-anfrage`, `sailaway-anfrage`, `yachtmodell-anfrage`, `porto-heli-buchung`, `tuerkei-anfrage`, `urlaubsplaner`, `jci-sailing-anfrage`) plus `newsletter` (Mailchimp-Formular im Footer). |
| `form_progress` | `form_name`, `field_name`, `fields_completed` | `fields_completed` = Anzahl der bisher ausgefüllten Felder dieses Formulars (1, 2, 3 …). |
| `element_visible` | `element_name` | `price_table` (Preisblock Package), `dates` (Termine: Porto-Heli-Wochenwahl, Planyo-Widget auf /buchen, „Freie Termine & Preise“ auf Package-Seiten), `book_button` (Buchen-Schaltfläche, Porto Heli: Absenden), `contact_form` (Anfrageformular: Kontaktsektion, Kontaktseite, Porto Heli), `reviews` (Bewertungen), `cost_calculator` (Kostenblock „Was kostet meine Woche wirklich?“ auf Package-Seiten). Schwelle: 50 % des Bereichs im Bild, bei sehr hohen Bereichen die halbe Bildschirmhöhe. |
| `select_item` | `item_list_name`, `items[0].item_id`, `items[0].item_name`, `items[0].item_category` | siehe unten |

**Weitere Elemente erfassen:** `data-track-visible="<name>"` an das Element (a–z, 0–9, `_`, `-`),
Formulare brauchen `data-form-name="<name>"`. Kacheln: in das `<Link>` `{...selectItemAttrs(liste, id, name, kategorie)}`
(aus `src/engagement.ts`). Neue Namen hier in der Tabelle ergänzen.

**`select_item`-Listen** (`item_list_name`): `home_packages` (Startseite), `packages_grid` („Alle
Packages auf einen Blick“ auf /buchen und /toerns bzw. /cruises), `destination_packages`
(Destinationsseiten), `toern_packages` (Törn-Zielgruppenseiten), `segelurlaub_packages`
(/segelurlaub), `toern_categories` (Zielgruppen-Kacheln auf /toerns). `item_id` ist die
Package-ID (`dalmatien`, `kornaten`, `istrien`, `griechenland`, `karibik-bvi`, `karibik-grenadinen`)
bzw. die Zielgruppe (`einsteiger`, …), in DE und EN gleich. `item_name` ist der angezeigte Titel
(sprachabhängig). `item_category` = Revier (`kroatien`, `griechenland`, `karibik`); bei den
Zielgruppen-Kacheln, die kein Revier haben, `zielgruppe`.

**GA4 einrichten (einmalig):** Verwaltung → Benutzerdefinierte Definitionen → benutzerdefinierte
Dimensionen (Bereich „Ereignis“): `percent_scrolled`, `form_name`, `field_name`, `element_name`
und als benutzerdefinierte Messwert `fields_completed` (Standardmesswert, Einheit „Standard“).
`item_list_name`, `item_id`, `item_name` und `item_category` sind eingebaute E-Commerce-Dimensionen
von `select_item` und brauchen keine eigene Definition. Die Parameter erscheinen erst ab dem
Anlegen in Berichten (DebugView zeigt sie sofort).

**Testen:** URL mit `?ga_debug=1`, „Alle akzeptieren“, dann in DebugView: nach unten scrollen
(`scroll_depth` 25 → 90, dazwischen `element_visible`), in ein Formular klicken und tippen
(`form_start`, dann `form_progress` je ausgefülltem Feld, **keine Inhalte in den Parametern**),
auf eine Package-Kachel klicken (`select_item`). Ohne Einwilligung („Nur notwendige“) darf keines
der fünf Ereignisse erscheinen.

## Testen

- **Ladezeitpunkt (seit 08.12.2026):** Das Skript `gtag.js` wird nicht mehr per `<script async>` im Head geladen, sondern
  nach dem `load`-Ereignis im Leerlauf (spätestens nach 3 s) oder bei der ersten Interaktion (Klick, Tastatur, Scroll,
  Touch), je nachdem was zuerst eintritt. Consent Mode (`default`/`update`), `config` und die `dataLayer`-Initialisierung
  stehen unverändert im Head; was bis dahin ins `dataLayer` gelegt wird, verarbeitet `gtag.js` nach dem Nachladen.
  Beim Testen daher einen Moment warten, bevor in DebugView Ereignisse erscheinen. Trusted Shops lädt erst bei der
  ersten Interaktion oder 5 s nach dem Laden.
- URL mit `?ga_debug=1` öffnen, im Banner „Alle akzeptieren“ klicken →
  Ereignisse erscheinen in GA4 → Verwaltung → DebugView.
- Lokal im Browser: `window.dataLayer` in der Konsole ansehen
  (`Array.from(window.dataLayer.map(a => Array.from(a)))`).
- Vor der Einwilligung gehen Anfragen an `googletagmanager.com` /
  `google-analytics.com` raus (Advanced), aber **ohne** Cookies: DevTools →
  Anwendung → Cookies darf keine `_ga*` zeigen. Meta (`facebook`) darf vor der
  Einwilligung nichts senden.
- uBlock Origin & Co. blockieren Google Analytics — zum Testen abschalten.
- **Urlaubsplaner:** `/urlaubsplaner?ga_debug=1` (EN: `/holiday-planner?ga_debug=1`), „Alle
  akzeptieren“, dann in DebugView der Reihe nach: `planner_start` → `planner_yacht_select`
  → `planner_step` (Schritt 2 bis 5, bei zurück/weiter erneut) → bei „Abschicken“ erst
  `generate_lead`, dann `planner_submit`. `planner_start` darf pro Browser-Tab nur
  einmal erscheinen (zum Wiederholen neuen Tab/privates Fenster öffnen). Meta: im
  Pixel Helper bzw. in den Test-Ereignissen `PlannerStart`, `PlannerYachtSelect`,
  `PlannerStep` und **ein** `Lead` mit `content_name` = `urlaubsplaner`.

### Meta-Pixel testen

- Vor der Einwilligung: DevTools → Netzwerk → nach `facebook` filtern: es
  darf nichts erscheinen, `window.fbq` ist `undefined`; Meta Pixel Helper
  zeigt „No pixels found“.
- Nach „Alle akzeptieren“: Pixel Helper zeigt Pixel `934962698069526` mit
  `PageView`. Events Manager → Test-Ereignisse → Website-URL der Preview
  eintragen und dort öffnen: `PageView`, nach Kontakt-Klick `Contact`, nach
  Formular `Lead`, nach „Jetzt buchen“/Wochenwahl `InitiateCheckout`.
  Parameter und `eventID` im Pixel Helper bzw. in den Test-Ereignissen prüfen.
- Widerruf: „Cookie-Einstellungen“ → „Nur notwendige“ → `_fbp` ist gelöscht,
  weitere Klicks/Seitenwechsel erzeugen keine Requests mehr.
- Adblocker blockieren auch Meta — zum Testen abschalten.
