import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { Breadcrumbs, ErrorBox, Loader } from '../components/ui'
import { api } from '../api'
import { getSnapshot } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema, buildFaqSchema } from '../utils/seoSchema'

export default function Faq() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const initialFaqs = getSnapshot(lang).faqs || []
  const { data, loading, error } = useFetch(() => api.faqs(lang), [lang], initialFaqs)
  const list = data || initialFaqs

  const groups = list.reduce((acc, f) => {
    ;(acc[f.category_label] ||= []).push(f)
    return acc
  }, {})

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.faq.title, path: '/faq' },
  ]

  return (
    <div className="container section narrow">
      <Seo
        title={`${t.faq.title} - ${site.brand_name}`}
        description={isEn
          ? 'Frequently asked questions about Borneo tour booking, deposits, reschedule policy, and packing.'
          : 'Jawaban pertanyaan umum seputar pemesanan tour Borneo, DP, reschedule, dan perlengkapan.'}
        path="/faq"
        jsonLd={[buildFaqSchema(list), buildBreadcrumbSchema(crumbs)]}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{t.faq.title}</h1>
        <p className="lead">{t.faq.lead}</p>
      </header>

      {loading && !list.length && <Loader label={t.common.loading} />}
      {error && !list.length && <ErrorBox>{t.common.loadError}</ErrorBox>}

      {Object.entries(groups).map(([label, items]) => (
        <section key={label}>
          <h2 className="h3">{label}</h2>
          {items.map((f) => (
            <details key={f.id} className="accordion">
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </section>
      ))}

      {site.terms?.length > 0 && (
        <section className="section-sub">
          <h2 className="h3">{t.faq.termsTitle}</h2>
          <ol className="terms">{site.terms.map((item) => <li key={item}>{item}</li>)}</ol>
          <p className="small">
            <Link to="/syarat-ketentuan">{isEn ? 'Full Terms & Conditions page' : 'Halaman Syarat & Ketentuan lengkap'}</Link>
          </p>
        </section>
      )}
    </div>
  )
}
