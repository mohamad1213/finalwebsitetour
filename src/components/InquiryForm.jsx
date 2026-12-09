import { useState } from 'react'
import { api } from '../api'
import { useFetch } from '../hooks/useFetch'
import { fmt } from '../i18n'
import { useSite } from '../SiteContext'
import { WhatsAppIcon } from './ui'

const empty = { name: '', contact: '', email: '', package: '', travel_date: '', group_size: 2, message: '', website: '' }

// Form inquiry / custom trip (FR-06). Field `website` = honeypot anti-spam.
export default function InquiryForm({ defaultPackage = '', custom = false, packageName = '' }) {
  const { site, lang, t, waLink, trackWA } = useSite()
  const { data: packages } = useFetch(() => api.packages({}, lang), [lang])
  const [form, setForm] = useState({ ...empty, package: defaultPackage })
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [errors, setErrors] = useState({})
  const [errorMsg, setErrorMsg] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const isCustom = custom || !form.package

  async function submit(e) {
    e.preventDefault()
    setStatus('sending')
    setErrors({})
    setErrorMsg('')
    try {
      await api.sendInquiry({
        ...form,
        package: form.package || null,
        travel_date: form.travel_date || null,
        group_size: Number(form.group_size) || 1,
        is_custom_trip: isCustom,
      })
      window.gtag?.('event', 'inquiry_submit', { package: form.package || 'custom' })
      setStatus('done')
    } catch (err) {
      setErrors(err.fields || {})
      setErrorMsg(err.fields ? t.inquiry.checkFields : err.message)
      setStatus('error')
    }
  }

  if (status === 'done') {
    const pkgPart = form.package
      ? fmt(t.inquiry.waPkgPart, { pkg: packageName || form.package })
      : t.inquiry.waCustomPart
    const text = fmt(t.inquiry.waAfterInquiry, {
      brand: site.brand_name,
      name: form.name,
      pkgPart,
    })
    return (
      <div className="form-success" role="status">
        <h3>{fmt(t.inquiry.thanksTitle, { name: form.name })}</h3>
        <p>{t.inquiry.thanksDesc}</p>
        <p>{t.inquiry.fasterReply}</p>
        <a className="btn btn-wa" href={waLink(text)} target="_blank" rel="noopener noreferrer" onClick={() => trackWA('after-inquiry')}>
          <WhatsAppIcon size={18} /> {t.inquiry.continueWa}
        </a>
      </div>
    )
  }

  const fieldError = (k) => errors[k] && <span className="field-error">{[].concat(errors[k]).join(' ')}</span>

  return (
    <form className="form" onSubmit={submit} noValidate>
      {/* Honeypot: disembunyikan dari manusia & screen reader */}
      <div className="hp" aria-hidden="true">
        <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
      </div>

      <div className="form-row">
        <label>
          {t.inquiry.name}
          <input required maxLength={100} value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
          {fieldError('name')}
        </label>
        <label>
          {t.inquiry.whatsapp}
          <input required type="tel" inputMode="tel" placeholder={t.inquiry.whatsappPlaceholder} value={form.contact} onChange={set('contact')} autoComplete="tel" aria-invalid={!!errors.contact} />
          {fieldError('contact')}
        </label>
      </div>

      <label>
        {t.inquiry.email}
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
        {fieldError('email')}
      </label>

      <div className="form-row">
        <label>
          {t.inquiry.package}
          <select value={form.package} onChange={set('package')}>
            <option value="">{t.inquiry.customOption}</option>
            {packages?.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
          {fieldError('package')}
        </label>
        <label>
          {t.inquiry.travelDate}
          <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.travel_date} onChange={set('travel_date')} />
          {fieldError('travel_date')}
        </label>
        <label>
          {t.inquiry.groupSize}
          <input type="number" min="1" max="500" value={form.group_size} onChange={set('group_size')} />
          {fieldError('group_size')}
        </label>
      </div>

      <label>
        {t.inquiry.notes}
        <textarea
          rows="4"
          maxLength={2000}
          value={form.message}
          onChange={set('message')}
          placeholder={isCustom ? t.inquiry.notesPlaceholderCustom : t.inquiry.notesPlaceholderPkg}
        />
        {fieldError('message')}
      </label>

      {status === 'error' && <p className="error-box" role="alert">{errorMsg}</p>}

      <button className="btn btn-primary" disabled={status === 'sending'}>
        {status === 'sending' ? t.inquiry.sending : isCustom ? t.inquiry.submitCustom : t.inquiry.submitPkg}
      </button>
    </form>
  )
}
