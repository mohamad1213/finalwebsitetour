import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { mediaUrl } from '../api'

export function Loader({ full, label = 'Memuat…' }) {
  return (
    <div className={full ? 'center-screen' : 'loader-wrap'} role="status" aria-live="polite">
      <span className="spinner" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function ErrorBox({ children = 'Gagal memuat data. Coba muat ulang halaman.' }) {
  return <p className="error-box" role="alert">{children}</p>
}

// Gambar dengan dimensi eksplisit (mencegah CLS), lazy-load default, dan fallback aman.
export function Img({
  src,
  alt = '',
  eager = false,
  className = '',
  width = 800,
  height = 600,
  srcSet,
  sizes,
  ...rest
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const resolved = !src || failed ? '/image-placeholder.svg' : mediaUrl(src)

  return (
    <img
      src={resolved}
      srcSet={!failed ? srcSet : undefined}
      sizes={!failed ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding={eager ? 'sync' : 'async'}
      onError={() => !failed && setFailed(true)}
      {...rest}
    />
  )
}

export function Breadcrumbs({ items = [], light = false }) {
  if (!items.length) return null
  return (
    <nav className={`breadcrumb ${light ? 'breadcrumb-light' : ''}`} aria-label="Breadcrumb">
      <ol className="breadcrumb-list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          return (
            <li key={item.path || item.name}>
              {idx > 0 && <span className="breadcrumb-sep" aria-hidden="true">/</span>}
              {isLast || !item.path ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link to={item.path}>{item.name}</Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function Stars({ value = 5 }) {
  const clamped = Math.max(0, Math.min(5, Number(value) || 0))
  return (
    <span className="stars" role="img" aria-label={`Rating ${clamped} dari 5`}>
      {'★'.repeat(clamped)}
      <span className="stars-off">{'★'.repeat(5 - clamped)}</span>
    </span>
  )
}

export function SectionHeading({ eyebrow, title, children }) {
  return (
    <header className="section-head">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {children && <p className="lead">{children}</p>}
    </header>
  )
}

export const WhatsAppIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
)

export const FacebookIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5V14h2.6v8h3.4z" />
  </svg>
)

export const ChatIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
)

export const MapPinIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)
