import { API_BASE } from '../api'

// TODO: Ganti fallback URL dengan domain produksi asli atau set VITE_SITE_URL di environment.
export const SITE_URL = (import.meta.env?.VITE_SITE_URL || 'https://ruditourguide.com').replace(/\/+$/, '')

export function absUrl(pathOrUrl = '/') {
  if (!pathOrUrl) return `${SITE_URL}/`
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  if (normalized.startsWith('/media/') && API_BASE) {
    return `${API_BASE}${normalized}`
  }
  return `${SITE_URL}${normalized}`
}

function sameAsList(site) {
  return [
    site?.facebook_url,
    site?.instagram_url,
    site?.tripadvisor_url,
    site?.google_review_url,
  ].filter(Boolean)
}

export function buildHomeSchemas(site) {
  const name = site?.brand_name || 'Rudi Tour Guide Borneo'
  const logo = absUrl('/icon-512.png')
  const image = absUrl(site?.og_image || site?.hero_image || '/icon-512.png')
  const telephone = site?.whatsapp_number ? `+${site.whatsapp_number}` : undefined
  const sameAs = sameAsList(site)
  const address = {
    '@type': 'PostalAddress',
    // TODO: Lengkapi streetAddress, addressLocality, dan postalCode asli di Pengaturan Situs.
    addressLocality: site?.address || 'Pangkalan Bun, Kalimantan Tengah',
    addressRegion: 'Borneo / Kalimantan',
    addressCountry: 'ID',
  }

  const openingHoursSpecification = [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '07:00',
      closes: '21:00',
    },
  ]

  const travelAgency = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE_URL}/#travelagency`,
    name,
    url: `${SITE_URL}/`,
    description: site?.meta_description || site?.tagline || 'Paket wisata Borneo, open trip & private tour Kalimantan.',
    image,
    logo,
    ...(telephone ? { telephone } : {}),
    ...(site?.contact_email ? { email: site.contact_email } : {}),
    address,
    areaServed: 'Borneo, Kalimantan, Indonesia',
    priceRange: 'IDR',
    openingHoursSpecification,
    ...(sameAs.length ? { sameAs } : {}),
  }

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name,
    url: `${SITE_URL}/`,
    logo,
    ...(telephone ? { contactPoint: [{ '@type': 'ContactPoint', telephone, contactType: 'customer service' }] } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }

  return [travelAgency, organization]
}

export function buildBreadcrumbSchema(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: absUrl(it.path),
    })),
  }
}

export function buildPackageSchema(pkg, site) {
  if (!pkg) return null
  const url = absUrl(`/paket/${pkg.slug}`)
  const image = absUrl(pkg.cover_image || site?.hero_image || '/icon-512.png')
  const brandName = site?.brand_name || 'Rudi Tour Guide Borneo'

  const schema = {
    '@context': 'https://schema.org',
    '@type': ['TouristTrip', 'Product'],
    name: pkg.name,
    description: pkg.summary || pkg.description,
    image,
    url,
    touristType: 'Nature, Wildlife & Cultural Travelers',
    brand: { '@type': 'Organization', name: brandName },
    provider: { '@type': 'TravelAgency', name: brandName, url: `${SITE_URL}/` },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'IDR',
      price: Number(pkg.price_from || 0),
      availability: 'https://schema.org/InStock',
    },
  }

  if (pkg.itinerary?.length) {
    schema.itinerary = {
      '@type': 'ItemList',
      numberOfItems: pkg.itinerary.length,
      itemListElement: pkg.itinerary.map((it, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `Hari ${it.day_number}: ${it.title}`,
        description: it.description,
      })),
    }
  }

  // Hanya tampilkan aggregateRating jika ada ulasan nyata yang terhubung ke paket ini.
  const realReviews = (pkg.reviews || []).filter((r) => r.rating >= 1 && r.rating <= 5)
  if (realReviews.length > 0) {
    const avg = realReviews.reduce((acc, r) => acc + Number(r.rating), 0) / realReviews.length
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(avg.toFixed(1)),
      reviewCount: realReviews.length,
    }
  }

  return schema
}

export function buildFaqSchema(faqs = []) {
  if (!faqs.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  }
}

export function buildArticleSchema(post, site) {
  if (!post) return null
  const brandName = site?.brand_name || 'Rudi Tour Guide Borneo'
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: absUrl(post.cover_image || site?.hero_image || '/icon-512.png'),
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    mainEntityOfPage: absUrl(`/blog/${post.slug}`),
    author: {
      '@type': 'Person',
      name: post.author_name || brandName,
    },
    publisher: {
      '@type': 'Organization',
      name: brandName,
      logo: {
        '@type': 'ImageObject',
        url: absUrl('/icon-512.png'),
      },
    },
  }
}

export function buildDestinationSchema(dest, site, lang = 'id') {
  if (!dest) return null
  const isEn = lang === 'en'
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: isEn ? dest.name_en : dest.name,
    description: isEn ? dest.seoDescription_en : dest.seoDescription,
    url: absUrl(`/destinasi/${dest.slug}`),
    image: absUrl(site?.hero_image || '/icon-512.png'),
    containedInPlace: {
      '@type': 'Place',
      name: `${isEn ? dest.region_en : dest.region}, Borneo, Indonesia`,
    },
  }
}
