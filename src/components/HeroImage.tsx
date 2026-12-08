import type { CSSProperties } from 'react'

/**
 * Hero-/Header-Bild nach dem Muster der /segelurlaub/-Hero: srcset (800 w / volle Breite), sizes="100vw",
 * fetchpriority="high" und feste Breite/Hoehe (kein Layout Shift). Pro Seite genau EIN Bild mit priority (das LCP-Bild),
 * nie loading="lazy" am LCP-Bild. Die kleine Fassung wird aus dem Dateinamen abgeleitet (`-1600.webp` -> `-800.webp`),
 * die Dateien erzeugt scripts/optimize-images.cjs.
 */
type Props = {
  /** Grosse Fassung, z. B. /images/kabinen/kornaten-bucht-1600.webp */
  src: string
  alt: string
  /** Pixelmasse der grossen Fassung (fuer das Seitenverhaeltnis) */
  width: number
  height: number
  /** Breite der grossen Fassung fuer srcset (Standard: width) */
  srcWidth?: number
  /** Kleine Fassung; Standard: `-1600.webp` im Dateinamen durch `-800.webp` ersetzt, sonst kein srcset */
  srcSmall?: string
  objectPosition?: string
  /** true (Standard) = fetchpriority high, das LCP-Bild der Seite */
  priority?: boolean
  style?: CSSProperties
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void
}

export default function HeroImage({ src, alt, width, height, srcWidth, srcSmall, objectPosition, priority = true, style, onError }: Props) {
  const small = srcSmall ?? (/-1600\.webp$/.test(src) ? src.replace(/-1600\.webp$/, '-800.webp') : undefined)
  return (
    <img
      src={src}
      srcSet={small ? `${small} 800w, ${src} ${srcWidth ?? width}w` : undefined}
      sizes={small ? '100vw' : undefined}
      alt={alt}
      width={width}
      height={height}
      fetchPriority={priority ? 'high' : undefined}
      loading={priority ? undefined : 'lazy'}
      decoding="async"
      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition, ...style }}
      onError={onError}
    />
  )
}
