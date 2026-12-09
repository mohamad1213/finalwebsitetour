import { useEffect, useState } from 'react'
import { manageApi } from '../../api'
import { autoTranslateFields } from './translateHelper'

const EMPTY_REV = { id: null, guest_name: '', origin: '', origin_en: '', source: 'google', rating: 5, quote: '', quote_en: '', is_published: true, order: 0 }
const EMPTY_FAQ = { id: null, category: 'general', question: '', question_en: '', answer: '', answer_en: '', is_published: true, order: 0 }

export default function ReviewsFaqPanel({ lang, onChanged }) {
  const isEn = lang === 'en'
  const [reviews, setReviews] = useState([])
  const [faqs, setFaqs] = useState([])
  const [revEdit, setRevEdit] = useState(null)
  const [faqEdit, setFaqEdit] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function load() {
    const [r, f] = await Promise.all([manageApi.list('testimonials'), manageApi.list('faqs')])
    setReviews(r)
    setFaqs(f)
  }

  useEffect(() => {
    load().catch(() => {})
  }, [])

  async function translateRev() {
    if (!revEdit) return
    setBusy(true)
    try {
      setRevEdit(await autoTranslateFields(revEdit, [['origin', 'origin_en', false], ['quote', 'quote_en', false]], true))
    } finally {
      setBusy(false)
    }
  }

  async function translateFaq() {
    if (!faqEdit) return
    setBusy(true)
    try {
      setFaqEdit(await autoTranslateFields(faqEdit, [['question', 'question_en', false], ['answer', 'answer_en', false]], true))
    } finally {
      setBusy(false)
    }
  }

  async function saveRev(e) {
    e.preventDefault()
    if (revEdit.id) await manageApi.update('testimonials', revEdit.id, revEdit)
    else await manageApi.create('testimonials', revEdit)
    setRevEdit(null)
    setMsg(isEn ? 'Review saved & translated.' : 'Testimoni disimpan & diterjemahkan.')
    await load()
    onChanged?.()
  }

  async function delRev(id) {
    if (!window.confirm(isEn ? 'Delete testimonial?' : 'Hapus testimoni?')) return
    await manageApi.remove('testimonials', id)
    await load()
    onChanged?.()
  }

  async function saveFaq(e) {
    e.preventDefault()
    if (faqEdit.id) await manageApi.update('faqs', faqEdit.id, faqEdit)
    else await manageApi.create('faqs', faqEdit)
    setFaqEdit(null)
    setMsg(isEn ? 'FAQ saved & translated.' : 'FAQ disimpan & diterjemahkan.')
    await load()
    onChanged?.()
  }

  async function delFaq(id) {
    if (!window.confirm(isEn ? 'Delete FAQ?' : 'Hapus FAQ?')) return
    await manageApi.remove('faqs', id)
    await load()
    onChanged?.()
  }

  return (
    <div className="crud-section">
      {msg && <p className="ok-box">{msg}</p>}

      <div className="crud-toolbar">
        <h2 className="h3">{isEn ? 'Guest Testimonials' : 'Testimoni Tamu'}</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setRevEdit({ ...EMPTY_REV })}>
          + {isEn ? 'Add Testimonial' : 'Tambah Testimoni'}
        </button>
      </div>

      {revEdit && (
        <form className="card form-card form crud-editor" onSubmit={saveRev}>
          <div className="crud-toolbar">
            <strong>{revEdit.id ? (isEn ? 'Edit Review' : 'Edit Testimoni') : (isEn ? 'New Review' : 'Testimoni Baru')}</strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={translateRev} disabled={busy}>
              ✨ {isEn ? 'Auto-Translate ID → EN' : 'Terjemahkan ID → EN'}
            </button>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Guest Name *' : 'Nama Tamu *'}<input required value={revEdit.guest_name} onChange={(e) => setRevEdit({ ...revEdit, guest_name: e.target.value })} /></label>
            <label>{isEn ? 'Origin (ID)' : 'Asal (ID)'}<input value={revEdit.origin} onChange={(e) => setRevEdit({ ...revEdit, origin: e.target.value })} /></label>
            <label>Origin (EN)<input value={revEdit.origin_en} onChange={(e) => setRevEdit({ ...revEdit, origin_en: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Source' : 'Sumber'}<select value={revEdit.source} onChange={(e) => setRevEdit({ ...revEdit, source: e.target.value })}>
              <option value="google">Google Review</option>
              <option value="tripadvisor">TripAdvisor</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="other">{isEn ? 'Other' : 'Lainnya'}</option>
            </select></label>
            <label>Rating<input type="number" min="1" max="5" value={revEdit.rating} onChange={(e) => setRevEdit({ ...revEdit, rating: Number(e.target.value) })} /></label>
          </div>
          <div className="form-row">
            <label>Quote (ID) *<textarea required rows="2" value={revEdit.quote} onChange={(e) => setRevEdit({ ...revEdit, quote: e.target.value })} /></label>
            <label>Quote (EN)<textarea rows="2" value={revEdit.quote_en} onChange={(e) => setRevEdit({ ...revEdit, quote_en: e.target.value })} /></label>
          </div>
          <div className="crud-actions">
            <button className="btn btn-primary btn-sm">{isEn ? 'Save' : 'Simpan'}</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setRevEdit(null)}>{isEn ? 'Cancel' : 'Batal'}</button>
          </div>
        </form>
      )}

      <div className="crud-wrap card">
        <table className="crud">
          <thead>
            <tr>
              <th>{isEn ? 'Guest' : 'Tamu'}</th>
              <th>{isEn ? 'Source' : 'Sumber'}</th>
              <th>{isEn ? 'Review' : 'Ulasan'}</th>
              <th>{isEn ? 'Actions' : 'Aksi'}</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.guest_name}</strong><div className="small">{isEn && r.origin_en ? r.origin_en : r.origin}</div></td>
                <td>{r.source} · ★{r.rating}</td>
                <td>{isEn && r.quote_en ? r.quote_en : r.quote}</td>
                <td className="crud-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setRevEdit({ ...EMPTY_REV, ...r })}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => delRev(r.id)}>{isEn ? 'Del' : 'Hapus'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <hr />

      <div className="crud-toolbar">
        <h2 className="h3">FAQ</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setFaqEdit({ ...EMPTY_FAQ })}>
          + {isEn ? 'Add FAQ' : 'Tambah FAQ'}
        </button>
      </div>

      {faqEdit && (
        <form className="card form-card form crud-editor" onSubmit={saveFaq}>
          <div className="crud-toolbar">
            <strong>{faqEdit.id ? 'Edit FAQ' : (isEn ? 'New FAQ' : 'FAQ Baru')}</strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={translateFaq} disabled={busy}>
              ✨ {isEn ? 'Auto-Translate ID → EN' : 'Terjemahkan ID → EN'}
            </button>
          </div>
          <label>
            {isEn ? 'Category' : 'Kategori'}
            <select value={faqEdit.category} onChange={(e) => setFaqEdit({ ...faqEdit, category: e.target.value })}>
              <option value="policy">{isEn ? 'Cancellation & Reschedule' : 'Pembatalan & Reschedule'}</option>
              <option value="payment">{isEn ? 'Payment & Deposit' : 'Pembayaran & DP'}</option>
              <option value="packing">{isEn ? 'Personal Gear' : 'Perlengkapan Pribadi'}</option>
              <option value="general">{isEn ? 'General' : 'Umum'}</option>
            </select>
          </label>
          <div className="form-row">
            <label>{isEn ? 'Question (ID) *' : 'Pertanyaan (ID) *'}<input required value={faqEdit.question} onChange={(e) => setFaqEdit({ ...faqEdit, question: e.target.value })} /></label>
            <label>Question (EN)<input value={faqEdit.question_en} onChange={(e) => setFaqEdit({ ...faqEdit, question_en: e.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>{isEn ? 'Answer (ID) *' : 'Jawaban (ID) *'}<textarea required rows="2" value={faqEdit.answer} onChange={(e) => setFaqEdit({ ...faqEdit, answer: e.target.value })} /></label>
            <label>Answer (EN)<textarea rows="2" value={faqEdit.answer_en} onChange={(e) => setFaqEdit({ ...faqEdit, answer_en: e.target.value })} /></label>
          </div>
          <div className="crud-actions">
            <button className="btn btn-primary btn-sm">{isEn ? 'Save' : 'Simpan'}</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setFaqEdit(null)}>{isEn ? 'Cancel' : 'Batal'}</button>
          </div>
        </form>
      )}

      <div className="crud-wrap card">
        <table className="crud">
          <thead>
            <tr>
              <th>{isEn ? 'Category' : 'Kategori'}</th>
              <th>{isEn ? 'Question' : 'Pertanyaan'}</th>
              <th>{isEn ? 'Actions' : 'Aksi'}</th>
            </tr>
          </thead>
          <tbody>
            {faqs.map((f) => (
              <tr key={f.id}>
                <td>{f.category}</td>
                <td>
                  <strong>{isEn && f.question_en ? f.question_en : f.question}</strong>
                  <div className="small">{isEn && f.answer_en ? f.answer_en : f.answer}</div>
                </td>
                <td className="crud-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setFaqEdit({ ...EMPTY_FAQ, ...f })}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => delFaq(f.id)}>{isEn ? 'Del' : 'Hapus'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
