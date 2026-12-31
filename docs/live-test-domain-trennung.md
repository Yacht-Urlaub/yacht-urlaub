# Live-Test der Domain-Trennung (nach jedem Deploy, der Routen/Redirects betrifft)

Anweisung fuer ein Claude (oder eine Person) mit Netzzugriff auf die Live-Domains, nicht aus der Sandbox.
Nur lesend testen. Antwort auf Deutsch, knapp, als Tabelle „erwartet / gemessen / ok“, am Ende Liste der Abweichungen.
Hintergrund: `public/_redirects` (generiert, siehe CLAUDE.md „Domain-Trennung“), Simulator `scripts/check-redirects.cjs`.

**Vorbereitung:** Deploy von `main` muss fertig sein. `https://www.yacht-holiday.net/yachtmodelle/lagoon-47/` muss 301
liefern; kommt 200, Deploy/CDN-Cache noch alt: 5 Minuten warten, dann erst Abweichungen melden.

**Methode:** `curl -sI <url>` ohne Redirects zu folgen (Status + `Location`), danach `curl -sIL` fuer den Endstatus.
Hoechstens ein Hop, keine Ketten.

## 1. Deutsche Pfade auf der EN-Domain: 301 auf die EN-Seite, Endstatus 200

| URL (www.yacht-holiday.net) | erwartetes Ziel |
|---|---|
| `/yachtmodelle/lagoon-47/` | `/yacht-models/lagoon-47/` |
| `/yachtmodelle/bavaria-voyager-45/` | `/yacht-models/bavaria-voyager-45/` |
| `/yachtmodelle/lagoon-51/` | `/yacht-models/lagoon-51/` |
| `/destinationen/kroatien/` | `/destinations/croatia/` |
| `/destinationen/seychellen/` | `/destinations/seychelles/` |
| `/destinationen/kanaren/` | `/destinations/canaries/` |
| `/destinationen/tuerkei/` | `/destinations/turkey/` |
| `/reisebuero/` | `/contact/travel-agencies/` |
| `/yachten/` | `/yachts/` |
| `/segelurlaub/` | `/sailing-holiday/` |
| `/toerns/porto-heli/` | `/cruises/porto-heli/` |
| `/packages/istrien/` | `https://www.yacht-urlaub.net/packages/istrien/` (kein EN-Gegenstueck) |

## 2. Englische Pfade auf der DE-Domain: 301 auf yacht-holiday.net, Endstatus 200

- `https://www.yacht-urlaub.net/yacht-models/` -> `https://www.yacht-holiday.net/yacht-models/`
- `https://www.yacht-urlaub.net/destinations/croatia/` -> `https://www.yacht-holiday.net/destinations/croatia/`
- `https://www.yacht-urlaub.net/yachts/` -> `https://www.yacht-holiday.net/yachts/`

## 3. Unbekannte Pfade: echter 404

`https://www.yacht-holiday.net/zufallspfad-xyz/`, `https://www.yacht-urlaub.net/zufallspfad-xyz/` und
`https://www.yacht-holiday.net/yachtmodelle/gibt-es-nicht/` muessen Status **404** liefern (nicht 200, nicht 301);
Body ist die statische 404-Seite: auf yacht-urlaub.net `lang="de"`, H1 „Diese Seite gibt es nicht mehr“, Title
„Seite nicht gefunden | Yacht-Urlaub“; auf yacht-holiday.net `lang="en"`, H1 „This page does not exist“, Title
„Page not found | Yacht-Holiday“, Link auf `https://www.yacht-holiday.net/` (Quelle `public/__en/404.html`, host-gebundene
404-Regel in `netlify.toml`).

## 4. Regression: muss weiter 200 sein

- DE: `/`, `/yachtmodelle/lagoon-47/`, `/destinationen/kroatien/`, `/yachten/`, `/faq/`, `/yoga/`.
- EN: `/`, `/yacht-models/lagoon-47/`, `/destinations/croatia/`, `/yachts/`, `/faq/`, `/yoga/`.
- EN `/faq/` und `/yoga/` haben `<html lang="en">`, DE `lang="de"`.
- `https://yacht-holiday.net/` (Apex) -> 301 auf `https://www.yacht-holiday.net/`.
- `/sitemap.xml`, `/sitemap-en.xml`, `/sitemap-images.xml`, `/sitemap-images-en.xml` jeweils auf der passenden Domain: 200.

## 5. Alte Tab-URLs

- `https://www.yacht-urlaub.net/yachten/segelyacht-monohull/` -> 301 nach `/yachten/#monohull`.
- `https://www.yacht-holiday.net/yachts/sailing-yacht-monohull/` -> 301 nach `/yachts/#monohull`.
- `Location` ist bei diesen Tab-Weiterleitungen absolut (`https://www.…/yachten/#monohull`).
- Alle vier Tabs (`#monohull`, `#katamaran`, `#motoryacht`, `#motorkat`) auf beiden Domains: Ueberschrift, Breadcrumb im
  Fliesstext, Ausstattungslisten, Bildunterschriften und alt-Texte ausschliesslich in der Sprache der Domain.
- `https://www.yacht-urlaub.net/yachten/?tab=katamaran` -> 200, Canonical im HTML ohne `?tab=`.
- Im Browser (Playwright) `/yachten/#katamaran` bzw. `/yachts/#katamaran` oeffnen: Tab „Katamaran“ aktiv; ebenso `#motoryacht`, `#motorkat`.

## 6. SPA-404 im Browser

Clientseitig ins Leere navigieren, auch auf unbekannte Slugs von Detailseiten (`/yacht-models/gibt-es-nicht/`,
`/yachtmodelle/gibt-es-nicht/`, `/destinations/gibt-es-nicht/`, `/cruises/gibt-es-nicht/`): die URL bleibt unveraendert
(kein Sprung auf `/en/...` oder die Uebersicht). Erwartet:  „Diese Seite gibt es nicht“ (DE) bzw. „This page does not exist“ (EN)
und `<meta name="robots" content="noindex, follow">`, nicht die Startseite.

## 7. Gerenderte Meta-Daten (Stichprobe, DE und EN)

Je Domain 3 Seiten (z. B. `/`, `lagoon-47`, eine Destination): genau ein `<title>`, genau eine `meta description`,
`rel="canonical"` auf eigene Domain und URL, `hreflang`-Paare zeigen auf die jeweils andere Domain.

## Abschluss

Jede Abweichung mit URL, erwartet, gemessen. Unterscheiden: Regelproblem (Redirect fehlt/falsch) oder Cache-Effekt
(nach 10 Minuten erneut messen).

## Search Console (manuell)

1. yacht-holiday.net, Bericht „Seiten“: Gruppe „Alternative Seite mit richtigem kanonischen Tag“ / „Duplikat“ -> „Validierung starten“.
2. URL-Pruefung live fuer 2–3 Beispiele (`/yachtmodelle/lagoon-47/`, `/destinationen/kroatien/`): erwartet Weiterleitung auf die EN-Seite.
3. 1–2 Wochen warten; Google crawlt alte URLs nur schrittweise neu.
