import { useEffect, useState } from 'react'
import { manageApi, mediaUrl } from '../../api'
import { DESTINATIONS } from '../../data/destinations'
import { autoTranslateFields } from './translateHelper'

const EMPTY_POST = {
  id: null,
  title: '',
  title_en: '',
  excerpt: '',
  excerpt_en: '',
  content: '',
  content_en: '',
  author_name: 'Rudi Borneo',
  destination_slug: '',
  related_package: '',
  is_published: true,
}

const BLOG_TRANSLATE_SPECS = [
  ['title', 'title_en', false],
  ['excerpt', 'excerpt_en', false],
  ['content', 'content_en', true],
]

export default function BlogPanel({ lang, onChanged }) {
  const isEn = lang === 'en'
  const [posts, setPosts] = useState([])
  const [packages, setPackages] = useState([])
  const [editing, setEditing] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function load() {
    const [pList, pkgList] = await Promise.all([
      manageApi.list('posts'),
      manageApi.list('packages'),
    ])
    setPosts(pList)
    setPackages(pkgList)
  }

  useEffect(() => {
    load().catch((e) => setErr(e.message))
  }, [])

  function openNew() {
    setCoverFile(null)
    setMsg('')
    setErr('')
    setEditing({ ...EMPTY_POST })
  }

  function openEdit(post) {
    setCoverFile(null)
    setMsg('')
    setErr('')
    setEditing({
      ...EMPTY_POST,
      ...post,
      related_package: post.related_package || '',
    })
  }

  async function handleAutoTranslate() {
    if (!editing) return
    setTranslating(true)
    setErr('')
    try {
      setEditing(await autoTranslateFields(editing, BLOG_TRANSLATE_SPECS, true))
      setMsg(isEn ? 'English fields updated! Review and click Save.' : 'Terjemahan English diperbarui! Cek lalu klik Simpan.')
    } catch (error) {
      setErr(error.message)
    } finally {
      setTranslating(false)
    }
  }

  async function savePost(e) {
    e.preventDefault()
    setSaving(true)
    setErr('')
    setMsg('')
    try {
      const fd = new FormData()
      const fields = [
        'title', 'title_en', 'excerpt', 'excerpt_en', 'content', 'content_en',
        'author_name', 'destination_slug', 'related_package',
      ]
      fields.forEach((k) => fd.append(k, editing[k] ?? ''))
      fd.append('is_published', editing.is_published ? 'true' : 'false')
      if (coverFile) fd.append('cover_image', coverFile)

      if (editing.id) {
        await manageApi.update('posts', editing.id, fd)
      } else {
        await manageApi.create('posts', fd)
      }
      await load()
      setEditing(null)
      setMsg(isEn ? 'Blog post saved & translated!' : 'Artikel blog berhasil disimpan & diterjemahkan!')
      onChanged?.()
    } catch (error) {
      setErr(error.fields ? JSON.stringify(error.fields) : error.message)
    } finally {
      setSaving(false)
    }
  }

  async function togglePublished(post) {
    await manageApi.update('posts', post.id, { is_published: !post.is_published })
    await load()
    onChanged?.()
  }

  async function remove(post) {
    if (!window.confirm(isEn ? `Delete article "${post.title}"?` : `Hapus artikel "${post.title}"?`)) return
    await manageApi.remove('posts', post.id)
    await load()
    onChanged?.()
  }

  return (
    <div className="crud-section">
      <div className="crud-toolbar">
        <div>
          <h2 className="h3">{isEn ? 'Blog Articles' : 'Artikel Blog'}</h2>
          <p className="small">
            {isEn
              ? 'Write travel guides for Borneo SEO. Leave English blank to auto-translate on save.'
              : 'Tulis artikel panduan wisata Borneo. Kosongkan kolom English untuk terjemahan otomatis saat simpan.'}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          + {isEn ? 'Add Article' : 'Tambah Artikel'}
        </button>
      </div>

      {msg && <p className="ok-box">{msg}</p>}
      {err && !editing && <p className="error-box">{err}</p>}

      {editing && (
        <form className="card form-card form crud-editor" onSubmit={savePost}>
          <div className="crud-toolbar">
            <h3 className="h3">{editing.id ? (isEn ? 'Edit Article' : 'Edit Artikel') : (isEn ? 'New Article' : 'Artikel Baru')}</h3>
            <div className="crud-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={handleAutoTranslate} disabled={translating}>
                {translating ? '…' : (isEn ? '✨ Auto-Translate ID → EN' : '✨ Terjemahkan ID → EN')}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>
                {isEn ? 'Cancel' : 'Batal'}
              </button>
            </div>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Title (ID) *' : 'Judul (ID) *'}
              <input required maxLength={180} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </label>
            <label>
              {isEn ? 'Title (EN)' : 'Judul (EN)'}
              <input maxLength={180} value={editing.title_en} onChange={(e) => setEditing({ ...editing, title_en: e.target.value })} />
            </label>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Summary / Excerpt (ID) *' : 'Ringkasan (ID) *'}
              <input required maxLength={260} value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
            </label>
            <label>
              {isEn ? 'Summary / Excerpt (EN)' : 'Ringkasan (EN)'}
              <input maxLength={260} value={editing.excerpt_en} onChange={(e) => setEditing({ ...editing, excerpt_en: e.target.value })} />
            </label>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Content (ID) *' : 'Isi Artikel (ID) *'}
              <textarea required rows="6" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
            </label>
            <label>
              {isEn ? 'Content (EN)' : 'Isi Artikel (EN)'}
              <textarea rows="6" value={editing.content_en} onChange={(e) => setEditing({ ...editing, content_en: e.target.value })} />
            </label>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Author' : 'Penulis'}
              <input value={editing.author_name} onChange={(e) => setEditing({ ...editing, author_name: e.target.value })} />
            </label>
            <label>
              {isEn ? 'Related Destination' : 'Destinasi Terkait'}
              <select value={editing.destination_slug} onChange={(e) => setEditing({ ...editing, destination_slug: e.target.value })}>
                <option value="">{isEn ? '-- None --' : '-- Tidak ada --'}</option>
                {DESTINATIONS.map((d) => (
                  <option key={d.slug} value={d.slug}>{isEn ? d.name_en : d.name}</option>
                ))}
              </select>
            </label>
            <label>
              {isEn ? 'Related Package' : 'Paket Terkait'}
              <select value={editing.related_package} onChange={(e) => setEditing({ ...editing, related_package: e.target.value })}>
                <option value="">{isEn ? '-- None --' : '-- Tidak ada --'}</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>{isEn && p.name_en ? p.name_en : p.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Cover Image' : 'Foto Sampul'}
              {editing.cover_image && typeof editing.cover_image === 'string' && (
                <img src={mediaUrl(editing.cover_image)} alt="" className="crud-thumb-lg" />
              )}
              <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
            </label>
            <label className="crud-checks">
              <span>
                <input type="checkbox" checked={!!editing.is_published} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} />{' '}
                {isEn ? 'Published' : 'Terbitkan'}
              </span>
            </label>
          </div>

          {err && <p className="error-box">{err}</p>}
          <button className="btn btn-primary" disabled={saving}>
            {saving ? (isEn ? 'Saving…' : 'Menyimpan…') : (isEn ? 'Save Article' : 'Simpan Artikel')}
          </button>
        </form>
      )}

      <div className="crud-wrap card">
        <table className="crud">
          <thead>
            <tr>
              <th>{isEn ? 'Photo' : 'Foto'}</th>
              <th>{isEn ? 'Title' : 'Judul'}</th>
              <th>{isEn ? 'Date' : 'Tanggal'}</th>
              <th>Status</th>
              <th>{isEn ? 'Actions' : 'Aksi'}</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>{post.cover_image ? <img src={mediaUrl(post.cover_image)} alt="" className="crud-thumb" /> : '-'}</td>
                <td>
                  <strong>{isEn && post.title_en ? post.title_en : post.title}</strong>
                  <div className="small">/blog/{post.slug}</div>
                </td>
                <td className="small">{post.published_at}</td>
                <td>
                  <button type="button" className={`pill-toggle ${post.is_published ? 'on' : ''}`} onClick={() => togglePublished(post)}>
                    {post.is_published ? (isEn ? 'Live' : 'Terbit') : 'Draft'}
                  </button>
                </td>
                <td className="crud-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(post)}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(post)}>{isEn ? 'Del' : 'Hapus'}</button>
                </td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr><td colSpan="5" className="center small">{isEn ? 'No articles yet.' : 'Belum ada artikel blog.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}