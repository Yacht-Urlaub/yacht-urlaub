# Archiv: nicht ausgelieferte Medien

Hier liegen Dateien aus `public/`, die im Code nirgends referenziert sind (alte WebM/MP4-Varianten, Originalfotos in
Kamera-Auflösung, Messe-Bilder, das frühere Header-Video `header-opt.mp4`/`header.webm`). Sie wurden am 08.12.2026 aus
`public/` hierher verschoben (Pfad unterhalb bleibt gleich), damit sie nicht mehr nach `dist/` kopiert und ausgeliefert
werden (rund 400 MB weniger pro Deploy). Der Ordner liegt außerhalb von `public/`, wird also nicht veröffentlicht.

Wieder verwenden: Datei zurück nach `public/<gleicher Pfad>` verschieben, bei Bildern vorher mit
`scripts/optimize-images.cjs` eine WebP-Fassung erzeugen (siehe `docs/performance.md`).
