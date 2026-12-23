// Handverlesene Fotos je Paket fuer das Produkt-Schema (image-Array, siehe lib/productSchema.ts). Die Hero-Bilder der
// Pakete sind Panoramen (z. B. 3218x703) und taugen nicht fuer Zuschnitte in 16:9, 4:3 und 1:1. Deshalb hier Fotos mit
// mindestens 1200 px Breite; das ERSTE zusaetzlich mit mindestens ~1100 px Hoehe (1:1). Gilt fuer DE und EN gleichermassen.
// scripts/check-schema.cjs prueft, dass die Dateien existieren und gross genug sind.
export const PACKAGE_SCHEMA_IMAGES: Record<string, string[]> = {
  dalmatien: [
    '/images/packages/dalmatien/gallery/Split 1.webp',
    '/images/packages/dalmatien/gallery/WP_20150818_003.webp',
    '/images/packages/dalmatien/gallery/milna.jpg',
  ],
  'karibik-bvi': [
    '/images/packages/Karibik-BVI/gallery/relaxing-auf-sandy-cay-bei-yacht-urlaub (2).jpg',
    '/images/packages/Karibik-BVI/gallery/DSC_1149_279.webp',
    '/images/packages/Karibik-BVI/gallery/the baths.jpg',
  ],
  griechenland: [
    '/images/packages/Griechenland/gallery/Naxos Beach.jpg',
    '/images/packages/Griechenland/gallery/hydra.jpg',
    '/images/packages/Griechenland/gallery/20181008_184812.webp',
  ],
  'karibik-grenadinen': [
    '/images/packages/Karibik-Grenadinen/gallery/Tobago.webp',
    '/images/packages/Karibik-Grenadinen/gallery/sundowner.webp',
    '/images/packages/Karibik-Grenadinen/gallery/Kat_overfly.webp',
  ],
  kornaten: [
    '/images/packages/Kornaten/gallery/image (99).jpg',
    '/images/packages/Kornaten/gallery/20180909_131842.webp',
    '/images/packages/Kornaten/gallery/image (6).jpg',
  ],
  istrien: [
    '/images/packages/Istrien/gallery/sophie.webp',
    '/images/packages/Istrien/gallery/image (102).jpg',
    '/images/packages/Istrien/gallery/mali-losinj-2295423_1920.jpg',
  ],
}
