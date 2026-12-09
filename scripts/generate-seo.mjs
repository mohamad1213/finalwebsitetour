import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DESTINATIONS } from '../src/data/destinations.js'
import { BLOG_POSTS } from '../src/data/blogSeed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const snapshotPath = path.join(rootDir, 'src', 'data', 'ssg-snapshot.json')
const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml')

// TODO: Set VITE_SITE_URL di environment build atau ganti fallback domainkamu.com
const SITE_URL = (process.env.VITE_SITE_URL || 'https://domainkamu.com').replace(/\/+$/, '')
const TODAY = new Date().toISOString().slice(0, 10)

const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf-8'))
const idData = snapshot.id || {}
const packages = idData.packages || []
const dbPosts = idData.posts || []
const posts = dbPosts.length > 0 ? dbPosts : BLOG_POSTS

const entries = [
  { path: '/', lastmod: TODAY, changefreq: 'weekly', priority: '1.0' },
  { path: '/paket', lastmod: TODAY, changefreq: 'weekly', priority: '0.9' },
  { path: '/tentang', lastmod: TODAY, changefreq: 'monthly', priority: '0.7' },
  { path: '/galeri', lastmod: TODAY, changefreq: 'weekly', priority: '0.7' },
  { path: '/blog', lastmod: TODAY, changefreq: 'weekly', priority: '0.8' },
  { path: '/testimoni', lastmod: TODAY, changefreq: 'monthly', priority: '0.7' },
  { path: '/faq', lastmod: TODAY, changefreq: 'monthly', priority: '0.7' },
  { path: '/syarat-ketentuan', lastmod: TODAY, changefreq: 'yearly', priority: '0.5' },
  { path: '/kebijakan-privasi', lastmod: TODAY, changefreq: 'yearly', priority: '0.4' },
  { path: '/kontak', lastmod: TODAY, changefreq: 'monthly', priority: '0.8' },
  ...packages.map((p) => ({
    path: `/paket/${p.slug}`,
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.9',
  })),
  ...DESTINATIONS.map((d) => ({
    path: `/destinasi/${d.slug}`,
    lastmod: d.updatedAt || TODAY,
    changefreq: 'monthly',
    priority: '0.85',
  })),
  ...posts.map((post) => ({
    path: `/blog/${post.slug}`,
    lastmod: (post.updated_at || post.published_at || TODAY).slice(0, 10),
    changefreq: 'monthly',
    priority: '0.75',
  })),
]

function escapeXml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries.map(
    (e) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${e.path}`)}</loc>
    <xhtml:link rel="alternate" hreflang="id" href="${escapeXml(`${SITE_URL}${e.path}`)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(`${SITE_URL}${e.path}?lang=en`)}" />
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  ),
  '</urlset>',
  '',
].join('\n')

fs.writeFileSync(sitemapPath, xml, 'utf-8')
console.log(`Generated sitemap.xml with ${entries.length} URLs at ${sitemapPath}`)
