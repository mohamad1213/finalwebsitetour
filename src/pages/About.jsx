import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import TestimonialCard from '../components/TestimonialCard'
import { Breadcrumbs, ErrorBox, Img, Loader } from '../components/ui'
import { api } from '../api'
import { getSnapshot } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function About() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const snap = getSnapshot(lang)
  const guides = useFetch(() => api.guides(lang), [lang], snap.guides || [])
  const reviews = useFetch(() => api.testimonials(lang), [lang], snap.testimonials || [])

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.about.title, path: '/tentang' },
  ]

  return (
    <div className="container section">
      <Seo
        title={`${t.about.title} - ${site.brand_name}`}
        description={isEn
          ? `Meet our licensed Borneo tour guides at ${site.brand_name}: experience, languages, and certifications.`
          : `Kenali pemandu wisata Borneo berlisensi ${site.brand_name}: pengalaman, bahasa & sertifikasi.`}
        path="/tentang"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{t.about.title}</h1>
        <p className="lead">{t.about.lead}</p>
      </header>

      {guides.loading && !guides.data?.length && <Loader label={t.common.loading} />}
      {guides.error && !guides.data?.length && <ErrorBox>{t.common.loadError}</ErrorBox>}
      {guides.data?.map((g) => (
        <section key={g.id} className="guide">
          <Img
            src={g.photo}
            alt={isEn ? `${g.name} - Borneo Tour Guide` : `${g.name} - Pemandu Wisata Borneo`}
            width={380}
            height={475}
            sizes="(max-width: 959px) 100vw, 380px"
            className="about-photo"
          />
          <div>
            <h2>{g.name}</h2>
            <p className="meta">{g.role} · {g.years_experience} {t.about.yearsExp}</p>
            <p>{g.bio}</p>
            <dl className="facts">
              {g.specialties?.length > 0 && (
                <>
                  <dt>{t.about.specialties}</dt>
                  <dd><ul className="chips">{g.specialties.map((s) => <li key={s}>{s}</li>)}</ul></dd>
                </>
              )}
              {g.languages?.length > 0 && (
                <>
                  <dt>{t.about.languages}</dt>
                  <dd>{g.languages.join(', ')}</dd>
                </>
              )}
              {g.license_number && (
                <>
                  <dt>{t.about.license}</dt>
                  <dd>{g.license_issuer} · {g.license_number}</dd>
                </>
              )}
              {g.certifications?.length > 0 && (
                <>
                  <dt>{t.about.certifications}</dt>
                  <dd><ul>{g.certifications.map((c) => <li key={c}>{c}</li>)}</ul></dd>
                </>
              )}
            </dl>
          </div>
        </section>
      ))}

      {reviews.data?.length > 0 && (
        <section className="section-sub">
          <h2>{t.about.testimonialsTitle}</h2>
          <div className="grid grid-3">{reviews.data.slice(0, 3).map((item) => <TestimonialCard key={item.id} t={item} />)}</div>
          <p className="center">
            <Link className="btn btn-outline" to="/testimoni">
              {isEn ? 'All testimonials' : 'Semua testimoni'}
            </Link>{' '}
            {site.google_review_url && (
              <a className="btn btn-outline" href={site.google_review_url} target="_blank" rel="noopener noreferrer">
                {t.about.googleReviews}
              </a>
            )}{' '}
            {site.tripadvisor_url && (
              <a className="btn btn-outline" href={site.tripadvisor_url} target="_blank" rel="noopener noreferrer">
                {t.about.tripAdvisorReviews}
              </a>
            )}
          </p>
        </section>
      )}
    </div>
  )
}
