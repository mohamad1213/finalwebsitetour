import { useEffect, useState } from 'react'
import { manageApi, mediaUrl } from '../../api'
import { autoTranslateFields } from './translateHelper'

const EMPTY = {
  id: null,
  name: '',
  role: 'Tour Guide Borneo',
  role_en: 'Borneo Tour Guide',
  bio: '',
  bio_en: '',
  years_experience: 5,
  specialties: '',
  specialties_en: '',
  languages: 'Indonesia, English',
  license_number: '',
  license_issuer: 'HPI',
  certifications: '',
  certifications_en: '',
  is_active: true,
  order: 0,
}

const GUIDE_TRANSLATE_SPECS = [
  ['role', 'role_en', false],
  ['bio', 'bio_en', false],
  ['specialties', 'specialties_en', false],
  ['certifications', 'certifications_en', true],
]

export default function GuidesPanel({ lang, onChanged }) {
  const isEn = lang === 'en'
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const load = async () => setItems(await manageApi.list('guides'))

  useEffect(() => {
    load().catch((e) => setErr(e.message))
  }, [])

  async function handleAutoTranslate() {
    if (!editing) return
    setTranslating(true)
    setErr('')
    try {
      setEditing(await autoTranslateFields(editing, GUIDE_TRANSLATE_SPECS, true))
    } catch (error) {
      setErr(error.message)
    } finally {
      setTranslating(false)
    }
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setErr('')
    setMsg('')
    try {
      const fd = new FormData()
      Object.keys(EMPTY).forEach((k) => {
        if (k === 'id') return
        if (k === 'is_active') fd.append(k, editing[k] ? 'true' : 'false')
        else fd.append(k, editing[k] ?? '')
      })
      if (photoFile) fd.append('photo', photoFile)
      if (editing.id) await manageApi.update('guides', editing.id, fd)
      else await manageApi.create('guides', fd)
      await load()
      setEditing(null)
      setPhotoFile(null)
      setMsg(isEn ? 'Guide saved & auto-translated!' : 'Profil pemandu disimpan & diterjemahkan!')
      onChanged?.()
    } catch (error) {
      setErr(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(g) {
    if (!window.confirm(isEn ? `Delete guide "${g.name}"?` : `Hapus guide "${g.name}"?`)) return
    await manageApi.remove('guides', g.id)
    await load()
    onChanged?.()
  }

  return (
    <div className="crud-section">
      <div className="crud-toolbar">
        <h2 className="h3">{isEn ? 'Tour Guides' : 'Profil Tour Guide'}</h2>
        <button type="button" className="btn btn-primary" onClick={() => { setPhotoFile(null); setEditing({ ...EMPTY }) }}>
          + {isEn ? 'Add Guide' : 'Tambah Guide'}
        </button>
      </div>
      {msg && <p className="ok-box">{msg}</p>}
      {err && <p className="error-box">{err}</p>}

      {editing && (
        <form className="card form-card form crud-editor" onSubmit={save}>
          <div className="crud-toolbar">
            <strong>{editing.id ? (isEn ? 'Edit Guide' : 'Edit Pemandu') : (isEn ? 'New Guide' : 'Pemandu Baru')}</strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleAutoTranslate} disabled={translating}>
              {translating ? '…' : (isEn ? '✨ Auto-Translate ID → EN' : '✨ Terjemahkan ID → EN')}
            </button>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Name *' : 'Nama *'}<input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
            <label>{isEn ? 'Years Exp' : 'Pengalaman (thn)'}<input type="number" min="0" value={editing.years_experience} onChange={(e) => setEditing({ ...editing, years_experience: e.target.value })} /></label>
            <label>{isEn ? 'Languages' : 'Bahasa'}<input value={editing.languages} onChange={(e) => setEditing({ ...editing, languages: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Role (ID)' : 'Jabatan (ID)'}<input value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} /></label>
            <label>Role (EN)<input value={editing.role_en} onChange={(e) => setEditing({ ...editing, role_en: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>Bio (ID) *<textarea required rows="3" value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} /></label>
            <label>Bio (EN)<textarea rows="3" value={editing.bio_en} onChange={(e) => setEditing({ ...editing, bio_en: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Specialties (ID, comma)' : 'Keahlian (ID, koma)'}<input value={editing.specialties} onChange={(e) => setEditing({ ...editing, specialties: e.target.value })} /></label>
            <label>Specialties (EN, comma)<input value={editing.specialties_en} onChange={(e) => setEditing({ ...editing, specialties_en: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Certifications (ID, 1 per line)' : 'Sertifikasi (ID, 1 per baris)'}<textarea rows="3" placeholder={'Pemandu Wisata Berlisensi HPI\nFirst Aid & CPR'} value={editing.certifications} onChange={(e) => setEditing({ ...editing, certifications: e.target.value })} /></label>
            <label>{isEn ? 'Certifications (EN, 1 per line)' : 'Sertifikasi (EN, 1 per baris)'}<textarea rows="3" value={editing.certifications_en} onChange={(e) => setEditing({ ...editing, certifications_en: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>{isEn ? 'License Number' : 'No. Lisensi'}<input value={editing.license_number} onChange={(e) => setEditing({ ...editing, license_number: e.target.value })} /></label>
            <label>{isEn ? 'License Issuer' : 'Penerbit Lisensi'}<input value={editing.license_issuer} onChange={(e) => setEditing({ ...editing, license_issuer: e.target.value })} /></label>
            <label>{isEn ? 'Guide Photo' : 'Foto Guide'}<input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></label>
          </div>
          <div className="crud-actions">
            <button className="btn btn-primary" disabled={saving}>{saving ? '…' : (isEn ? 'Save' : 'Simpan')}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>{isEn ? 'Cancel' : 'Batal'}</button>
          </div>
        </form>
      )}

      <div className="crud-wrap card">
        <table className="crud">
          <thead>
            <tr>
              <th>{isEn ? 'Photo' : 'Foto'}</th>
              <th>{isEn ? 'Name' : 'Nama'}</th>
              <th>{isEn ? 'Role' : 'Jabatan'}</th>
              <th>{isEn ? 'Languages' : 'Bahasa'}</th>
              <th>{isEn ? 'Actions' : 'Aksi'}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((g) => (
              <tr key={g.id}>
                <td>{g.photo ? <img src={mediaUrl(g.photo)} alt="" className="crud-thumb" /> : '-'}</td>
                <td><strong>{g.name}</strong></td>
                <td>{isEn && g.role_en ? g.role_en : g.role}</td>
                <td>{g.languages}</td>
                <td className="crud-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing({ ...EMPTY, ...g })}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(g)}>{isEn ? 'Del' : 'Hapus'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}