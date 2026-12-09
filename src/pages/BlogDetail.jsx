import { Link, useParams } from 'react-router-dom'
import Seo from '../components/Seo'
import { Breadcrumbs, Img, Loader } from '../components/ui'
import { api } from '../api'
import { getDestinationBySlug } from '../data/destinations'
import { getSnapshotPosts } from '../data/ssgStore'
import { useFetch } from '../hooks/useFetch'
import { useSite } from '../SiteContext'
import { buildArticleSchema, buildBreadcrumbSchema } from '../utils/seoSchema'
import NotFound from './NotFound'

export default function BlogDetail() {
  const { slug } = useParams()
  const { site, lang, t } = useSite()
  const isEn = lang === 'en'
  const allInitial = getSnapshotPosts(lang)
  const initialPost = allInitial.find((p) => p.slug === slug) || null
  const { data: post, loading } = useFetch(() => api.post(slug, lang), [slug, lang], initialPost)

  if (loading && !post) return <Loader label={t.common.loading} />
  if (!post) return <NotFound />

  const dest = post.destination_slug ? getDestinationBySlug(post.destination_slug) : null
  const relatedPosts = allInitial.filter((p) => p.slug !== post.slug).slice(0, 2)
  const paragraphs = (post.content || '').split(/\n{2,}/).filter(Boolean)

  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ]

  return (
    <article className="container section narrow">
      <Seo
        title={`${post.title} - ${site.brand_name}`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        image={post.cover_image}
        type="article"
        jsonLd={[buildArticleSchema(post, site), buildBreadcrumbSchema(crumbs)]}
      />

      <Breadcrumbs items={crumbs} />

      <header className="page-head">
        <p className="eyebrow">{post.published_at} · {post.author_name}</p>
        <h1>{post.title}</h1>
        <p className="lead">{post.excerpt}</p>
      </header>

      {post.cover_image && (
        <figure className="blog-cover">
          <Img
            src={post.cover_image}
            alt={post.title}
            eager
            width={1200}
            height={675}
            sizes="(max-width: 820px) 100vw, 820px"
          />
        </figure>
      )}

      <div className="blog-body">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <section className="section-sub card form-card">
        <h2>{isEn ? 'Related Borneo Tours & Guides' : 'Paket & Panduan Terkait'}</h2>
        <ul className="related-links">
          {post.related_package_slug && (
            <li>
              <Link to={`/paket/${post.related_package_slug}`}>
                {isEn ? 'Tour Package:' : 'Paket Wisata:'} {post.related_package_name || post.related_package_slug}
              </Link>
            </li>
          )}
          {dest && (
            <li>
              <Link to={`/destinasi/${dest.slug}`}>
                {isEn ? 'Destination Guide:' : 'Panduan Destinasi:'} {isEn ? dest.name_en : dest.name}
              </Link>
            </li>
          )}
          <li>
            <Link to="/paket">{isEn ? 'Browse all Borneo packages' : 'Lihat semua paket wisata Borneo'}</Link>
          </li>
        </ul>
      </section>

      {relatedPosts.length > 0 && (
        <section className="section-sub">
          <h2>{isEn ? 'More Travel Articles' : 'Artikel Lainnya'}</h2>
          <div className="grid grid-3">
            {relatedPosts.map((rp) => (
              <article key={rp.slug} className="card">
                <div className="card-body">
                  <p className="meta">{rp.published_at}</p>
                  <h3><Link to={`/blog/${rp.slug}`}>{rp.title}</Link></h3>
                  <p>{rp.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
