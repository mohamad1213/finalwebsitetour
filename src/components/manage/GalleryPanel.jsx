import { useEffect, useState } from 'react'
import { manageApi, mediaUrl } from '../../api'
import { autoTranslateFields } from './translateHelper'

export default function GalleryPanel({ lang, onChanged }) {
  const isEn = lang === 'en'
  const [categories, setCategories] = useState([])
  const [photos, setPhotos] = useState([])
  const [catName, setCatName] = useState('')
  const [catNameEn, setCatNameEn] = useState('')
  const [photoForm, setPhotoForm] = useState({ category: '', caption: '', caption_en: '', order: 0 })
  const [photoFile, setPhotoFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function load() {
    const [cats, phs] = await Promise.all([
      manageApi.list('gallery-categories'),
      manageApi.list('gallery-photos'),
    ])
    setCategories(cats)
    setPhotos(phs)
    setPhotoForm((f) => ({ ...f, category: f.category || cats[0]?.id || '' }))
  }

  useEffect(() => {
    load().catch((e) => setErr(e.message))
  }, [])

  async function addCategory(e) {
    e.preventDefault()
    if (!catName.trim()) return
    setBusy(true)
    setErr('')
    try {
      await manageApi.create('gallery-categories', { name: catName.trim(), name_en: catNameEn.trim() })
      setCatName('')
      setCatNameEn('')
      await load()
      setMsg(isEn ? 'Category added & translated.' : 'Kategori galeri ditambahkan.')
      onChanged?.()
    } catch (error) {
      setErr(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function removeCategory(cat) {
    if (!window.confirm(isEn ? `Delete category "${cat.name}" and its photos?` : `Hapus kategori "${cat.name}" beserta fotonya?`)) return
    await manageApi.remove('gallery-categories', cat.id)
    await load()
    onChanged?.()
  }

  async function translateCaption() {
    if (!photoForm.caption.trim()) return
    setBusy(true)
    try {
      setPhotoForm(await autoTranslateFields(photoForm, [['caption', 'caption_en', false]], true))
    } finally {
      setBusy(false)
    }
  }

  async function uploadPhoto(e) {
    e.preventDefault()
    if (!photoFile || !photoForm.category) {
      setErr(isEn ? 'Select a category and photo file.' : 'Pilih kategori dan file foto.')
      return
    }
    setBusy(true)
    setErr('')
    setMsg('')
    try {
      const fd = new FormData()
      fd.append('category', photoForm.category)
      fd.append('caption', photoForm.caption)
      fd.append('caption_en', photoForm.caption_en)
      fd.append('order', photoForm.order || 0)
      fd.append('image', photoFile)
      await manageApi.create('gallery-photos', fd)
      setPhotoFile(null)
      setPhotoForm((f) => ({ ...f, caption: '', caption_en: '' }))
      await load()
      setMsg(isEn ? 'Photo uploaded, optimized to WebP & translated!' : 'Foto berhasil diunggah, dioptimasi WebP & diterjemahkan!')
      onChanged?.()
    } catch (error) {
      setErr(error.fields ? JSON.stringify(error.fields) : error.message)
    } finally {
      setBusy(false)
    }
  }

  async function removePhoto(ph) {
    if (!window.confirm(isEn ? 'Delete this photo?' : 'Hapus foto ini?')) return
    await manageApi.remove('gallery-photos', ph.id)
    await load()
    onChanged?.()
  }

  return (
    <div className="crud-section">
      {msg && <p className="ok-box">{msg}</p>}
      {err && <p className="error-box">{err}</p>}

      <div className="crud-two-col">
        <form className="card form-card form" onSubmit={addCategory}>
          <h2 className="h3">{isEn ? 'Gallery Categories' : 'Kategori Galeri'}</h2>
          <div className="form-row">
            <label>
              {isEn ? 'Name (ID) *' : 'Nama Kategori (ID) *'}
              <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Tanjung Puting" />
            </label>
            <label>
              {isEn ? 'Name (EN)' : 'Nama Kategori (EN)'}
              <input value={catNameEn} onChange={(e) => setCatNameEn(e.target.value)} placeholder={isEn ? 'Auto if blank' : 'Otomatis jika kosong'} />
            </label>
          </div>
          <button className="btn btn-outline" disabled={busy}>+ {isEn ? 'Add Category' : 'Tambah Kategori'}</button>

          <ul className="crud-cat-list">
            {categories.map((c) => (
              <li key={c.id}>
                <span><strong>{isEn && c.name_en ? c.name_en : c.name}</strong> <small>({c.photo_count})</small></span>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeCategory(c)}>×</button>
              </li>
            ))}
          </ul>
        </form>

        <form className="card form-card form" onSubmit={uploadPhoto}>
          <div className="crud-toolbar">
            <h2 className="h3">{isEn ? 'Upload Gallery Photo' : 'Upload Foto Galeri'}</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={translateCaption} disabled={busy}>
              ✨ ID → EN
            </button>
          </div>
          <label>
            {isEn ? 'Category *' : 'Kategori *'}
            <select required value={photoForm.category} onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })}>
              <option value="">{isEn ? '-- Choose --' : '-- Pilih --'}</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{isEn && c.name_en ? c.name_en : c.name}</option>)}
            </select>
          </label>
          <div className="form-row">
            <label>Caption (ID)<input value={photoForm.caption} onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })} /></label>
            <label>Caption (EN)<input value={photoForm.caption_en} onChange={(e) => setPhotoForm({ ...photoForm, caption_en: e.target.value })} placeholder={isEn ? 'Auto if blank' : 'Otomatis jika kosong'} /></label>
          </div>
          <label>
            {isEn ? 'Image File (auto-compressed WebP) *' : 'File Foto (otomatis dikompres WebP) *'}
            <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? (isEn ? 'Uploading…' : 'Mengunggah…') : (isEn ? 'Upload Photo' : 'Unggah Foto')}
          </button>
        </form>
      </div>

      <div className="crud-photo-grid">
        {photos.map((ph) => (
          <div key={ph.id} className="card crud-photo-card">
            <img src={mediaUrl(ph.image)} alt={ph.caption || ph.category_name} />
            <div className="crud-photo-meta">
              <span className="small">{ph.category_name}</span>
              <p>{(isEn && ph.caption_en ? ph.caption_en : ph.caption) || '-'}</p>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => removePhoto(ph)}>
                {isEn ? 'Delete' : 'Hapus'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}