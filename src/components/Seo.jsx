import { Head } from 'vite-react-ssg'
import { mediaUrl } from '../api'
import { useSite } from '../SiteContext'
import { absUrl } from '../utils/seoSchema'

function clampText(text, max) {
  const clean = (text || '').replace(/\s+/g, ' ').trim()
  if (!clean || clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

/**
 * Komponen SEO reusable untuk title, meta description, canonical, hreflang,
 * Open Graph, Twitter Card, JSON-LD, preload gambar LCP, dan kontrol robots.
 */
export default function Seo({
  title,
  description,
  path = '/',
  image,
  type = 'website',
  jsonLd = null,
  noindex = false,
  preloadImage = null,
}) {
  const { site, lang } = useSite() || {}
  const brand = site?.brand_name || 'Rudi Tour Guide Borneo'
  const rawTitle = title || `${brand} - Paket Wisata Borneo`
  const finalTitle = clampText(rawTitle, 60)
  const rawDesc =
    description ||
    site?.meta_description ||
    'Paket wisata Borneo, open trip & private tour Kalimantan bersama pemandu lokal.'
  const finalDesc = clampText(rawDesc, 155)
  const canonical = absUrl(path)
  const ogImage = absUrl(image || site?.og_image || site?.hero_image || '/icon-512.png')
  const schemas = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).filter(Boolean)

  return (
    <Head>
      <html lang={lang === 'en' ? 'en' : 'id'} />
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <link rel="canonical" href={canonical} />

      {/* Hreflang untuk versi Bahasa Indonesia & Inggris */}
      {!noindex && (
        <>
          <link rel="alternate" hrefLang="id" href={canonical} />
          <link rel="alternate" hrefLang="en" href={`${canonical}${canonical.includes('?') ? '&' : '?'}lang=en`} />
          <link rel="alternate" hrefLang="x-default" href={canonical} />
        </>
      )}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={brand} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content={lang === 'en' ? 'en_US' : 'id_ID'} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      <meta name="twitter:image" content={ogImage} />

      {/* Preload Hero / LCP Image bila disediakan */}
      {preloadImage && (
        <link rel="preload" as="image" href={mediaUrl(preloadImage)} fetchPriority="high" />
      )}

      {/* Structured Data (JSON-LD) */}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Head>
  )
}
