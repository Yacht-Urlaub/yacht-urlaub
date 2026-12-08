# Performance (Stand 08.12.2026)

Ergebnis des PageSpeed-Briefings v2 (Blöcke P0 bis P7). Messmethode und Werte stehen im Pull Request #105.

## Messen

Lighthouse (mobil: Moto G Power, simuliertes langsames 4G) gegen den Produktions-Build, nicht gegen `vite dev`:
`npm run build`, `dist/` mit einem Static-Server (gzip/brotli) ausliefern, `lighthouse <url> --only-categories=performance`.
Wichtig: Die Snapshots aus `public/` gelangen erst mit dem **nächsten** `npm run build` nach `dist/`. Nach dem Prerender
also noch einmal bauen, bevor gemessen wird. Drittanbieter-Hosts (gtag, Trusted Shops) sind in der Sandbox gesperrt; deren
Anteil fehlt dann in der Messung. Die Werte schwanken um ±5 Punkte, bei LCP bis ±1 s, immer mehrfach messen.

## Regeln

- **Bilder:** Neue Bilder nur als WebP in passender Größe. Skript `scripts/optimize-images.cjs` (sharp, nicht im Projekt
  installiert, siehe Kopfkommentar) erzeugt aus den Originalen `*-800.webp`/`*-1600.webp` usw.; neue Einträge in `JOBS`
  ergänzen. Originale bleiben liegen, nur der Verweis im Code zeigt auf die neue Datei. Dateinamen ohne Leerzeichen.
- **Hero/Header:** Komponente `src/components/HeroImage.tsx` (srcset 800/1600, `sizes="100vw"`, `fetchpriority="high"`,
  feste Maße). Pro Seite genau **ein** Bild mit `priority`, das LCP-Bild nie `loading="lazy"`. `og:image` und Schema bleiben
  JPG (`heroImg`/`headerImg`/`ogImg`), WebP nur für die Anzeige (`heroWebp`/`headerWebp`/`heroSet`).
- **Caching:** Nur in `netlify.toml` (`public/_headers` enthält nur Sicherheits-Header). Dateien mit Größe im Namen
  (`*-800/1140/1200/1300/1600.webp`, `header-hq-720.mp4`) sind `immutable` (ein Jahr): **nie unter gleichem Namen ersetzen**,
  immer neuer Name und Verweis ändern.
- **Schrift:** `DM Sans Fallback` (Arial mit angepassten Metriken, `src/index.css`) steht in jeder `font-family`-Angabe hinter
  DM Sans. Neue Schriftangaben immer `'DM Sans', 'DM Sans Fallback', sans-serif`.
- **Animationen:** `framer-motion` nur über `m` (nicht `motion`) importieren; `LazyMotion strict` in `src/main.tsx` meldet
  sonst einen Fehler. Nur Animationen/Gesten/Exit (`domAnimation`), kein `drag`/`layout`.
- **Cookie-Banner:** CSS-Transition, erscheint nach `load`. Nicht wieder mit framer-motion bauen.
- **Skripte von Dritten:** `gtag.js` und Trusted Shops erst nach `load`/Interaktion (`index.html`). Die vom Loader eingefügten
  Tags dürfen nicht in die Snapshots (Bereinigung in `scripts/prerender.cjs`).
- **Große Dateien:** Nichts über 1 MB nach `public/`, das nicht verwendet wird. Ungenutztes gehört nach
  `archive/unused-media/` (wird nicht ausgeliefert).

## SEO-Tags im Head

Die Snapshots tragen die SEO-Tags mit `data-static-seo`; `SEO.tsx` entfernt sie, sobald die eigenen Tags (React 19) im Head
stehen. Dadurch gibt es nach dem Rendern jeden Tag genau einmal. Prüfen: nach dem Laden mit JS `document.querySelectorAll
('link[rel=canonical]').length` muss 1 sein.
