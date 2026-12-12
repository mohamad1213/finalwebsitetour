// Perbarui bagian "site" di ssg-snapshot.json dari API (judul, deskripsi, logo/og image, dll).
// Jalankan SEBELUM build:  node scripts/update-site-snapshot.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const API = (process.env.VITE_API_BASE || 'https://backend.ruditourguide.com').replace(/\/+$/, '')
const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'ssg-snapshot.json')
const snapshot = JSON.parse(fs.readFileSync(file, 'utf-8'))

for (const lang of ['id', 'en']) {
  const res = await fetch(`${API}/api/site/?lang=${lang}`, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Gagal ambil site (${lang}): HTTP ${res.status}`)
  const site = await res.json()
  snapshot[lang] = snapshot[lang] || {}
  snapshot[lang].site = site
  console.log(`[${lang}] meta_title: ${site.meta_title}`)
}

fs.writeFileSync(file, JSON.stringify(snapshot, null, 2))
console.log('ssg-snapshot.json diperbarui.')