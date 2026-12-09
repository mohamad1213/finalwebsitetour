import { useEffect, useState } from 'react'
import { MANAGE_TOKEN_KEY, manageApi } from '../api'
import BlogPanel from '../components/manage/BlogPanel'
import GalleryPanel from '../components/manage/GalleryPanel'
import GuidesPanel from '../components/manage/GuidesPanel'
import InquiriesPanel from '../components/manage/InquiriesPanel'
import PackagesPanel from '../components/manage/PackagesPanel'
import ReviewsFaqPanel from '../components/manage/ReviewsFaqPanel'
import SitePanel from '../components/manage/SitePanel'
import Seo from '../components/Seo'
import { useSite } from '../SiteContext'

export default function Manage() {
  const { site, lang, refreshSite } = useSite()
  const isEn = lang === 'en'
  const [token, setToken] = useState(() => (typeof window !== 'undefined' ? window.localStorage.getItem(MANAGE_TOKEN_KEY) || '' : ''))
  const [overview, setOverview] = useState(null)
  const [tab, setTab] = useState('site')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginErr, setLoginErr] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const pageTitle = `${isEn ? 'Manage CMS' : 'Kelola Konten'} - ${site.brand_name}`

  async function refreshOverview() {
    try {
      const data = await manageApi.overview()
      setOverview(data)
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        localStorage.removeItem(MANAGE_TOKEN_KEY)
        setToken('')
        setOverview(null)
      }
    }
  }

  useEffect(() => {
    if (token) refreshOverview()
  }, [token])

  async function handleLogin(e) {
    e.preventDefault()
    setLoggingIn(true)
    setLoginErr('')
    try {
      const res = await manageApi.login(username, password)
      localStorage.setItem(MANAGE_TOKEN_KEY, res.token)
      setToken(res.token)
      setPassword('')
    } catch (err) {
      setLoginErr(err.message)
    } finally {
      setLoggingIn(false)
    }
  }

  function logout() {
    localStorage.removeItem(MANAGE_TOKEN_KEY)
    setToken('')
    setOverview(null)
  }

  if (!token || !overview) {
    return (
      <div className="container section narrow">
        <Seo title={pageTitle} path="/kelola" noindex />
        <header className="page-head">
          <h1>{isEn ? 'Simple CMS Dashboard (CRUD)' : 'Panel Kelola Sederhana (CRUD)'}</h1>
          <p className="lead">
            {isEn
              ? 'Sign in with your Django staff/admin account to manage packages, gallery photos, Facebook info, and inquiries.'
              : 'Masuk dengan akun admin Anda untuk mengelola paket wisata, foto galeri, info Facebook, dan inquiry dengan mudah.'}
          </p>
        </header>

        <form className="card form-card form crud-login" onSubmit={handleLogin}>
          <label>
            Username
            <input required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label>
            Password
            <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {loginErr && <p className="error-box">{loginErr}</p>}
          <button className="btn btn-primary" disabled={loggingIn}>
            {loggingIn ? (isEn ? 'Signing in…' : 'Memproses…') : (isEn ? 'Sign In' : 'Masuk')}
          </button>
        </form>
      </div>
    )
  }

  const c = overview.counts
  const tabs = [
    ['site', isEn ? 'Site & Facebook' : 'Situs & Facebook'],
    ['packages', `${isEn ? 'Packages' : 'Paket'} (${c.packages})`],
    ['gallery', `${isEn ? 'Gallery' : 'Galeri'} (${c.gallery_photos})`],
    ['blog', `Blog (${c.posts ?? 0})`],
    ['guides', `${isEn ? 'Guides' : 'Pemandu'} (${c.guides})`],
    ['reviews', `${isEn ? 'Reviews & FAQ' : 'Testimoni & FAQ'}`],
    ['inquiries', `${isEn ? 'Inquiries' : 'Inquiry'} (${c.inquiries_new})`],
  ]

  return (
    <div className="container section">
      <Seo title={pageTitle} path="/kelola" noindex />
      <div className="crud-toolbar page-head">
        <div>
          <h1>{isEn ? 'CMS Content Manager' : 'Kelola Konten Website'}</h1>
          <p className="small">
            {isEn ? 'Signed in as' : 'Masuk sebagai'} <strong>{overview.user.username}</strong>
          </p>
        </div>
        <div className="crud-actions">
          <a className="btn btn-outline btn-sm" href="/admin/" target="_blank" rel="noopener noreferrer">
            Django Admin ↗
          </a>
          <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
            {isEn ? 'Sign Out' : 'Keluar'}
          </button>
        </div>
      </div>

      <div className="crud-kpi-grid">
        <div className="card crud-kpi"><strong>{c.packages}</strong><span>{isEn ? 'Packages' : 'Paket Wisata'}</span></div>
        <div className="card crud-kpi"><strong>{c.gallery_photos}</strong><span>{isEn ? 'Gallery Photos' : 'Foto Galeri'}</span></div>
        <div className="card crud-kpi"><strong>{c.testimonials}</strong><span>{isEn ? 'Testimonials' : 'Testimoni'}</span></div>
        <div className="card crud-kpi"><strong>{c.inquiries_new}</strong><span>{isEn ? 'New Inquiries' : 'Inquiry Baru'}</span></div>
      </div>

      <div className="tabs" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'is-active' : ''}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'site' && <SitePanel lang={lang} onSaved={() => { refreshOverview(); refreshSite?.() }} />}
      {tab === 'packages' && <PackagesPanel lang={lang} onChanged={refreshOverview} />}
      {tab === 'gallery' && <GalleryPanel lang={lang} onChanged={refreshOverview} />}
      {tab === 'blog' && <BlogPanel lang={lang} onChanged={refreshOverview} />}
      {tab === 'guides' && <GuidesPanel lang={lang} onChanged={refreshOverview} />}
      {tab === 'reviews' && <ReviewsFaqPanel lang={lang} onChanged={refreshOverview} />}
      {tab === 'inquiries' && <InquiriesPanel lang={lang} onChanged={refreshOverview} />}
    </div>
  )
}
