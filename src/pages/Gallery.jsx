import { useMemo } from 'react'
import { api } from '../api'
import GallerySection from '../components/GallerySection'
import Seo from '../components/Seo'
import { Breadcrumbs, ErrorBox, Loader } from '../components/ui'
import { getSnapshot } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Gallery() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const initialGallery = getSnapshot(lang).gallery || []
  const { data, loading, error } = useFetch(() => api.gallery(lang), [lang], initialGallery)

  const { categories, photos } = useMemo(() => {
    const src = data || initialGallery
    return {
      categories: src.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
      photos: src.flatMap((c) => c.photos || []),
    }
  }, [data, initialGallery])

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.gallery.title, path: '/galeri' },
  ]

  return (
    <div className="container section">
      <Seo
        title={`${t.gallery.title} - ${site.brand_name}`}
        description={isEn
          ? 'Real photo gallery from Borneo river cruises, Tanjung Puting orangutans, and Kalimantan trips.'
          : 'Galeri dokumentasi foto perjalanan wisata Borneo Kalimantan bersama tamu kami.'}
        path="/galeri"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{t.gallery.title}</h1>
        <p className="lead">{t.gallery.lead}</p>
      </header>

      {loading && !photos.length && <Loader label={t.common.loading} />}
      {error && !photos.length && <ErrorBox>{t.common.loadError}</ErrorBox>}
      {!loading && photos.length === 0 && <p className="empty">{t.gallery.empty}</p>}
      {photos.length > 0 && <GallerySection photos={photos} categories={categories} />}
    </div>
  )
}
