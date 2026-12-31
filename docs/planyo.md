# Planyo-Anbindung: Wissensstand

Stand: 16.11.2026. Ermittelt in der Sandbox (`sandbox.planyo.com`, Kopie
der Echtdaten). Sicherheitsregeln für API-Aufrufe stehen in `CLAUDE.md`.

## Ziel

Die komplette Customer Journey wird neu gebaut: Package-Seite mit
Direktbuchung über die Planyo-REST-API. Das Planyo-Iframe auf `/buchen`
(`public/buchen-widget.html`) und das Planyo-Buchungsformular
(`booking.php`-Links in `src/pages/PackageDetailPage.tsx`) fallen weg.
Prototyp am Beispiel Dalmatien: Claude-Artefakt „Planyo-Modul Dalmatien“.

## Zugänge

- REST-API: `https://www.planyo.com/rest/` bzw.
  `https://sandbox.planyo.com/rest/`. Doku je Methode:
  `https://www.planyo.com/api.php?topic=<methode>`.
- Sandbox und Live haben getrennte API-Keys (Sandbox-Key funktioniert auf
  Live nicht). Keys liegen beim User, nie im Repo.
- MCP-Connector `https://www.planyo.com/mcp/?key=…` (Live): 12 Tools
  (Verfügbarkeit, Preis, Warenkorb, Reservierung anlegen/stornieren,
  Webhooks). Kann keine Preise oder Einstellungen ändern. In Claude als
  Connector nur mit Key in der URL anlegen, sonst „needs reconnect“.
- Cloud-Umgebung braucht `www.planyo.com` und `sandbox.planyo.com` unter
  Allowed domains.

## Ressourcen (Packages)

| ID | Name |
|---|---|
| 139296 | Istrien |
| 139297 | Dalmatien |
| 139385 | Einsteiger |
| 139428 | Karibik-BVI |
| 140041 | Kornaten |
| 140043 | Karibik-Grenadinen |
| 140650 | Griechenland |

`list_resources` liefert 9 Ressourcen, weitere dort nachsehen.

Dalmatien (`get_resource_info`): 13 Plätze (Planyo zählt **Personen**),
Dauer 7/10/14 Tage (`rental_time_value` 168/240/336), Übernachtungs-
Ressource, Anzahlung 25 %, Grundpreis 690 EUR p.P. (wird von Saisonregeln
überschrieben).

Kornaten (140041) ist seit 31.12.2026 in der eigenen Buchungsstrecke
freigeschaltet (`netlify/lib/packages.mjs`). Noch zu prüfen, sobald der
Dauer-Key in der Sandbox gilt (ab 1.1.2027): Grundpreise, Beträge der
Extras gegen die Website (Comfort 50, Premium 250, Bord-Service 350,
Einzelkabine 330), Katamaran, Diving-Package, Zusatzprodukte.

Istrien (139296) ist am selben Tag dazugekommen: nur Einrumpfyachten
(`nurMono`, `NUR_SEGELYACHT`), Comfort-Package 120 inklusive Sprit, keine
Spritpauschale. Ebenfalls noch gegen Planyo zu prüfen, dazu die höchste
Personenzahl je Yacht.

Griechenland (140650), ebenfalls 31.12.2026: Pflichtfeld `Route`
(`ROUTEN` in `src/lib/direktbuchung.ts`, Werte wörtlich aus dem
Formular, gleiche Liste als `routen` in `netlify/lib/packages.mjs`),
ohne Route kein Preisaufruf. Zusätzlich `Geb__hren_Package`.

Karibik BVI und Grenadinen haben seit 31.12.2026 den neuen Seitenaufbau (`NEUER_AUFBAU` in
`src/lib/direktbuchung.ts`), gebucht wird dort weiter über das Planyo-Formular. Die eigene
Buchungsstrecke folgt, wenn tägliche Anreise und freie Dauer mit dem API-Key geprüft sind.

## Preis-Manager per API

Eine Regel hat zwei Teile: die **Bedingung** (site-weit, z. B.
„Comfort-Package = yes“; `get_pricing_manager_rules` mit `site_id`,
`add_/remove_pricing_manager_rule`) und den **Betrag je Package**
(`get_resource_pricing`, `set_resource_pricing`).

`set_resource_pricing` nimmt `rule_price_type_<id>` und
`rule_price_value_<id>` (z. B. `+120`, `-15`, `NICHT VERFÜGBAR`).
Preistypen: 1 = p.P. einmalig, 4 = %, 5 = Sperre mit Meldung, 8 = pro
Woche, 9 = pro Woche und Person, 11 = Info. Die Doku sagt nicht, ob nicht
mitgeschickte Regeln erhalten bleiben. Deshalb immer **alle** bestehenden
Regeln des Packages mit aktuellem Wert mitschicken und nur die Zielregeln
ändern, vorher/nachher jede Regel aller Packages vergleichen (so am
29.10.2026 gemacht, ohne Nebenwirkungen).

Formulare ließen sich theoretisch mit `get_form_items` (`format=csv`) und
`set_form_items_from_csv` ändern. Achtung: Das macht aus dem globalen
Formular ein eigenes Formular für dieses Package. Mit dem eigenen
Buchungsmodul der Website wird das Planyo-Formular aber nicht mehr
gebraucht.

## Saisonen, An- und Abreisetage (site-weit, `get_resource_seasons`)

`start_weekday_flags` / `end_weekday_flags`: Bitmaske So=1, Mo=2, Di=4,
Mi=8, Do=16, Fr=32, Sa=64. 72 = Sa+Mi, 76 = Sa+Mi+Di, 64 = nur Sa.

| Zeitraum | Anreise | Abreise |
|---|---|---|
| 1.4.–26.6. | Sa, Mi | Sa, Mi, Di |
| 27.6.–5.9. | nur Sa | nur Sa |
| 6.9.–31.10. | Sa, Mi | Sa, Mi, Di |

Am 16.11.2026 für alle Mi/Sa von April bis Oktober 2027 und jede Dauer
einzeln mit `can_make_reservation` geprüft (Dalmatien und Griechenland,
Ergebnis identisch):

- Die **Abreise zählt mit**: Maßgeblich ist auch die Saison des
  Abreisetags. Start Mi 23.6. geht nur mit 10 Tagen (Abreise Sa 3.7.),
  Start Sa 19.6. nur mit 7 und 14. In der Hauptsaison sind 10 Tage nie
  möglich (Abreise fiele auf Dienstag).
- Letzte mögliche Abreise 30.10., ab 1.11. meldet Planyo „besetzt“.
- Der Kalender im Modul muss deshalb pro Dauer die buchbaren Starttage
  zeigen, nicht nur „Sa/Mi“.
- Der **Preis hängt nur an der Saison des Starttags** (Regeltyp 24).
  14 Tage ab Sa 26.6. kosten durchgehend den Juni-Preis.
- **10 Tage = 10/7 des Wochenpreises minus 15 %** (Regel 97463 „Gewählte
  Mietdauer: 10 Tage“, gewollt). Die Regel greift über die API **nur**,
  wenn die gewählte Dauer mitgeschickt wird: `rental_duration_text=10 Tage`
  (so macht es auch das Planyo-Formular; `rental_time_value=240` allein
  reicht nicht). Deshalb bei `get_rental_price` und `make_reservation`
  **immer** `rental_duration_text=<7|10|14> Tage` mitgeben. Gilt auch für
  alle Termine eines Sammelaufrufs (`start_time_2…`). Auch bei
  `language=EN` den Namen „10 Tage“ schicken: „10 days“ geht, „10 Days“
  erkennt Planyo nicht (kein Abzug, geprüft 06.12.2026). Der Abzug wirkt nur
  auf den Reisepreis, Extras werden danach anteilig addiert. Am 16.11.2026
  mit Extras, Katamaran und einer Testbuchung geprüft (identisch mit dem
  Formular).
- April ist buchbar (Mindestdauer real 7 Tage): Dalmatien 550, Griechenland
  620 p.P./Woche.
- Info-Regeln (Preistyp 11) sperren nicht: 1–3 Personen (`S_CUS_LIMIT`)
  und Katamaran mit 1–5 Personen (`S_CUS_CATLIMIT`) sind buchbar, Planyo
  zeigt nur einen Hinweistext. Das Modul darf dort nicht blockieren.
  Texte: „Die Durchführung des Törns wird bestätigt, sobald mindestens
  4 (Katamaran: 6) Personen gebucht haben.“ / „The trip will be confirmed
  once at least 4 (6) people have booked.“
- Was das Planyo-Formular anzeigt, lässt sich lesend nachstellen:
  POST `…/Plugins/PlanyoFiles/non-planyo-ulap.php` mit `mode=fetch_price`
  (gleiche Felder wie das Formular). Nützlich zum Abgleich API ↔ Formular.

## Griechenland (Ressource 140650)

Preise 2027 p.P./Woche: April 620, Mai 690, Juni 850, Juli 890,
Hochsaison 940, Ende August 890, Anfang September 790, Herbst 750.
Zusätzliche Felder: `rental_prop_Route` (Pflicht; Werte „A1 (ab
Athen/Lavrion in die Kykladen)“, „A2 (ab Athen Richtung Peleponnes)“,
„B (ab Kos in den Dodekanes)“, „C (Ab Corfu/Lefkas in das ionische
Meer)“) und `rental_prop_Geb__hren_Package` (Gebühren-Package, +100
p.P./Woche; der Umlaut wird im Parameternamen zu `__`). Bord-Service 399,
Sprit 50. BBQ-Grill ist für Griechenland nicht buchbar.
Abweichungen geklärt (Manuel, 31.12.2026): Es gilt immer der Planyo-Preis, die Website steht jetzt
auf Comfort 60 und Premium 350. Endreinigung 200 € pro Yacht. Routen A2 und C sind für Einsteiger,
A1 und B eher nicht als erster Törn.

## Grundsatz: keine eigenen Preisregeln

Entscheidung des Users (16.11.2026): Die Website erfindet **keine**
Preisregeln außerhalb von Planyo. Alle Preise, Abzüge und Rabatte kommen
aus dem Preis-Manager bzw. über Planyo-Gutscheine; gebucht wird zu dem
Preis, den Planyo berechnet. `custom_price` in `make_reservation` wird
bewusst nicht verwendet. Der Preis hängt an der Saison des Starttags
(gewollt). Jede Abweichung zwischen Modul und Planyo-Formular ist ein
Fehler im Modul.

## Preise Dalmatien 2027 (p.P., 7 Tage, gemessen mit `get_rental_price`)

Mai 620 · Juni 740 · Juli 840 · 31.7.–14.8. 870 · 21.8.–4.9. 840 ·
Anfang Sept. 780 · ab 22.9. 690. 10 und 14 Tage anteilig (×10/7, ×2).
Mit `rental_duration_text=10 Tage` zusätzlich −15 % (siehe oben). Preis ist
linear in der Personenzahl.

## Formularfelder (`get_form_items`, resource_id 139297)

Als `rental_prop_<name>` an `get_rental_price` / `make_reservation`:

| Feld | Werte | Preiswirkung |
|---|---|---|
| `Yacht_Typ` | `Monohull/Einrumpfyacht`, `Segel-Katamaran` | Katamaran ×1,5 auf alles außer Einzelkabine |
| `Comfort_Package` | `yes` / `no` | 60 EUR p.P. und Woche |
| `Spritpauschale` | `yes` / `no` | 40 EUR p.P. und Woche |
| `Premium_Yacht_Upgrade` | `yes` / `no` | 350 EUR p.P. und Woche |
| `Bord_Service` | `yes` / `no` | 390 EUR p.P. und Woche |
| `Einzelkabine_n_` | 0–5 | 550 EUR je Kabine und Woche |
| `agreement` | `yes` | Pflicht (AGB) |
| `captcha` | beliebig | Pflicht, wird per API aber nicht geprüft |
| `Voucher` | Code | Gutschein |

Checkboxen wirken nur mit `yes` (oder `on`), **nicht** mit `true` oder `1`.

Comfort-Package und Spritpauschale werden zusammengelegt: Comfort-Package
120 EUR p.P. und Woche inkl. Sprit, Spritpauschale als Sperre
(„NICHT VERFÜGBAR“, Preistyp 5). Istrien war live schon so eingestellt.
Am 29.10.2026 in der Sandbox für Dalmatien, Kornaten, Griechenland,
Kabinen-Angebot, Karibik-BVI und Karibik-Grenadinen umgestellt und
geprüft. **Live noch nicht umgestellt.** Achtung Karibik-BVI: Comfort
war dort vorher einmalig 150 EUR p.P., Sprit 50/Woche minus einmalig 20.

Standardfelder, Pflicht: `first_name`, `last_name`, `email`, `address`,
`city`, `zip`, `country` (ISO-2), Telefon (`phone_prefix`,
`phone_number`).

## Zusatzprodukte (`list_additional_products`)

Für Dalmatien freigegeben, pauschal pro Buchung, Anhängen nach der
Buchung mit `set_reservation_products` (`product_<id>=<anzahl>`,
`recalculate_price=true`):

- 25643 SUP (Stand-Up-Paddle), 150 EUR, max. 2
- 25644 BBQ-Grill, 100 EUR, max. 1
- 27901 Törnbesprechung mit Skipper, 100 EUR

## Verfügbarkeit

- Vor dem Absenden `can_make_reservation` aufrufen. Liefert verständliche
  Gründe auf DE/EN (`language=EN`), z. B. falscher Starttag („kann nur
  beginnen am: Mittwoch, Samstag“), zu viele Personen („Nur 13 Einheiten“),
  Mindestdauer, Vergangenheit, max. 548 Tage im Voraus.
- `is_resource_available` liefert `quantity_available` (freie Plätze),
  übersah am 28.10. aber eine (von uns verursachte) Sperre. Für die
  Anzeige im Kalender ok, für die Entscheidung „buchbar“ nicht.
- `get_resource_usage_for_month` (`year`, `month`) funktioniert,
  `get_resource_usage` braucht andere Parameter.

## Buchung (am 29.10.2026 komplett in der Sandbox getestet)

1. `make_reservation` ohne `admin_mode`, mit allen Pflichtfeldern,
   `rental_prop_agreement=yes`, `rental_prop_captcha=<beliebig>`
   (Planyo prüft den Wert per API nicht), `send_notifications` bewusst
   setzen, `refcode` für die Herkunft. Antwort: `reservation_id`,
   `status`, `total_price` (stimmte exakt mit unserer Berechnung) und in
   `user_text` die komplette Planyo-Bestätigungsseite als HTML.
2. Zusatzprodukte: `set_reservation_products` mit `product_<id>=<n>`,
   `recalculate_price=true`. Antwort `new_price`.
3. Freie Plätze sinken sofort (13 → 7 bei 6 Personen).
4. `get_reservation_data`: Status, Preis, Produkte, `ppp_rs`-Token.
5. Links und Beträge über `process_template` mit `reservation_id`
   (Tags aus https://www.planyo.com/faq.php?q=204):
   - `$(online_payment_amount)` Anzahlung (25 %)
   - `$(payment_form_url:$(online_payment_amount))` Link zur Planyo-
     Zahlungsseite für die Anzahlung, `$(payment_form_url_outstanding)`
     für den Restbetrag
   - `$(details_url)`, `$(cancel_url)`, `$(amount_outstanding)`
6. Bestätigen/Stornieren: `do_reservation_action` mit `action=Confirm`
   bzw. `Cancel`, `is_quiet=true` unterdrückt Mails.

`get_reservation_payment_amount` meldete „Reservation not found“,
`list_reservation_payments` funktioniert.

Status-Bits (`$(status_code)`, prüfen mit `$(has_status:x)`):
1 = reserviert, 2 = (gesetzt mit der Bestätigung), 4 = bestätigt,
8 = vom Admin storniert, 128 = Konflikt. Beobachtet: neu 1, bestätigt 7,
storniert 11.

## Bezahlung

Stripe Checkout über Planyo (`payment-stripe-checkout-init.php`).
Planyo schlägt 2 % für Online-Zahlung auf (`online_payment_surcharge`).
Nach der Zahlung führt Stripe auf eine Planyo-Seite zurück
(`success_url` ist signiert, nicht änderbar). Alternativ Überweisung
nach Rechnung.

## Gutscheine

`rental_prop_Voucher=<code>` in `get_rental_price` prüft den Code sofort
(ungültig: Fehlercode 3 mit Klartextmeldung). Gutscheine verwalten:
`list_vouchers`.

## Trusted Shops

Shop-ID `X8C58FF076608DD16CD36F796D67C0862` (öffentlich, steht auch in
`index.html`). Die Planyo-Bestätigungsseite enthält bei Status genau 1
oder 4 einen versteckten Block für die Bewertungseinladung:

```html
<div id="trustedShopsCheckout" style="display: none;">
  <span id="tsCheckoutOrderNr">…</span>
  <span id="tsCheckoutBuyerEmail">…</span>
  <span id="tsCheckoutOrderAmount">…</span>
  <span id="tsCheckoutOrderCurrency">EUR</span>
  <span id="tsCheckoutOrderPaymentType">…</span>
  <span id="tsCheckoutOrderEstDeliveryDate">…</span>
</div>
```

Für die neue Bestätigungsseite übernehmen. Im Test bestätigt:

- Planyo füllt `EstDeliveryDate` mit `12.06.2027`. Trusted Shops erwartet
  `YYYY-MM-DD`; auf unserer Seite korrekt formatieren.
- `OrderAmount` ist der Preis vor Zusatzprodukten (5590 statt 5840).
  Auf unserer Seite den Endpreis nach `set_reservation_products` nehmen.
- Die Bedingung „Status genau 1 oder 4“ trifft nur direkt nach der
  Buchung zu (Status 1); bestätigte Buchungen haben 7.
- Das Trustbadge-Skript ist in der SPA schon geladen und muss den Block
  nach der Buchung neu erkennen (in der Umsetzung lösen).

## Offen

- Webhooks (`add_notification_callback`) für Mail ans Büro und Tracking.
