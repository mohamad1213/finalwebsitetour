import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PackageCard from '../components/PackageCard'
import Seo from '../components/Seo'
import { Breadcrumbs, ErrorBox, Loader } from '../components/ui'
import { api } from '../api'
import { DESTINATIONS } from '../data/destinations'
import { getSnapshot } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Packages() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const [searchParams, setSearchParams] = useSearchParams()
  const [category, setCategory] = useState(() => searchParams.get('category') || '')
  const [q, setQ] = useState('')

  const initialAll = getSnapshot(lang).packages || []
  const initialFiltered = useMemo(() => {
    return initialAll.filter((p) => {
      if (category && p.category !== category) return false
      if (q.trim()) {
        const needle = q.trim().toLowerCase()
        return `${p.name} ${p.destination} ${p.summary}`.toLowerCase().includes(needle)
      }
      return true
    })
  }, [initialAll, category, q])

  const { data, loading, error } = useFetch(
    () => api.packages({ category, q: q.trim() }, lang),
    [category, q, lang],
    initialFiltered
  )

  const list = data || initialFiltered
  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.packages.title, path: '/paket' },
  ]

  function chooseCategory(v) {
    setCategory(v)
    if (v) setSearchParams({ category: v })
    else setSearchParams({})
  }

  return (
    <div className="container section">
      <Seo
        title={isEn ? `Borneo Tour Packages - ${site.brand_name}` : `Paket Wisata Borneo & Open Trip - ${site.brand_name}`}
        description={isEn
          ? 'Compare Tanjung Puting, Loksado Meratus, Mahakam River, and Derawan tour packages with clear itineraries.'
          : 'Pilihan paket wisata Borneo, open trip & private tour Kalimantan lengkap dengan itinerary dan harga.'}
        path="/paket"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{t.packages.title}</h1>
        <p className="lead">{t.packages.lead}</p>
      </header>

      <div className="filters">
        <div className="tabs" role="tablist" aria-label={t.packages.title}>
          {t.packages.categories.map(([v, label]) => (
            <button
              key={v}
              role="tab"
              aria-selected={category === v}
              className={category === v ? 'is-active' : ''}
              onClick={() => chooseCategory(v)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder={t.packages.searchPlaceholder}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label={t.packages.searchLabel}
        />
      </div>

      {loading && !list.length && <Loader label={t.common.loading} />}
      {error && !list.length && <ErrorBox>{t.common.loadError}</ErrorBox>}
      {list.length === 0 && !loading && (
        <p className="empty">
          {t.packages.emptyPrefix} <Link to="/kontak">{t.packages.emptyLink}</Link>.
        </p>
      )}
      {list.length > 0 && <div className="grid grid-3">{list.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>}

      <section className="section-sub">
        <h2>{isEn ? 'Browse by Borneo Destination' : 'Jelajahi Berdasarkan Destinasi'}</h2>
        <ul className="chips">
          {DESTINATIONS.map((d) => (
            <li key={d.slug}>
              <Link to={`/destinasi/${d.slug}`}>{isEn ? d.name_en : d.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
