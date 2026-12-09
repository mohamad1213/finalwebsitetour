import { useEffect, useMemo, useState } from 'react'
import { mediaUrl } from '../api'
import { useSite } from '../SiteContext'
import { Img } from './ui'

/**
 * Komponen Galeri Optimal:
 * - Mendukung filter kategori instan
 * - Tata letak bento (.mosaic-home) di beranda & grid penuh (.mosaic-lg) di halaman galeri
 * - Lightbox interaktif dengan navigasi keyboard (Esc, ArrowLeft, ArrowRight)
 */
export default function GallerySection({ photos = [], categories = [], bento = false }) {
  const { t } = useSite()
  const [cat, setCat] = useState('all')
  const [index, setIndex] = useState(null)

  const derivedCategories = useMemo(() => {
    if (categories.length > 0) return categories
    const map = new Map()
    for (const ph of photos) {
      if (ph.category_slug && !map.has(ph.category_slug)) {
        map.set(ph.category_slug, {
          slug: ph.category_slug,
          name: ph.category_name || ph.category_slug,
        })
      }
    }
    return Array.from(map.values())
  }, [categories, photos])

  const filtered = useMemo(() => {
    if (cat === 'all') return photos
    return photos.filter((p) => p.category_slug === cat)
  }, [photos, cat])

  useEffect(() => {
    setIndex(null)
  }, [cat])

  useEffect(() => {
    if (index === null || filtered.length === 0) return
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null)
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % filtered.length)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + filtered.length) % filtered.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, filtered.length])

  if (!photos.length) return null

  const current = index !== null ? filtered[index] : null
  const gridClass = bento ? 'mosaic mosaic-home' : 'mosaic mosaic-lg'

  return (
    <>
      {derivedCategories.length > 1 && (
        <div className="tabs tabs-center" role="tablist" aria-label={t.gallery.title}>
          <button
            role="tab"
            aria-selected={cat === 'all'}
            className={cat === 'all' ? 'is-active' : ''}
            onClick={() => setCat('all')}
          >
            {t.gallery.all} ({photos.length})
          </button>
          {derivedCategories.map((c) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={cat === c.slug}
              className={cat === c.slug ? 'is-active' : ''}
              onClick={() => setCat(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div className={gridClass}>
        {filtered.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className="mosaic-item"
            onClick={() => setIndex(i)}
            aria-label={t.gallery.zoomAria.replace('{label}', p.caption || p.category_name || t.gallery.title)}
          >
            <Img
              src={p.image}
              alt={p.caption || p.category_name || t.gallery.title}
              width={600}
              height={600}
              sizes="(max-width: 639px) 50vw, 25vw"
            />
            {(p.caption || p.category_name) && (
              <span className="mosaic-caption">
                {p.category_name && <small>{p.category_name}</small>}
                {p.caption && <span>{p.caption}</span>}
              </span>
            )}
          </button>
        ))}
      </div>

      {current && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t.gallery.previewAria}
          onClick={() => setIndex(null)}
        >
          <button className="lb-close" aria-label={t.gallery.close} onClick={() => setIndex(null)}>×</button>
          {filtered.length > 1 && (
            <button
              className="lb-nav lb-prev"
              aria-label={t.gallery.prev}
              onClick={(e) => {
                e.stopPropagation()
                setIndex((index - 1 + filtered.length) % filtered.length)
              }}
            >
              ‹
            </button>
          )}
          <figure onClick={(e) => e.stopPropagation()}>
            <img
              src={mediaUrl(current.image)}
              alt={current.caption || current.category_name || t.gallery.title}
              width={1200}
              height={900}
            />
            <figcaption>
              {current.caption || current.category_name}
              <span>
                {[current.category_name, `${index + 1} / ${filtered.length}`].filter(Boolean).join(' · ')}
              </span>
            </figcaption>
          </figure>
          {filtered.length > 1 && (
            <button
              className="lb-nav lb-next"
              aria-label={t.gallery.next}
              onClick={(e) => {
                e.stopPropagation()
                setIndex((index + 1) % filtered.length)
              }}
            >
              ›
            </button>
          )}
        </div>
      )}
    </>
  )
}
