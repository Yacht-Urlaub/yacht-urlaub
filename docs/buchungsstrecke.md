# Eigene Buchungsstrecke (Block 1, Pilot Dalmatien)

Ersetzt auf ausgewählten Package-Seiten das Planyo-Iframe durch eine eigene
Strecke in 4 Schritten plus Bestätigungsseite. Alle Preise, Verfügbarkeiten
und Regeln kommen aus Planyo; auf der Website ist nichts davon fest hinterlegt.
Sicherheitsregeln für Planyo: siehe `CLAUDE.md` und `docs/planyo.md`.

## Bausteine

| Datei | Aufgabe |
| --- | --- |
| `src/components/Buchungsstrecke.tsx` | Oberfläche (DE/EN, mobil zuerst), Schritte Termin → Yacht & Extras → Kontakt → Prüfen → Bestätigung |
| `src/lib/planyo.ts` | Aufrufe der Functions aus dem Browser (`ladeKalender`, `ladePreis`, `buche`, `abPreis`) |
| `netlify/functions/planyo-kalender.mjs` | Buchbare Starttage je Dauer mit Preis p.P., Plätze, Anzahlung, Zusatzprodukte (CDN-Cache 10 min) |
| `netlify/functions/planyo-preis.mjs` | Gesamtpreis der Auswahl und Preiswirkung jeder Option; `nur=reise` für Schritt 1 |
| `netlify/functions/planyo-buchen.mjs` | Prüfen, reCAPTCHA, Sperre gegen doppeltes Absenden, Buchung anlegen, Zahlungslink |
| `netlify/functions/planyo-webhook.mjs` | Ereignisse von Planyo (Buchung, Zahlung, Storno) → Mail ans Büro + Ereignisspeicher |
| `netlify/lib/packages.mjs` | **Welche Packages direkt buchbar sind** (Ressource, Extras, Zusatzprodukte) |
| `netlify/lib/kalender.mjs` | Starttag-Logik aus Planyo-Saisons, Belegung, Mindest-/Höchstdauer, Vorlauf |
| `netlify/lib/auswahl.mjs` | Prüfung der Auswahl, Übersetzung in Planyo-Parameter |

## Ein weiteres Package umstellen (Vorlage)

1. In Planyo (erst Sandbox) Ressource-ID, Formularfelder (`rental_prop_*`)
   und Zusatzprodukte des Packages nachsehen.
2. Eintrag in `netlify/lib/packages.mjs` ergänzen (Schlüssel = `pkg.id` aus
   `src/components/Packages.tsx`).
3. In `src/pages/PackageDetailPage.tsx` die ID in `DIREKTBUCHUNG` aufnehmen.
   Damit springt „Jetzt buchen“ zur Strecke, der „ab“-Preis kommt aus Planyo
   und die Strecke erscheint unter dem Inhalt.
4. Die angebotenen Extras stehen mit Texten (DE + EN) in `EXTRAS` der
   `Buchungsstrecke.tsx`; nur dort aufgeführte Extras erscheinen. Bei
   abweichenden Extras eines Packages diese Liste je Package aufteilen
   (Vorauswahl Comfort-Package beachten).
5. Sandbox-Test: Kalender gegen `can_make_reservation` stichprobenartig,
   Preis jeder Option gegen Planyo, eine Testbuchung über die Oberfläche
   (Testname, `@example.com`, `PLANYO_NOTIFICATIONS=0`), danach sofort stornieren.
6. Snapshot der Seite neu erzeugen (siehe `CLAUDE.md`).

## Umgebungsvariablen (Netlify)

| Variable | Zweck |
| --- | --- |
| `PLANYO_API_KEY` | API-Key (Sandbox: täglich neu, nur vom Kunden einzutragen) |
| `PLANYO_SANDBOX` | `1` = sandbox.planyo.com; auf Live **weglassen** |
| `PLANYO_SITE_ID` | optional, Standard 46954 |
| `PLANYO_HASH_KEY` | nur falls der API-Key einen Hash-Key verlangt |
| `PLANYO_NOTIFICATIONS` | `0` = Planyo schickt bei Testbuchungen keine Kundenmails |
| `PLANYO_WEBHOOK_TOKEN` | Geheimnis in der Webhook-Adresse, mind. 16 Zeichen, zufällig |
| `BUCHUNG_MAIL_TO` | Empfänger der Büro-Mail (sonst `CONTACT_TO`), mehrere mit Komma |
| `WEBHOOK_ALLE` | `1` = Büro-Mail auch für Buchungen aus dem Iframe/Backoffice |
| `RESEND_API_KEY`, `RESEND_FROM`, `RECAPTCHA_*` | wie bei den Formularen |

## Webhooks einrichten

Adresse (je Umgebung):
`https://<host>/.netlify/functions/planyo-webhook?token=<PLANYO_WEBHOOK_TOKEN>&ppp_payload=json`

In Planyo unter Einstellungen → Benachrichtigungen → Notification Callbacks
für diese Ereignisse eintragen: `new_verified_reservation`,
`reservation_confirmed`, `reservation_payment_received`,
`reservation_admin_canceled`, `reservation_user_canceled`,
`reservation_auto_canceled`. Planyo signiert die Aufrufe nicht; die Function
prüft das Token und fragt jede gemeldete Buchung selbst bei Planyo nach.

## Messung

`booking_start`, `booking_step`, `purchase` siehe `docs/analytics.md`.
`purchase` feuert nicht bei Sandbox-Buchungen. Die serverseitige Messung
(bezahlte Anzahlung, Stornos) baut in Block 2 auf dem Ereignisspeicher
`planyo-ereignisse` der Webhook-Function auf.

## Bekannte Grenzen

- Nach der Stripe-Zahlung landet der Kunde auf einer Planyo-Seite: Planyo
  signiert die Rücksprungadresse, sie lässt sich nicht auf die Website legen.
- `rental_duration_text` immer „N Tage“ schicken, auch auf Englisch
  („10 Days“ ignoriert Planyo, dann fehlt der 10-Tage-Abzug).
- Trusted Shops: Ist die Bewertungseinladung zusätzlich in Planyo aktiv,
  kommen zwei Einladungen. Für direkt buchbare Packages dort abschalten.

## Schutzmechanismen (nach Code-Prüfung 06.12.2026)

- **Doppelbuchung:** Jede Buchung trägt eine Kennung aus dem Browser. Die
  Buchungsnummer wird sofort nach `make_reservation` gespeichert; eine
  Wiederholung bekommt dieselbe Buchung zurück. Antwortet Planyo beim Anlegen
  nicht (Zeitüberschreitung/Netz), bleibt die Kennung gesperrt, der Kunde wird
  gebeten, nicht erneut zu buchen, und das Büro bekommt eine Mail
  „BITTE PRÜFEN“ mit den Kontaktdaten.
- **Extras:** Eine Option wird nur ausgeblendet, wenn Planyo sie ausdrücklich
  ablehnt. Gewählte Extras werden nie automatisch entfernt.
- **Preisabfrage:** je IP höchstens 150 Abfragen bzw. 8 verschiedene
  Gutscheincodes in 10 Minuten (je Function-Instanz), schützt das
  Planyo-Kontingent und gegen das Durchprobieren von Gutscheinen.
- **Webhook:** Ein Ereignis gilt erst als erledigt, wenn die Büro-Mail
  verschickt ist; sonst antwortet die Function mit 503 und Planyo wiederholt.
- **Personen:** höchstens so viele, wie am gewählten Termin frei sind.
- **Anzahlung** wird vor der Buchung nur als Vorschau angezeigt (Prozentsatz
  aus Planyo); verbindlich ist der Betrag, den Planyo nach der Buchung liefert.
- **Spamschutz auf der Vorschau:** Der Host `*.netlify.app` ist bei reCAPTCHA nicht eingetragen. Nur dort und nur mit
  `PLANYO_SANDBOX=1` wird die Prüfung in `planyo-buchen` protokolliert statt erzwungen. Auf den Live-Domains gilt `RECAPTCHA_MODE`.
- **Englisch auf der Vorschau:** `?sprache=en` bzw. der EN-Knopf bleibt auf dem Vorschau-Host (`vorschauEnglisch()` in `src/i18n.ts`).
