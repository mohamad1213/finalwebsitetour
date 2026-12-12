import { useEffect, useState } from 'react'
import { manageApi, mediaUrl, rupiah } from '../../api'
import { autoTranslateFields } from './translateHelper'

const EMPTY_PKG = {
  id: null,
  name: '',
  name_en: '',
  category: 'nature',
  destination: '',
  destination_en: '',
  summary: '',
  summary_en: '',
  description: '',
  description_en: '',
  duration_days: 1,
  duration_nights: 0,
  price_from: 1000000,
  price_note: 'per orang, min. 2 peserta',
  price_note_en: 'per person, min. 2 guests',
  highlights: '',
  highlights_en: '',
  includes: '',
  includes_en: '',
  excludes: '',
  excludes_en: '',
  is_featured: true,
  is_active: true,
  order: 0,
  itinerary: [],
}

const PKG_TRANSLATE_SPECS = [
  ['name', 'name_en', false],
  ['destination', 'destination_en', false],
  ['summary', 'summary_en', false],
  ['description', 'description_en', false],
  ['price_note', 'price_note_en', false],
  ['highlights', 'highlights_en', true],
  ['includes', 'includes_en', true],
  ['excludes', 'excludes_en', true],
]

export default function PackagesPanel({ lang, onChanged }) {
  const isEn = lang === 'en'
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function load() {
    const data = await manageApi.list('packages')
    setItems(data)
  }

  useEffect(() => {
    load().catch((e) => setErr(e.message))
  }, [])

  function openNew() {
    setCoverFile(null)
    setMsg('')
    setErr('')
    setEditing({ ...EMPTY_PKG, itinerary: [{ day_number: 1, title: '', title_en: '', description: '', description_en: '' }] })
  }

  function openEdit(pkg) {
    setCoverFile(null)
    setMsg('')
    setErr('')
    setEditing({
      ...EMPTY_PKG,
      ...pkg,
      itinerary: pkg.itinerary?.length ? pkg.itinerary : [],
    })
  }

  async function handleAutoTranslate() {
    if (!editing) return
    setTranslating(true)
    setErr('')
    try {
      const nextPkg = await autoTranslateFields(editing, PKG_TRANSLATE_SPECS, true)
      const nextDays = await Promise.all(
        (nextPkg.itinerary || []).map((d) =>
          autoTranslateFields(d, [['title', 'title_en', false], ['description', 'description_en', false]], true)
        )
      )
      setEditing({ ...nextPkg, itinerary: nextDays })
      setMsg(isEn ? 'English fields updated! Review and click Save.' : 'Terjemahan English diperbarui! Cek lalu klik Simpan.')
    } catch (error) {
      setErr(error.message)
    } finally {
      setTranslating(false)
    }
  }

  async function savePackage(e) {
    e.preventDefault()
    setSaving(true)
    setErr('')
    setMsg('')
    try {
      const fd = new FormData()
      const fields = [
        'name', 'name_en', 'category', 'destination', 'destination_en',
        'summary', 'summary_en', 'description', 'description_en',
        'duration_days', 'duration_nights', 'price_from', 'price_note', 'price_note_en',
        'highlights', 'highlights_en', 'includes', 'includes_en',
        'excludes', 'excludes_en', 'order',
      ]
      fields.forEach((k) => fd.append(k, editing[k] ?? ''))
      fd.append('is_featured', editing.is_featured ? 'true' : 'false')
      fd.append('is_active', editing.is_active ? 'true' : 'false')
      fd.append('itinerary_data', JSON.stringify(editing.itinerary || []))
      if (coverFile) fd.append('cover_image', coverFile)

      if (editing.id) {
        await manageApi.update('packages', editing.id, fd)
      } else {
        await manageApi.create('packages', fd)
      }
      await load()
      setEditing(null)
      setMsg(isEn ? 'Package saved & auto-translated!' : 'Paket wisata berhasil disimpan & diterjemahkan!')
      onChanged?.()
    } catch (error) {
      setErr(error.fields ? JSON.stringify(error.fields) : error.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleFlag(pkg, key) {
    await manageApi.update('packages', pkg.id, { [key]: !pkg[key] })
    await load()
    onChanged?.()
  }

  async function remove(pkg) {
    if (!window.confirm(isEn ? `Delete "${pkg.name}"?` : `Hapus paket "${pkg.name}"?`)) return
    await manageApi.remove('packages', pkg.id)
    await load()
    onChanged?.()
  }

  function addDay() {
    setEditing((p) => ({
      ...p,
      itinerary: [
        ...p.itinerary,
        { day_number: p.itinerary.length + 1, title: '', title_en: '', description: '', description_en: '' },
      ],
    }))
  }

  function updateDay(idx, field, val) {
    setEditing((p) => ({
      ...p,
      itinerary: p.itinerary.map((d, i) => (i === idx ? { ...d, [field]: val } : d)),
    }))
  }

  function removeDay(idx) {
    setEditing((p) => ({
      ...p,
      itinerary: p.itinerary.filter((_, i) => i !== idx),
    }))
  }

  return (
    <div className="crud-section">
      <div className="crud-toolbar">
        <div>
          <h2 className="h3">{isEn ? 'Tour Packages' : 'Daftar Paket Wisata'}</h2>
          <p className="small">
            {isEn
              ? 'Leave English fields blank to auto-translate on save, or edit both languages manually.'
              : 'Kosongkan kolom English agar diterjemahkan otomatis saat disimpan, atau isi manual.'}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          + {isEn ? 'Add Package' : 'Tambah Paket'}
        </button>
      </div>

      {msg && <p className="ok-box">{msg}</p>}
      {err && !editing && <p className="error-box">{err}</p>}

      {editing && (
        <form className="card form-card form crud-editor" onSubmit={savePackage}>
          <div className="crud-toolbar">
            <h3 className="h3">{editing.id ? (isEn ? 'Edit Package' : 'Edit Paket') : (isEn ? 'New Package' : 'Paket Baru')}</h3>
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
            <label>{isEn ? 'Package Name (ID) *' : 'Nama Paket (ID) *'}<input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
            <label>{isEn ? 'Package Name (EN)' : 'Nama Paket (EN)'}<input value={editing.name_en} onChange={(e) => setEditing({ ...editing, name_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Category' : 'Kategori'}
              <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                <option value="nature">{isEn ? 'Nature & Wildlife' : 'Alam & Satwa'}</option>
                <option value="trekking">Trekking</option>
                <option value="culture">{isEn ? 'Culture & Heritage' : 'Budaya & Sejarah'}</option>
                <option value="culinary">{isEn ? 'Culinary' : 'Kuliner'}</option>
                <option value="city">City Tour</option>
                <option value="other">{isEn ? 'Other' : 'Lainnya'}</option>
              </select>
            </label>
            <label>{isEn ? 'Destination (ID) *' : 'Destinasi (ID) *'}<input required value={editing.destination} onChange={(e) => setEditing({ ...editing, destination: e.target.value })} /></label>
            <label>{isEn ? 'Destination (EN)' : 'Destinasi (EN)'}<input value={editing.destination_en} onChange={(e) => setEditing({ ...editing, destination_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Days' : 'Durasi (Hari)'}<input type="number" min="1" value={editing.duration_days} onChange={(e) => setEditing({ ...editing, duration_days: e.target.value })} /></label>
            <label>{isEn ? 'Nights' : 'Durasi (Malam)'}<input type="number" min="0" value={editing.duration_nights} onChange={(e) => setEditing({ ...editing, duration_nights: e.target.value })} /></label>
            <label>{isEn ? 'Price From (IDR) *' : 'Harga Mulai (Rp) *'}<input required type="number" min="0" value={editing.price_from} onChange={(e) => setEditing({ ...editing, price_from: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Price Note (ID)' : 'Catatan Harga (ID)'}<input value={editing.price_note} onChange={(e) => setEditing({ ...editing, price_note: e.target.value })} /></label>
            <label>{isEn ? 'Price Note (EN)' : 'Catatan Harga (EN)'}<input value={editing.price_note_en} onChange={(e) => setEditing({ ...editing, price_note_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Short Summary (ID) *' : 'Ringkasan Singkat (ID) *'}<input required maxLength={220} value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} /></label>
            <label>{isEn ? 'Short Summary (EN)' : 'Ringkasan Singkat (EN)'}<input maxLength={220} value={editing.summary_en} onChange={(e) => setEditing({ ...editing, summary_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Full Description (ID)' : 'Deskripsi Lengkap (ID)'}<textarea rows="3" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
            <label>{isEn ? 'Full Description (EN)' : 'Deskripsi Lengkap (EN)'}<textarea rows="3" value={editing.description_en} onChange={(e) => setEditing({ ...editing, description_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Highlights (ID, 1/line)' : 'Highlights (ID, 1/baris)'}<textarea rows="3" value={editing.highlights} onChange={(e) => setEditing({ ...editing, highlights: e.target.value })} /></label>
            <label>{isEn ? 'Highlights (EN, 1/line)' : 'Highlights (EN, 1/baris)'}<textarea rows="3" value={editing.highlights_en} onChange={(e) => setEditing({ ...editing, highlights_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Include (ID, 1/line)' : 'Termasuk / Include (ID, 1/baris)'}<textarea rows="3" value={editing.includes} onChange={(e) => setEditing({ ...editing, includes: e.target.value })} /></label>
            <label>{isEn ? 'Include (EN, 1/line)' : 'Termasuk / Include (EN, 1/baris)'}<textarea rows="3" value={editing.includes_en} onChange={(e) => setEditing({ ...editing, includes_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>{isEn ? 'Exclude (ID, 1/line)' : 'Tidak Termasuk / Exclude (ID, 1/baris)'}<textarea rows="2" value={editing.excludes} onChange={(e) => setEditing({ ...editing, excludes: e.target.value })} /></label>
            <label>{isEn ? 'Exclude (EN, 1/line)' : 'Tidak Termasuk / Exclude (EN, 1/baris)'}<textarea rows="2" value={editing.excludes_en} onChange={(e) => setEditing({ ...editing, excludes_en: e.target.value })} /></label>
          </div>

          <div className="form-row">
            <label>
              {isEn ? 'Cover Photo' : 'Foto Sampul'}
              {editing.cover_image && typeof editing.cover_image === 'string' && (
                <img src={mediaUrl(editing.cover_image)} alt="" className="crud-thumb-lg" />
              )}
              <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
            </label>
            <label className="crud-checks">
              <span>
                <input type="checkbox" checked={!!editing.is_featured} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} />{' '}
                {isEn ? 'Show on Home' : 'Tampilkan di Beranda'}
              </span>
              <span>
                <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />{' '}
                {isEn ? 'Active' : 'Aktif'}
              </span>
            </label>
          </div>

          <div className="crud-subbox">
            <div className="crud-toolbar">
              <strong>Itinerary</strong>
              <button type="button" className="btn btn-outline btn-sm" onClick={addDay}>+ {isEn ? 'Add Day' : 'Tambah Hari'}</button>
            </div>
            {editing.itinerary.map((d, idx) => (
              <div key={idx} className="crud-day-row">
                <div className="form-row">
                  <label>{isEn ? 'Day #' : 'Hari ke-'}<input type="number" min="1" value={d.day_number} onChange={(e) => updateDay(idx, 'day_number', Number(e.target.value) || 1)} /></label>
                  <label>{isEn ? 'Title (ID)' : 'Judul (ID)'}<input value={d.title} onChange={(e) => updateDay(idx, 'title', e.target.value)} /></label>
                  <label>{isEn ? 'Title (EN)' : 'Judul (EN)'}<input value={d.title_en || ''} onChange={(e) => updateDay(idx, 'title_en', e.target.value)} /></label>
                </div>
                <div className="form-row">
                  <label>{isEn ? 'Activity (ID)' : 'Kegiatan (ID)'}<textarea rows="2" value={d.description} onChange={(e) => updateDay(idx, 'description', e.target.value)} /></label>
                  <label>{isEn ? 'Activity (EN)' : 'Kegiatan (EN)'}<textarea rows="2" value={d.description_en || ''} onChange={(e) => updateDay(idx, 'description_en', e.target.value)} /></label>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => removeDay(idx)}>
                  {isEn ? 'Remove Day' : 'Hapus Hari'}
                </button>
              </div>
            ))}
          </div>

          {err && <p className="error-box">{err}</p>}
          <button className="btn btn-primary" disabled={saving}>
            {saving ? (isEn ? 'Saving…' : 'Menyimpan…') : (isEn ? 'Save Package' : 'Simpan Paket')}
          </button>
        </form>
      )}

      <div className="crud-wrap card">
        <table className="crud">
          <thead>
            <tr>
              <th>{isEn ? 'Photo' : 'Foto'}</th>
              <th>{isEn ? 'Package' : 'Paket'}</th>
              <th>{isEn ? 'Price' : 'Harga'}</th>
              <th>{isEn ? 'Home' : 'Beranda'}</th>
              <th>{isEn ? 'Status' : 'Aktif'}</th>
              <th>{isEn ? 'Actions' : 'Aksi'}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.cover_image ? <img src={mediaUrl(p.cover_image)} alt="" className="crud-thumb" /> : '-'}</td>
                <td>
                  <strong>{isEn && p.name_en ? p.name_en : p.name}</strong>
                  <div className="small">{isEn && p.destination_en ? p.destination_en : p.destination} · {p.duration_days}D/{p.duration_nights}N</div>
                </td>
                <td>{rupiah(p.price_from)}</td>
                <td>
                  <button type="button" className={`pill-toggle ${p.is_featured ? 'on' : ''}`} onClick={() => toggleFlag(p, 'is_featured')}>
                    {p.is_featured ? (isEn ? 'Yes' : 'Ya') : (isEn ? 'No' : 'Tidak')}
                  </button>
                </td>
                <td>
                  <button type="button" className={`pill-toggle ${p.is_active ? 'on' : ''}`} onClick={() => toggleFlag(p, 'is_active')}>
                    {p.is_active ? (isEn ? 'Active' : 'Aktif') : (isEn ? 'Off' : 'Nonaktif')}
                  </button>
                </td>
                <td className="crud-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(p)}>{isEn ? 'Del' : 'Hapus'}</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="6" className="center small">{isEn ? 'No packages yet.' : 'Belum ada paket.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}