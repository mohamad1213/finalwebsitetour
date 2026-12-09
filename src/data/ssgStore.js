import snapshot from './ssg-snapshot.json'
import { BLOG_POSTS } from './blogSeed'
import { DESTINATIONS } from './destinations'

export function getSnapshot(lang = 'id') {
  const key = lang === 'en' ? 'en' : 'id'
  return snapshot[key] || snapshot.id || {}
}

export function getSnapshotPosts(lang = 'id') {
  const snap = getSnapshot(lang)
  const dbPosts = snap.posts || []
  if (dbPosts.length > 0) return dbPosts
  const isEn = lang === 'en'
  return BLOG_POSTS.map((p) => ({
    ...p,
    title: isEn && p.title_en ? p.title_en : p.title,
    excerpt: isEn && p.excerpt_en ? p.excerpt_en : p.excerpt,
    content: isEn && p.content_en ? p.content_en : p.content,
  }))
}

export function getStaticPackagePaths() {
  const pkgs = snapshot.id?.packages || []
  return pkgs.map((p) => `/paket/${p.slug}`)
}

export function getStaticBlogPaths() {
  const dbPosts = snapshot.id?.posts || []
  const list = dbPosts.length > 0 ? dbPosts : BLOG_POSTS
  return list.map((p) => `/blog/${p.slug}`)
}

export function getStaticDestinationPaths() {
  return DESTINATIONS.map((d) => `/destinasi/${d.slug}`)
}
