import { Link, useParams } from 'react-router-dom'
import InquiryForm from '../components/InquiryForm'
import PackageCard from '../components/PackageCard'
import Seo from '../components/Seo'
import { Breadcrumbs, ErrorBox, Img, Loader, WhatsAppIcon } from '../components/ui'
import { api, rupiah } from '../api'
import { DESTINATIONS } from '../data/destinations'
import { getSnapshot, getSnapshotPosts } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema, buildPackageSchema } from '../utils/seoSchema'
import NotFound from './NotFound'

export default function PackageDetail() {
  const { slug } = useParams()
  const { site, lang, t, waLink, packageMessage, trackWA } = useSite()
  const isEn = lang === 'en'
  const snap = getSnapshot(lang)
  const initialPkg = (snap.packages || []).find((p) => p.slug === slug) || null

  const { data: pkg, loading, error } = useFetch(() => api.package(slug, lang), [slug, lang], initialPkg)

  if (loading && !pkg) return <Loader label={t.common.loading} />
  if (error?.status === 404 || (!loading && !pkg)) return <NotFound />
  if (error && !pkg) return <div className="container section"><ErrorBox>{t.common.loadError}</ErrorBox></div>

  const days = (pkg.itinerary || []).reduce((acc, it) => {
    ;(acc[it.day_number] ||= []).push(it)
    return acc
  }, {})

  const relatedPackages = (snap.packages || [])
    .filter((p) => p.slug !== pkg.slug)
    .slice(0, 3)

  const matchingDest = DESTINATIONS.find((d) => {
    const hay = `${pkg.name} ${pkg.destination} ${pkg.summary}`.toLowerCase()
    return d.packageKeywords.some((kw) => hay.includes(kw))
  })
  const relatedPosts = getSnapshotPosts(lang)
    .filter((post) => post.related_package_slug === pkg.slug || (matchingDest && post.destination_slug === matchingDest.slug))
    .slice(0, 2)

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.detail.breadcrumbPackages, path: '/paket' },
    { name: pkg.name, path: `/paket/${pkg.slug}` },
  ]

  return (
    <article>
      <Seo
        title={`${pkg.name} - ${site.brand_name}`}
        description={pkg.summary}
        path={`/paket/${pkg.slug}`}
        image={pkg.cover_image}
        preloadImage={pkg.cover_image}
        jsonLd={[buildPackageSchema(pkg, site), buildBreadcrumbSchema(crumbs)]}
      />

      <div className="detail-hero">
        <Img
          src={pkg.cover_image}
          alt={pkg.name}
          eager
          width={1600}
          height={720}
          sizes="100vw"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <div className="container detail-hero-content">
          <div className="hero-inner">
            <Breadcrumbs
              light
              items={[
                { name: t.nav.home, path: '/' },
                { name: t.detail.breadcrumbPackages, path: '/paket' },
                { name: pkg.category_label, path: `/paket?category=${pkg.category}` },
                { name: pkg.name },
              ]}
            />
            <h1>{pkg.name}</h1>
            <p className="meta-light">{pkg.destination} · {pkg.duration_label}</p>
          </div>
        </div>
      </div>

      <div className="container detail-layout section">
        <div className="detail-main">
          <p className="lead">{pkg.summary}</p>
          {pkg.description && <p>{pkg.description}</p>}

          {pkg.highlights?.length > 0 && (
            <section>
              <h2>{t.detail.highlights}</h2>
              <ul className="check-list">{pkg.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            </section>
          )}

          {pkg.itinerary?.length > 0 && (
            <section>
              <h2>{t.detail.itinerary}</h2>
              <ol className="timeline">
                {Object.entries(days).map(([day, items]) => (
                  <li key={day}>
                    <span className="day-pill">{t.detail.day} {day}</span>
                    {items.map((it) => (
                      <div key={`${day}-${it.title}`} className="timeline-item">
                        <h3>{it.title}</h3>
                        <p>{it.description}</p>
                      </div>
                    ))}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(pkg.includes?.length > 0 || pkg.excludes?.length > 0) && (
            <section className="inc-exc">
              {pkg.includes?.length > 0 && (
                <div>
                  <h2>{t.detail.includes}</h2>
                  <ul className="check-list">{pkg.includes.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              )}
              {pkg.excludes?.length > 0 && (
                <div>
                  <h2>{t.detail.excludes}</h2>
                  <ul className="cross-list">{pkg.excludes.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              )}
            </section>
          )}

          {pkg.images?.length > 0 && (
            <section>
              <h2>{t.detail.photos}</h2>
              <div className="mosaic">
                {pkg.images.map((im) => (
                  <Img
                    key={im.id}
                    src={im.image}
                    alt={im.caption || `${pkg.name} - ${pkg.destination}`}
                    width={600}
                    height={600}
                    sizes="(max-width: 639px) 50vw, 25vw"
                  />
                ))}
              </div>
            </section>
          )}

          {/* Internal linking ke kategori, destinasi, dan artikel panduan */}
          <section className="section-sub card form-card">
            <h2>{isEn ? 'Explore Related Guides' : 'Panduan & Kategori Terkait'}</h2>
            <ul className="related-links">
              <li>
                <Link to={`/paket?category=${pkg.category}`}>
                  {isEn ? `All ${pkg.category_label} packages` : `Semua paket kategori ${pkg.category_label}`}
                </Link>
              </li>
              {matchingDest && (
                <li>
                  <Link to={`/destinasi/${matchingDest.slug}`}>
                    {isEn ? `Destination Guide: ${matchingDest.name_en}` : `Panduan Destinasi: ${matchingDest.name}`}
                  </Link>
                </li>
              )}
              {relatedPosts.map((rp) => (
                <li key={rp.slug}>
                  <Link to={`/blog/${rp.slug}`}>{rp.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="booking-box">
          <p className="price">
            <small>{t.detail.priceFrom}</small>
            <strong>{rupiah(pkg.price_from)}</strong>
            {pkg.price_note && <small>{pkg.price_note}</small>}
          </p>
          <a
            className="btn btn-wa btn-block btn-lg"
            href={waLink(packageMessage(pkg.name))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWA(`detail:${pkg.slug}`)}
          >
            <WhatsAppIcon /> {t.detail.bookWa}
          </a>
          <p className="small">{t.detail.autoMsgNote}</p>
          <hr />
          <h2 className="h3">{t.detail.orInquiry}</h2>
          <InquiryForm defaultPackage={pkg.slug} packageName={pkg.name} />
        </aside>
      </div>

      {relatedPackages.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <h2>{isEn ? 'Other Borneo Tour Packages' : 'Paket Wisata Borneo Lainnya'}</h2>
            <div className="grid grid-3">
              {relatedPackages.map((rp) => (
                <PackageCard key={rp.id} pkg={rp} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
