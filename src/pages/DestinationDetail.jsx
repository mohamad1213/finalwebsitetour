import { Link, useParams } from 'react-router-dom'
import PackageCard from '../components/PackageCard'
import Seo from '../components/Seo'
import { Breadcrumbs, WhatsAppIcon } from '../components/ui'
import { api } from '../api'
import { DESTINATIONS, getDestinationBySlug } from '../data/destinations'
import { getSnapshot, getSnapshotPosts } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema, buildDestinationSchema } from '../utils/seoSchema'
import NotFound from './NotFound'

export default function DestinationDetail() {
  const { slug } = useParams()
  const { site, lang, t, waLink, trackWA } = useSite()
  const isEn = lang === 'en'
  const dest = getDestinationBySlug(slug)
  const initialPackages = getSnapshot(lang).packages || []
  const { data: packages } = useFetch(() => api.packages({}, lang), [lang], initialPackages)

  if (!dest) return <NotFound />

  const name = isEn ? dest.name_en : dest.name
  const region = isEn ? dest.region_en : dest.region
  const summary = isEn ? dest.summary_en : dest.summary
  const bestTime = isEn ? dest.bestTime_en : dest.bestTime
  const access = isEn ? dest.access_en : dest.access
  const highlights = isEn ? dest.highlights_en : dest.highlights

  const matchingPackages = (packages || initialPackages).filter((p) => {
    const hay = `${p.name} ${p.destination} ${p.summary}`.toLowerCase()
    return dest.packageKeywords.some((kw) => hay.includes(kw))
  })

  const relatedPosts = getSnapshotPosts(lang).filter((p) => p.destination_slug === dest.slug)
  const otherDestinations = DESTINATIONS.filter((d) => d.slug !== dest.slug)

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.nav.packages, path: '/paket' },
    { name, path: `/destinasi/${dest.slug}` },
  ]

  return (
    <div className="container section">
      <Seo
        title={isEn ? dest.seoTitle_en : dest.seoTitle}
        description={isEn ? dest.seoDescription_en : dest.seoDescription}
        path={`/destinasi/${dest.slug}`}
        jsonLd={[buildDestinationSchema(dest, site, lang), buildBreadcrumbSchema(crumbs)]}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <p className="eyebrow">{region} · Borneo</p>
        <h1>{name}</h1>
        <p className="lead">{summary}</p>
      </header>

      <div className="grid grid-3">
        <section className="card form-card">
          <h2>{isEn ? 'Best Time to Visit' : 'Waktu Terbaik Berkunjung'}</h2>
          <p>{bestTime}</p>
        </section>
        <section className="card form-card">
          <h2>{isEn ? 'Access & Gateway' : 'Akses & Rute Masuk'}</h2>
          <p>{access}</p>
        </section>
        <section className="card form-card">
          <h2>{isEn ? 'Custom Borneo Trip' : 'Konsultasi Trip'}</h2>
          <p>{isEn ? 'Plan an open trip or private tour tailored to your schedule.' : 'Rencanakan open trip atau private tour sesuai jadwal Anda.'}</p>
          <a
            className="btn btn-wa btn-sm"
            href={waLink(`Halo ${site.brand_name}, saya ingin tanya paket wisata ke ${dest.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWA(`dest:${dest.slug}`)}
          >
            <WhatsAppIcon size={16} /> WhatsApp
          </a>
        </section>
      </div>

      <section className="section-sub">
        <h2>{isEn ? 'Top Experiences' : 'Pengalaman Utama'}</h2>
        <ul className="check-list">
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {matchingPackages.length > 0 && (
        <section className="section-sub">
          <h2>{isEn ? `Tour Packages for ${name}` : `Paket Wisata ${name}`}</h2>
          <div className="grid grid-3">
            {matchingPackages.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </section>
      )}

      {relatedPosts.length > 0 && (
        <section className="section-sub">
          <h2>{isEn ? 'Travel Guides' : 'Artikel Panduan Terkait'}</h2>
          <ul className="related-links">
            {relatedPosts.map((post) => (
              <li key={post.slug}>
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section-sub">
        <h2>{isEn ? 'Other Borneo Destinations' : 'Destinasi Borneo Lainnya'}</h2>
        <ul className="chips">
          {otherDestinations.map((d) => (
            <li key={d.slug}>
              <Link to={`/destinasi/${d.slug}`}>{isEn ? d.name_en : d.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
