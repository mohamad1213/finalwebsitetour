import { Link } from 'react-router-dom'
import FacebookSection from '../components/FacebookSection'
import GallerySection from '../components/GallerySection'
import PackageCard from '../components/PackageCard'
import Seo from '../components/Seo'
import TestimonialCard from '../components/TestimonialCard'
import { ErrorBox, Img, Loader, SectionHeading, Stars, WhatsAppIcon } from '../components/ui'
import { api } from '../api'
import { DESTINATIONS } from '../data/destinations'
import { getSnapshot, getSnapshotPosts } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildHomeSchemas } from '../utils/seoSchema'

export default function Home() {
  const { site, lang, t, waLink, trackWA } = useSite()
  const isEn = lang === 'en'
  const snap = getSnapshot(lang)
  const initialHome = {
    featured_packages: (snap.packages || []).filter((p) => p.is_featured).slice(0, 6),
    guides: snap.guides || [],
    testimonials: (snap.testimonials || []).slice(0, 6),
    gallery_categories: snap.gallery_categories || [],
    gallery_preview: snap.gallery_preview || [],
  }
  if (!initialHome.featured_packages.length && snap.packages?.length) {
    initialHome.featured_packages = snap.packages.slice(0, 6)
  }

  const { data, loading, error } = useFetch(() => api.home(lang), [lang], initialHome)
  const posts = getSnapshotPosts(lang).slice(0, 3)

  const seoTitle = isEn
    ? `${site.brand_name} | Borneo Tour & Open Trip Kalimantan`
    : site.meta_title || `${site.brand_name} | Paket Wisata Borneo & Open Trip`
  const seoDesc = isEn
    ? 'Book licensed Borneo tour packages, Tanjung Puting orangutan klotok trips, and private Kalimantan expeditions via WhatsApp.'
    : site.meta_description || 'Paket wisata Borneo, open trip & private tour Kalimantan bersama pemandu lokal terpercaya.'

  const s = site.stats || {}
  const stats = [
    [s.guests_served, t.home.statsGuests, '+'],
    [s.tours_completed, t.home.statsTours, '+'],
    [s.years_experience, t.home.statsYears, ''],
    [s.average_rating, t.home.statsRating, ''],
  ].filter(([v]) => v)

  const locale = isEn ? 'en-US' : 'id-ID'

  return (
    <>
      <Seo
        title={seoTitle}
        description={seoDesc}
        path="/"
        image={site.og_image || site.hero_image}
        preloadImage={site.hero_image || '/image-placeholder.svg'}
        jsonLd={buildHomeSchemas(site)}
      />

      {/* FR-01 Hero & CTA */}
      <section className="hero">
        <Img
          src={site.hero_image}
          alt={isEn ? `${site.brand_name} Borneo river expedition` : `Ekspedisi sungai Borneo bersama ${site.brand_name}`}
          eager
          width={1600}
          height={900}
          sizes="100vw"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <div className="hero-inner">
            <p className="eyebrow eyebrow-light">{site.tagline || t.home.heroEyebrow}</p>
            <h1>{site.hero_title}</h1>
            {site.hero_subtitle && <p className="hero-sub">{site.hero_subtitle}</p>}
            <div className="hero-cta">
              <a
                className="btn btn-wa btn-lg"
                href={waLink(t.home.waConsultMsg.replace('{brand}', site.brand_name))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWA('hero')}
              >
                <WhatsAppIcon /> {t.home.heroChatWa}
              </a>
              <Link className="btn btn-light btn-lg" to="/paket">{t.home.heroViewPackages}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FR-05 statistik */}
      {stats.length > 0 && (
        <section className="stats" aria-label={isEn ? 'Statistics' : 'Statistik'}>
          <div className="container stats-grid">
            {stats.map(([v, label, suffix]) => (
              <div key={label}>
                <strong>{Number(v).toLocaleString(locale)}{suffix}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Borneo Kalimantan highlights */}
      <section className="section section-borneo">
        <div className="container">
          <SectionHeading eyebrow={t.home.borneoStripEyebrow} title={t.home.borneoStripTitle} />
          <div className="grid grid-3 pillars-grid">
            {t.home.borneoPillars.map(([title, desc], idx) => (
              <article key={title} className="pillar-card">
                <span className="pillar-num" aria-hidden="true">0{idx + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <nav className="dest-strip" aria-label={isEn ? 'Popular Borneo destinations' : 'Destinasi populer Borneo'}>
            <span className="small">
              {isEn ? 'Featured destination:' : 'Destinasi unggulan:'}
            </span>
            <ul className="chips">
              <li>
                <Link to="/destinasi/tanjung-puting">
                  Tanjung Puting & Sungai Sekonyer
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </section>

      {loading && !data && <Loader label={t.common.loading} />}
      {error && !data && <div className="container section"><ErrorBox>{t.common.loadError}</ErrorBox></div>}

      {data && (
        <>
          {/* FR-03 paket unggulan */}
          {data.featured_packages.length > 0 && (
            <section className="section section-alt">
              <div className="container">
                <SectionHeading eyebrow={t.home.packagesEyebrow} title={t.home.packagesTitle}>
                  {t.home.packagesLead}
                </SectionHeading>
                <div className="grid grid-3">
                  {data.featured_packages.map((p) => <PackageCard key={p.id} pkg={p} />)}
                </div>
                <p className="center"><Link className="btn btn-outline" to="/paket">{t.home.packagesAll}</Link></p>
              </div>
            </section>
          )}

          {/* FR-04 Galeri langsung masuk ke Beranda secara optimal (bento + filter + lightbox) */}
          {data.gallery_preview?.length > 0 && (
            <section id="galeri" className="section">
              <div className="container">
                <SectionHeading eyebrow={t.home.galleryEyebrow} title={t.home.galleryTitle}>
                  {t.home.galleryLead}
                </SectionHeading>
                <GallerySection
                  photos={data.gallery_preview}
                  categories={data.gallery_categories || []}
                  bento
                />
                <p className="center">
                  <Link className="btn btn-outline" to="/galeri">{t.home.galleryViewFull}</Link>
                </p>
              </div>
            </section>
          )}

          {/* FR-02 profil singkat */}
          {data.guides[0] && (
            <section className="section section-alt">
              <div className="container about-teaser">
                <Img
                  src={data.guides[0].photo}
                  alt={isEn ? `${data.guides[0].name} - Licensed Borneo Tour Guide` : `${data.guides[0].name} - Pemandu Wisata Borneo Berlisensi`}
                  width={380}
                  height={475}
                  sizes="(max-width: 959px) 100vw, 380px"
                  className="about-photo"
                />
                <div className="about-copy">
                  <p className="eyebrow">{t.home.guideEyebrow}</p>
                  <h2>{data.guides[0].name}</h2>
                  <p className="meta">
                    {data.guides[0].role} · {data.guides[0].years_experience} {t.home.guideYears}
                  </p>
                  <p>{data.guides[0].bio}</p>
                  {data.guides[0].license_number && (
                    <p className="license">
                      ✔ {t.home.guideLicensed} · {data.guides[0].license_issuer} {data.guides[0].license_number}
                    </p>
                  )}
                  <Link className="btn btn-primary" to="/tentang">{t.home.guideProfile}</Link>
                </div>
              </div>
            </section>
          )}

          {/* FR-05 testimoni */}
          {data.testimonials.length > 0 && (
            <section className="section">
              <div className="container">
                <SectionHeading eyebrow={t.home.testimonialsEyebrow} title={t.home.testimonialsTitle}>
                  {t.home.testimonialsRating} {s.average_rating} <Stars value={Math.round(s.average_rating || 5)} />
                </SectionHeading>
                <div className="grid grid-3">
                  {data.testimonials.slice(0, 3).map((item) => <TestimonialCard key={item.id} t={item} />)}
                </div>
                <p className="center">
                  <Link className="btn btn-outline" to="/testimoni">
                    {isEn ? 'Read all testimonials' : 'Lihat semua testimoni'}
                  </Link>
                </p>
              </div>
            </section>
          )}
        </>
      )}

      {/* Artikel Panduan Borneo (Internal Linking & SEO Konten) */}
      {posts.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <SectionHeading
              eyebrow={isEn ? 'Travel Tips' : 'Panduan Wisata'}
              title={isEn ? 'Borneo Trip Planning Articles' : 'Artikel & Tips Tour Borneo'}
            />
            <div className="grid grid-3">
              {posts.map((post) => (
                <article key={post.slug} className="card">
                  <div className="card-body">
                    <p className="meta">{post.published_at}</p>
                    <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
                    <p>{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="center">
              <Link className="btn btn-outline" to="/blog">
                {isEn ? 'Explore all travel guides' : 'Baca semua artikel'}
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* Informasi Facebook & Komunitas */}
      <FacebookSection />

      {/* CTA custom trip */}
      <section className="cta-band">
        <div className="container narrow">
          <h2>{t.home.ctaTitle}</h2>
          <p>{t.home.ctaText}</p>
          <Link className="btn btn-light btn-lg" to="/kontak">{t.home.ctaBtn}</Link>
        </div>
      </section>
    </>
  )
}
