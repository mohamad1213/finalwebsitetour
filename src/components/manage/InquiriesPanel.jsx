import { useEffect, useState } from 'react'
import { manageApi } from '../../api'

export default function InquiriesPanel({ lang, onChanged }) {
  const isEn = lang === 'en'
  const [items, setItems] = useState([])

  const load = async () => setItems(await manageApi.list('inquiries'))

  useEffect(() => {
    load().catch(() => {})
  }, [])

  async function updateStatus(id, status) {
    await manageApi.update('inquiries', id, { status })
    await load()
    onChanged?.()
  }

  async function remove(id) {
    if (!window.confirm(isEn ? 'Delete this inquiry?' : 'Hapus inquiry ini?')) return
    await manageApi.remove('inquiries', id)
    await load()
    onChanged?.()
  }

  return (
    <div className="crud-section">
      <h2 className="h3">{isEn ? 'Incoming Customer Inquiries' : 'Inquiry Masuk'}</h2>
      <div className="crud-wrap card">
        <table className="crud">
          <thead>
            <tr>
              <th>{isEn ? 'Date' : 'Tanggal'}</th>
              <th>{isEn ? 'Guest' : 'Tamu'}</th>
              <th>{isEn ? 'Trip' : 'Paket / Trip'}</th>
              <th>{isEn ? 'Notes' : 'Catatan'}</th>
              <th>Status</th>
              <th>{isEn ? 'Actions' : 'Aksi'}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((inq) => {
              const waDigits = (inq.contact || '').replace(/\D/g, '').replace(/^0/, '62')
              return (
                <tr key={inq.id}>
                  <td className="small">{new Date(inq.created_at).toLocaleDateString()}</td>
                  <td>
                    <strong>{inq.name}</strong>
                    <div className="small">{inq.contact}</div>
                    {inq.email && <div className="small">{inq.email}</div>}
                  </td>
                  <td>
                    {inq.package_name || (inq.is_custom_trip ? 'Custom Trip' : '-')}
                    <div className="small">{inq.travel_date || '-'} · {inq.group_size} pax</div>
                  </td>
                  <td className="small">{inq.message || '-'}</td>
                  <td>
                    <select value={inq.status} onChange={(e) => updateStatus(inq.id, e.target.value)}>
                      <option value="new">{isEn ? 'New' : 'Baru'}</option>
                      <option value="contacted">{isEn ? 'Contacted' : 'Sudah dihubungi'}</option>
                      <option value="closed">{isEn ? 'Closed' : 'Selesai'}</option>
                    </select>
                  </td>
                  <td className="crud-actions">
                    {waDigits && (
                      <a className="btn btn-wa btn-sm" href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer">
                        WA
                      </a>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(inq.id)}>
                      {isEn ? 'Del' : 'Hapus'}
                    </button>
                  </td>
                </tr>
              )
            })}
            {items.length === 0 && (
              <tr><td colSpan="6" className="center small">{isEn ? 'No inquiries yet.' : 'Belum ada inquiry masuk.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
