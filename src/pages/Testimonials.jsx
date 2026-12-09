import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import TestimonialCard from '../components/TestimonialCard'
import { Breadcrumbs, ErrorBox, Loader, Stars } from '../components/ui'
import { api } from '../api'
import { getSnapshot } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Testimonials() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const initialReviews = getSnapshot(lang).testimonials || []
  const { data: reviews, loading, error } = useFetch(() => api.testimonials(lang), [lang], initialReviews)

  const title = isEn
    ? `Guest Testimonials - ${site.brand_name}`
    : `Testimoni Wisatawan - ${site.brand_name}`
  const description = isEn
    ? 'Verified traveler stories and feedback from Borneo & Kalimantan private and open trips.'
    : 'Ulasan dan cerita pengalaman tamu yang telah menjelajahi Borneo Kalimantan bersama kami.'

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: isEn ? 'Testimonials' : 'Testimoni', path: '/testimoni' },
  ]

  return (
    <div className="container section">
      <Seo
        title={title}
        description={description}
        path="/testimoni"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{isEn ? 'Guest Testimonials & Reviews' : 'Testimoni Tamu'}</h1>
        <p className="lead">
          {description}
          {site.stats?.average_rating ? (
            <>
              {' '}
              <Stars value={Math.round(site.stats.average_rating)} /> ({site.stats.average_rating}/5)
            </>
          ) : null}
        </p>
      </header>

      {loading && <Loader label={t.common.loading} />}
      {error && <ErrorBox>{t.common.loadError}</ErrorBox>}

      {reviews?.length > 0 ? (
        <div className="grid grid-3">
          {reviews.map((item) => (
            <TestimonialCard key={item.id} t={item} />
          ))}
        </div>
      ) : (
        <p className="empty">
          {/* TODO: Tambahkan ulasan tamu asli melalui panel /kelola atau Django Admin. */}
          {isEn ? 'Guest reviews will be updated soon.' : 'Ulasan tamu akan segera diperbarui.'}
        </p>
      )}

      <div className="center section-sub">
        {site.google_review_url && (
          <a className="btn btn-outline" href={site.google_review_url} target="_blank" rel="noopener noreferrer">
            {t.about.googleReviews}
          </a>
        )}{' '}
        <Link className="btn btn-primary" to="/paket">
          {t.home.heroViewPackages}
        </Link>
      </div>
    </div>
  )
}
