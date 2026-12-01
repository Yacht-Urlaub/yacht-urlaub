# SEO-, AEO- und GEO-Standard für yacht-urlaub.net / yacht-holiday.net

**Stand: 1. Dezember 2026 · nächste Prüfung: spätestens 15. Dezember 2026 (alle 2 Wochen, siehe unten).**

Gilt für jede neue oder geänderte Seite, jeden Text und jedes Bild. Ergänzt die Regeln in `CLAUDE.md`
(Snapshot-Ablauf, beide Domains prüfen). Der Standard ist bewusst kurz und belegt; Marketing-Floskeln, die
niemand prüfen kann, stehen hier nicht.

## 1. Was heute belegt ist (Quellen)

| Thema | Aussage | Quelle (Stand) |
| --- | --- | --- |
| KI-Funktionen in Google (AI Overviews, AI Mode) | Keine Spezialoptimierung nötig. Die Seite muss indexiert und mit Snippet anzeigbar sein. Text muss als Text vorliegen, strukturierte Daten müssen zum sichtbaren Text passen. | developers.google.com/search/docs/appearance/ai-features (zuletzt aktualisiert 10.12.2025, unverändert) |
| Leitfaden „Optimizing for generative AI features“ | Eigener Blickwinkel, Inhalte jenseits des Allgemeinwissens, gute Gliederung, semantisches HTML (Lesbarkeit für Menschen vor perfektem Code), gute Seitenerfahrung, hochwertige Bilder/Videos, doppelte Inhalte vermeiden. **Nicht nötig:** llms.txt, Markdown-Kopien, „Chunking“, Umschreiben für KI, künstliche Erwähnungen, Spezial-Schema; strukturierte Daten sind für KI-Suche nicht erforderlich, bleiben aber für Rich Results sinnvoll. Ergänzt (Seite jetzt vom 01.12.2026): Sichtbarkeit in KI-Funktionen mit der Search Console messen, „agentische“ Erlebnisse (Browser-Agenten lesen Screenshot, DOM und Accessibility-Tree; Leitfaden für agentenfreundliche Websites; Protokolle wie UCP im Entstehen), Merchant-Center-Feeds und Business Profile für Produkt-/Lokaldaten. | developers.google.com/search/docs/fundamentals/ai-optimization-guide (zuletzt aktualisiert 01.12.2026; Vorstand 10.07.2026) |
| Strukturierte Daten | Unterstützt: u. a. Breadcrumb, Organization, Product, Review-Snippet, Video, Local Business. FAQ taucht in der Tabelle nicht mehr auf; „Vacation rental“ ist für Unterkünfte, nicht für Yachtcharter. | developers.google.com/search/docs/appearance/structured-data/search-gallery (zuletzt aktualisiert 16.10.2026) |
| Bilder | Alt-Text ist das wichtigste Metadatum; sprechende Dateinamen; WebP und AVIF werden unterstützt; `<picture>`/`srcset` mit Fallback-`src`; unterstützte Formate laut Seite: BMP, GIF, JPEG, PNG, WebP, SVG, AVIF; Dateiendung soll zum Typ passen. | developers.google.com/search/docs/appearance/google-images (zuletzt aktualisiert 02.03.2026, unverändert) |
| Andere KI-Suchen (ChatGPT, Perplexity, Claude) | Lesen meist nur das ausgelieferte HTML (kein JavaScript). Crawler dürfen nicht blockiert sein (Namen laut Herstellerseiten, siehe Regel 9). Wirksam laut Studien: direkte Antwort in den ersten Sätzen, konkrete Zahlen, eigene Daten, kurze Absätze unter klaren Überschriften. Kein Effekt belegt: FAQ-/Schema-Blöcke allein, llms.txt. | GEO-Studien 2024–2026 (u. a. Aggarwal et al., arXiv 2311.09735; Sammelauswertungen 2026) – Wirkung je Engine unterschiedlich. Neu (Preprints, Nov. 2026): Zitierlisten sind je Abfrage sehr instabil (arXiv 2611.36697: Übereinstimmung der zitierten Domains zwischen zwei Abfragen ca. 0,30, 66 % der Varianz innerhalb derselben Sitzung), Einzelmessungen sind also kaum belastbar; Robots.txt-Studie (arXiv 2611.36714, 569 Start-up-Seiten, Stand 07.10.2026): nur 0,5 % sperren KI-Suchcrawler, nicht übertragbar auf andere Branchen |

## 2. Regeln für Seiten

1. **Rohes HTML liefert den Inhalt.** Jede Seite wird als Snapshot vorgerendert (`scripts/prerender.cjs`, siehe `CLAUDE.md`). Prüfen: `curl`/Snapshot enthält H1, Haupttext, Fakten, FAQ.
2. **Title (≤ 60 Zeichen) und Description (100–158 Zeichen) je Seite einzigartig**, mit dem Suchbegriff am Anfang („<Modell> chartern“), den wichtigsten Fakten und einem klaren nächsten Schritt. Nie dieselbe Description für mehrere Seiten. Auf beiden Domains die gerenderten Meta-Tags prüfen.
3. **Eine H1 pro Seite**, Hierarchie ohne Sprünge (H1 → H2 → H3). Überschriften als Fragen oder Nutzenversprechen, die den Suchbegriff natürlich enthalten.
4. **Antwort zuerst.** Jeder Abschnitt beantwortet die Frage in den ersten ein bis zwei Sätzen, Details danach. FAQ-Antworten beginnen mit der Kernaussage.
5. **Nur belegte Fakten.** Zahlen und Eigenschaften aus Werftseite, Datenblatt oder eigener Prüfung; nicht erfinden, keine Superlative ohne Beleg. Wo Angaben fehlen: Bereich oder „je nach Yacht“ statt Raten.
6. **Eigener Mehrwert vor Wiederholung:** Das haben nur wir: Einordnung für Crews („Ist die Yacht das Richtige für Sie?“), Charter-Praxis, Vergleich ähnlicher Modelle, Beratung. Herstellertexte nicht abschreiben.
7. **Strukturierte Daten** (JSON-LD): BreadcrumbList auf allen Unterseiten; `WebPage`/`CollectionPage` mit `ItemList` für Übersichten; `FAQPage` nur für echte, sichtbare FAQ (für Verständlichkeit, nicht für Rich Results); `Product`/`Offer` nur bei sichtbarem Preis. Inhalte müssen mit dem sichtbaren Text übereinstimmen. Kein erfundenes Review-/Rating-Markup.
8. **Interne Links** mit sprechendem Ankertext; jede neue Seite von mindestens einer thematisch passenden Seite verlinken und in die Sitemap aufnehmen (`lastmod` pflegt `scripts/update-sitemap-lastmod.cjs`).
9. **robots.txt** darf Suchcrawler und KI-Suchcrawler nicht blockieren (aktuell: alles erlaubt, nur aggressive SEO-Tools gesperrt). Bei CDN-/Hosting-Änderungen prüfen, dass Googlebot, OAI-SearchBot, PerplexityBot und Claude-SearchBot ankommen. Namen laut Herstellerseiten (Stand 01.12.2026): OpenAI – `OAI-SearchBot/1.4` (ChatGPT-Suche), `GPTBot/1.4` (Training), `ChatGPT-User/1.0` (vom Nutzer ausgelöst, robots.txt gilt ggf. nicht), `OAI-AdsBot/1.0` (nur für eingereichte Anzeigen); Perplexity – `PerplexityBot` (Suche, nicht für Training), `Perplexity-User` (ignoriert robots.txt in der Regel); Anthropic – `Claude-SearchBot` (Suche), `Claude-User` (nutzerausgelöst), `ClaudeBot` (Training); Google – `Googlebot`, `Google-Extended` (Trainings-/Gemini-Steuerung). Änderungen an robots.txt wirken bei OpenAI nach ca. 24 Stunden. Google kündigte am 30.10.2026 an, 2027 ein gemeinsames KI-Trainings-Signal in robots.txt zu unterstützen (IETF AIPREF); bis dahin keine Änderung nötig.
10. **llms.txt** (`public/llms.txt`) bleibt als günstige Übersicht für KI-Agenten bestehen, wird aber nicht als Rankingfaktor behandelt.
11. **Aktualität:** Veraltete Aussagen und Zahlen entfernen oder datieren (z. B. „Stand November 2026“). Geänderte Inhalte lösen über den Hash in `scripts/sitemap-lastmod.json` ein neues `lastmod` aus.

## 3. Regeln für Bilder

- **Alt-Text** auf jedem inhaltlichen Bild, konkret und je Bild verschieden („Grundriss der Lagoon 42 – Unterdeck: 4 Kabinen“), ohne Keyword-Aufzählung. Rein dekorative oder doppelte Bilder bekommen `alt=""`. Deutsch und Englisch getrennt formulieren, nicht übersetzen lassen.
- **Dateinamen** sprechend und klein geschrieben (`lagoon-42-foto.jpg`). Ersetzte Bilder immer unter neuem Namen ablegen (der Browser-Cache für `/images/*` beträgt 30 Tage).
- **Format und Größe:** WebP für Anzeige (`<picture>` mit JPG-Fallback), `og:image` immer als JPG. Hero 1280 × 720, Karten 640 × 400, Pläne höchstens 1600 px breit. Richtwert: Hero ≤ ca. 120 KB (WebP), Karte ≤ ca. 40 KB.
- **`width`/`height`** an jedem `<img>` (verhindert Layoutsprünge). Das Bild über der Falz (LCP) mit `loading="eager"` und `fetchpriority="high"`, alle anderen `loading="lazy"` und `decoding="async"`.
- **Nichts von Dritten vor Einwilligung/Klick laden** (YouTube/Matterport erst nach Klick, siehe `docs/yachtmodelle.md`).
- **Rechte:** Fotos der Werften nur nach Absprache; Hanse-Fotos nur eigene (Stand: Klärung läuft).

## 4. Regeln für Texte (Marketing)

- **Ansprache** durchgehend „Sie“, konkret, kurze Sätze, Nutzen vor Eigenschaft („Salon und Cockpit auf einer Ebene – so sitzt die ganze Crew zusammen“ statt „großer Salon“).
- **Suchbegriffe natürlich:** „<Modell> chartern“, „Katamaran chartern“, Revier + Yachttyp. Maximal einmal pro Absatz, nie als Aufzählung. Keine Keyword-Listen, keine Text-Varianten nur für KI.
- **Einzigartig pro Seite:** Tagline, Description und „Leben an Bord“ je Modell eigenständig. Keine Satzbausteine, die auf 50 Seiten identisch stehen (Ausnahme: sachliche Standardantworten in der FAQ).
- **Glaubwürdigkeit:** nur belegbare Aussagen; Quellen sichtbar (z. B. Quelle des 3D-Rundgangs); Vertrauenssignale nur, wenn echt (Trusted Shops, Google-Bewertungen).
- **Handlungsaufforderung** je Seite eindeutig („Verfügbarkeit anfragen“).
- **Beide Sprachen, immer (auch bei nachträglichen Änderungen; im Zweifel nachfragen, siehe CLAUDE.md):** Deutsche und englische Fassung getrennt texten; englische Seiten auf `yacht-holiday.net` mit eigener Description, eigenen Alt-Texten und Schema (keine deutschen Reststrings, keine `yacht-urlaub.net`-URLs). `/yachtmodelle` (DE) und `/yacht-models` (EN) teilen Komponenten und Daten, die englischen Texte pflegt `src/data/yachtModels.en.json`, siehe `docs/yachtmodelle.md`.

## 5. Messen

Google Search Console (Leistung, Seitenindexierung, **Generative-AI-Leistungsbericht** und Insights-Bericht, seit 03.06.2026 verfügbar; Impression-Anteil je Themengruppe) und Bing Webmaster Tools (AI Performance seit Februar 2026, „Topics Portfolio“ als Beta seit 13.10.2026) auswerten; Suchanfragen je Modell prüfen; Stichproben mit echten Kundenfragen in ChatGPT, Perplexity und Google („Welchen Katamaran für 8 Personen in Kroatien chartern?“) und notieren, ob und womit wir genannt werden. Stichproben mehrfach wiederholen (mindestens 3 Abfragen je Frage, an verschiedenen Tagen) und nur Häufigkeiten vergleichen: Einzelabfragen sind laut Messstudie (arXiv 2611.36697, Preprint, Juli-2026-Daten) sehr schwankend.

## 6. Prüfrhythmus: alle zwei Wochen

Ein geplanter Auftrag („SEO/AEO/GEO-Standard prüfen“) läuft am 1. und 15. jedes Monats und

1. liest die oben genannten Google-Seiten und die Änderungsprotokolle (Search Central Blog, Search Status Dashboard) erneut,
2. sucht nach neuen belastbaren Aussagen zu KI-Suche/GEO (nur Quellen mit Daten, keine reinen Anbieter-Behauptungen),
3. gleicht das mit diesem Dokument ab und aktualisiert Stand-Datum und Regeln, wenn sich etwas geändert hat,
4. meldet das Ergebnis kurz („unverändert“ oder „Änderungen: …“). Änderungen an Seiten erfolgen nie ohne Auftrag.

Beim Arbeiten an Seiten gilt: Ist das Stand-Datum oben älter als 14 Tage, zuerst diese Prüfung nachholen.

## 7. Prüfprotokoll

- **01.12.2026:** Google-Leitfaden zu KI-Funktionen und Strukturierte-Daten-Galerie inhaltlich im Wesentlichen wie im Dokument; Leitfaden „Optimizing for generative AI“ am 01.12.2026 neu aktualisiert (Search-Console-Messung, agentische Erlebnisse, Merchant/Business Profile); Crawler-Namen von OpenAI, Perplexity und Anthropic in Regel 9 ergänzt (Claude-SearchBot/Claude-User, ChatGPT-User, Perplexity-User). Keine Search-Central-Blogposts vom 17.11. bis 01.12.2026 (letzter: 16.11.2026); Search Status Dashboard: **„December 2026 core update“** am 24.11.2026 vorangekündigt, Ausrollen im Dezember 2026 – Schwankungen in Ranking und Messung im Dezember nicht vorschnell deuten. Bing-Webmaster-Blog: nichts Neues seit 13.10.2026. Keine Änderung an Seiten, Texten oder Bildern der Website veranlasst.
