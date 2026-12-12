import { useEffect, useState } from 'react'
import { manageApi, mediaUrl } from '../../api'
import { autoTranslateFields } from './translateHelper'

const SITE_TRANSLATE_SPECS = [
  ['tagline', 'tagline_en', false],
  ['hero_title', 'hero_title_en', false],
  ['hero_subtitle', 'hero_subtitle_en', false],
  ['address', 'address_en', false],
  ['terms_conditions', 'terms_conditions_en', true],
  ['meta_title', 'meta_title_en', false],
  ['meta_description', 'meta_description_en', false],
]

export default function SitePanel({ lang, onSaved }) {
  const [form, setForm] = useState(null)
  const [heroFile, setHeroFile] = useState(null)
  const [ogFile, setOgFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const isEn = lang === 'en'

  useEffect(() => {
    manageApi.getSite().then(setForm).catch((e) => setErr(e.message))
  }, [])

  if (!form) return err ? <p className="error-box">{err}</p> : <p className="small">{isEn ? 'Loading…' : 'Memuat…'}</p>

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleAutoTranslate() {
    setTranslating(true)
    setErr('')
    setMsg('')
    try {
      const updated = await autoTranslateFields(form, SITE_TRANSLATE_SPECS, true)
      setForm(updated)
      setMsg(isEn ? 'English fields updated! Review and click Save.' : 'Terjemahan English diperbarui! Cek lalu klik Simpan.')
    } catch (error) {
      setErr(error.message)
    } finally {
      setTranslating(false)
    }
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    setErr('')
    try {
      const fd = new FormData()
      const keys = [
        'brand_name', 'tagline', 'tagline_en', 'hero_title', 'hero_title_en',
        'hero_subtitle', 'hero_subtitle_en', 'whatsapp_number', 'contact_email',
        'address', 'address_en', 'facebook_url', 'facebook_page_name',
        'instagram_url', 'tripadvisor_url', 'google_review_url',
        'guests_served', 'tours_completed', 'years_experience', 'average_rating',
        'terms_conditions', 'terms_conditions_en', 'meta_title', 'meta_title_en',
        'meta_description', 'meta_description_en', 'google_analytics_id',
      ]
      keys.forEach((k) => fd.append(k, form[k] ?? ''))
      if (heroFile) fd.append('hero_image', heroFile)
      if (ogFile) fd.append('og_image', ogFile)
      const updated = await manageApi.updateSite(fd)
      setForm(updated)
      setHeroFile(null)
      setOgFile(null)
      setMsg(isEn ? 'Settings saved & synced!' : 'Pengaturan berhasil disimpan & disinkronkan!')
      onSaved?.()
    } catch (error) {
      setErr(error.fields ? JSON.stringify(error.fields) : error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form-card form" onSubmit={submit}>
      <div className="crud-toolbar">
        <div>
          <h2 className="h3">{isEn ? 'Site Settings, Borneo Hero & Facebook' : 'Pengaturan Situs, Hero Borneo & Facebook'}</h2>
          <p className="small">{isEn ? 'Leave English fields blank to auto-translate on save, or click Auto-Translate.' : 'Kosongkan kolom English agar diterjemahkan otomatis saat disimpan, atau klik Auto-Translate.'}</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleAutoTranslate} disabled={translating}>
          {translating ? '…' : (isEn ? '✨ Auto-Translate ID → EN' : '✨ Terjemahkan ID → EN')}
        </button>
      </div>

      <div className="form-row">
        <label>
          {isEn ? 'Brand Name' : 'Nama Brand'}
          <input required value={form.brand_name || ''} onChange={set('brand_name')} />
        </label>
        <label>
          {isEn ? 'WhatsApp Number (628...)' : 'Nomor WhatsApp (628...)'}
          <input required value={form.whatsapp_number || ''} onChange={set('whatsapp_number')} />
        </label>
      </div>

      <div className="form-row">
        <label>Tagline (ID)<input value={form.tagline || ''} onChange={set('tagline')} /></label>
        <label>Tagline (EN)<input value={form.tagline_en || ''} onChange={set('tagline_en')} /></label>
      </div>

      <div className="form-row">
        <label>{isEn ? 'Hero Title (ID)' : 'Judul Hero (ID)'}<input value={form.hero_title || ''} onChange={set('hero_title')} /></label>
        <label>{isEn ? 'Hero Title (EN)' : 'Judul Hero (EN)'}<input value={form.hero_title_en || ''} onChange={set('hero_title_en')} /></label>
      </div>

      <div className="form-row">
        <label>{isEn ? 'Hero Subtitle (ID)' : 'Subjudul Hero (ID)'}<textarea rows="2" value={form.hero_subtitle || ''} onChange={set('hero_subtitle')} /></label>
        <label>{isEn ? 'Hero Subtitle (EN)' : 'Subjudul Hero (EN)'}<textarea rows="2" value={form.hero_subtitle_en || ''} onChange={set('hero_subtitle_en')} /></label>
      </div>

      <label>
        {isEn ? 'Hero Background Photo' : 'Foto Background Hero'}
        {form.hero_image && <img src={mediaUrl(form.hero_image)} alt="Hero preview" className="crud-thumb-lg" />}
        <input type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} />
      </label>

      <hr />
      <h3 className="h3">{isEn ? 'Facebook & Social Contact' : 'Informasi Facebook & Kontak Sosial'}</h3>

      <div className="form-row">
        <label>
          {isEn ? 'Facebook URL' : 'URL Facebook'}
          <input type="url" placeholder="https://www.facebook.com/..." value={form.facebook_url || ''} onChange={set('facebook_url')} />
        </label>
        <label>
          {isEn ? 'Facebook Display Name' : 'Nama Tampilan Facebook'}
          <input placeholder="Rudi Tour Guide Borneo" value={form.facebook_page_name || ''} onChange={set('facebook_page_name')} />
        </label>
      </div>

      <div className="form-row">
        <label>Email<input type="email" value={form.contact_email || ''} onChange={set('contact_email')} /></label>
        <label>Instagram URL<input type="url" value={form.instagram_url || ''} onChange={set('instagram_url')} /></label>
        <label>Google Maps / Review URL<input type="url" value={form.google_review_url || ''} onChange={set('google_review_url')} /></label>
      </div>

      <div className="form-row">
        <label>{isEn ? 'Operating Area (ID)' : 'Wilayah Operasi (ID)'}<input value={form.address || ''} onChange={set('address')} /></label>
        <label>{isEn ? 'Operating Area (EN)' : 'Wilayah Operasi (EN)'}<input value={form.address_en || ''} onChange={set('address_en')} /></label>
      </div>

      <hr />
      <h3 className="h3">{isEn ? 'Browser Tab Title & Link Preview (SEO)' : 'Judul Tab Browser & Preview Link (SEO)'}</h3>

      <div className="form-row">
        <label>
          {isEn ? 'Page Title / Meta Title (ID)' : 'Judul Halaman / Meta Title (ID)'}
          <input maxLength={60} placeholder="Rudi Tour Guide Borneo - Paket Wisata Kalimantan" value={form.meta_title || ''} onChange={set('meta_title')} />
        </label>
        <label>
          {isEn ? 'Page Title / Meta Title (EN)' : 'Judul Halaman / Meta Title (EN)'}
          <input maxLength={60} placeholder="Rudi Tour Guide Borneo - Kalimantan Tours" value={form.meta_title_en || ''} onChange={set('meta_title_en')} />
        </label>
      </div>

      <div className="form-row">
        <label>
          {isEn ? 'Meta Description (ID)' : 'Deskripsi Singkat / Meta Description (ID)'}
          <textarea rows="2" maxLength={155} value={form.meta_description || ''} onChange={set('meta_description')} />
        </label>
        <label>
          {isEn ? 'Meta Description (EN)' : 'Deskripsi Singkat / Meta Description (EN)'}
          <textarea rows="2" maxLength={155} value={form.meta_description_en || ''} onChange={set('meta_description_en')} />
        </label>
      </div>

      <label>
        {isEn ? 'Link Preview Image (WhatsApp / Facebook)' : 'Gambar Preview Link (WhatsApp / Facebook)'}
        {form.og_image && <img src={mediaUrl(form.og_image)} alt="Preview" className="crud-thumb-lg" />}
        <input type="file" accept="image/*" onChange={(e) => setOgFile(e.target.files?.[0] || null)} />
      </label>

      <hr />
      <h3 className="h3">{isEn ? 'Statistics & Terms' : 'Statistik & Syarat Ketentuan'}</h3>

      <div className="form-row">
        <label>{isEn ? 'Guests Served' : 'Tamu Dilayani'}<input type="number" min="0" value={form.guests_served ?? 0} onChange={set('guests_served')} /></label>
        <label>{isEn ? 'Tours Completed' : 'Tur Selesai'}<input type="number" min="0" value={form.tours_completed ?? 0} onChange={set('tours_completed')} /></label>
        <label>{isEn ? 'Years Experience' : 'Tahun Pengalaman'}<input type="number" min="0" value={form.years_experience ?? 0} onChange={set('years_experience')} /></label>
        <label>Rating (1.0 - 5.0)<input type="number" step="0.1" min="1" max="5" value={form.average_rating ?? 5} onChange={set('average_rating')} /></label>
      </div>

      <div className="form-row">
        <label>{isEn ? 'Terms & Conditions (ID, 1 per line)' : 'Syarat & Ketentuan (ID, 1 per baris)'}<textarea rows="4" value={form.terms_conditions || ''} onChange={set('terms_conditions')} /></label>
        <label>{isEn ? 'Terms & Conditions (EN, 1 per line)' : 'Syarat & Ketentuan (EN, 1 per baris)'}<textarea rows="4" value={form.terms_conditions_en || ''} onChange={set('terms_conditions_en')} /></label>
      </div>

      {err && <p className="error-box">{err}</p>}
      {msg && <p className="ok-box">{msg}</p>}

      <button className="btn btn-primary" disabled={saving}>
        {saving ? (isEn ? 'Saving…' : 'Menyimpan…') : (isEn ? 'Save Settings' : 'Simpan Pengaturan')}
      </button>
    </form>
  )
}