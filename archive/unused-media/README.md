# Archiv: nicht ausgelieferte Medien

Hier liegen Dateien aus `public/`, die im Code nirgends referenziert sind (alte WebM/MP4-Varianten, Originalfotos in
Kamera-Auflösung, Messe-Bilder, die nie geladene `header.webm` (ein anderes Video als das der Startseite)). Sie wurden am 08.12.2026 aus
`public/` hierher verschoben (Pfad unterhalb bleibt gleich), damit sie nicht mehr nach `dist/` kopiert und ausgeliefert
werden (rund 400 MB weniger pro Deploy). Der Ordner liegt außerhalb von `public/`, wird also nicht veröffentlicht.

Wieder verwenden: Datei zurück nach `public/<gleicher Pfad>` verschieben, bei Bildern vorher mit
`scripts/optimize-images.cjs` eine WebP-Fassung erzeugen (siehe `docs/performance.md`).

Hinweis Startseiten-Video: Bis 09.12.2026 lief auf der Startseite das Kroatien-Video (Rovinj, 37 s, 720p) als `header-kroatien-720.mp4` (Poster `images/hero/hero-poster-1600.webp` und `hero-poster-mobile.webp`, liegen noch in `public/`).
Zurückholen: Datei nach `public/` verschieben (mit neuem Namen wegen `immutable`-Cache), in `src/components/Hero.tsx` `<source>` und Poster zurückstellen, `netlify.toml` anpassen.
