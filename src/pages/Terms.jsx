import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { Breadcrumbs } from '../components/ui'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Terms() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const title = isEn
    ? `Terms & Conditions - ${site.brand_name}`
    : `Syarat & Ketentuan - ${site.brand_name}`
  const description = isEn
    ? 'Booking deposit, payment schedule, reschedule policy, and Borneo tour safety terms.'
    : 'Ketentuan pemesanan, pembayaran DP, jadwal reschedule, dan keselamatan tour Borneo.'

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.faq.termsTitle, path: '/syarat-ketentuan' },
  ]

  return (
    <div className="container section narrow">
      <Seo
        title={title}
        description={description}
        path="/syarat-ketentuan"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{t.faq.termsTitle}</h1>
        <p className="lead">{description}</p>
      </header>

      {site.terms?.length > 0 ? (
        <ol className="terms">
          {site.terms.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      ) : (
        <p className="empty">
          {/* TODO: Isi syarat & ketentuan operasional di Pengaturan Situs. */}
          {isEn ? 'Terms & conditions will be updated shortly.' : 'Syarat & ketentuan akan segera diperbarui.'}
        </p>
      )}

      <p className="section-sub">
        <Link className="btn btn-outline" to="/faq">{t.faq.title}</Link>{' '}
        <Link className="btn btn-primary" to="/kontak">{t.nav.contact}</Link>
      </p>
    </div>
  )
}
