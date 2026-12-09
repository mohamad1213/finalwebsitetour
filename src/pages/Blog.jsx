import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { Breadcrumbs, Img } from '../components/ui'
import { api } from '../api'
import { DESTINATIONS } from '../data/destinations'
import { getSnapshotPosts } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Blog() {
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const initialPosts = getSnapshotPosts(lang)
  const { data: posts } = useFetch(() => api.posts(lang), [lang], initialPosts)
  const list = posts?.length ? posts : initialPosts

  const title = isEn
    ? `Borneo Travel Guide & Blog - ${site.brand_name}`
    : `Blog & Panduan Tour Borneo - ${site.brand_name}`
  const description = isEn
    ? 'Tips, route guides, and packing checklists for Tanjung Puting, Loksado, Mahakam & Derawan tours.'
    : 'Panduan rute, tips open trip vs private tour, dan perlengkapan paket wisata Borneo Kalimantan.'

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: 'Blog', path: '/blog' },
  ]

  return (
    <div className="container section">
      <Seo
        title={title}
        description={description}
        path="/blog"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <h1>{isEn ? 'Borneo Travel Blog & Guides' : 'Blog & Panduan Wisata Borneo'}</h1>
        <p className="lead">{description}</p>
      </header>

      <div className="grid grid-3">
        {list.map((post) => (
          <article key={post.slug} className="card package-card">
            <Link to={`/blog/${post.slug}`} className="card-media" tabIndex={-1} aria-hidden="true">
              <Img
                src={post.cover_image}
                alt={post.title}
                width={800}
                height={600}
                sizes="(max-width: 639px) 100vw, (max-width: 959px) 50vw, 33vw"
              />
            </Link>
            <div className="card-body">
              <p className="meta">{post.published_at} · {post.author_name}</p>
              <h2><Link to={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.excerpt}</p>
              <div className="card-foot">
                <Link className="btn btn-outline btn-sm" to={`/blog/${post.slug}`}>
                  {isEn ? 'Read guide' : 'Baca panduan'}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="section-sub">
        <h2>{isEn ? 'Explore Borneo Destinations' : 'Panduan Destinasi Kalimantan'}</h2>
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
