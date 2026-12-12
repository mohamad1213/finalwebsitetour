import { Link } from 'react-router-dom'
import { rupiah } from '../api'
import { fmt } from '../i18n'
import { useSite } from '../SiteContext'
import { Img, WhatsAppIcon } from './ui'

export default function PackageCard({ pkg }) {
  const { t, waLink, packageMessage, trackWA } = useSite()
  return (
    <article className="card package-card">
      <Link to={`/paket/${pkg.slug}`} className="card-media">
        <Img
          src={pkg.cover_image}
          alt={`${pkg.name} - ${pkg.destination}`}
          width={800}
          height={600}
          sizes="(max-width: 639px) 100vw, (max-width: 959px) 50vw, 33vw"
        />
        <span className="badge">{pkg.category_label}</span>
      </Link>
      <div className="card-body">
        <p className="meta">{pkg.destination} · {pkg.duration_label}</p>
        <h3><Link to={`/paket/${pkg.slug}`}>{pkg.name}</Link></h3>
        <p>{pkg.summary}</p>
        {pkg.highlights?.length > 0 && (
          <ul className="chips">
            {pkg.highlights.slice(0, 3).map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}
        <div className="card-foot">
          {/* <p className="price">
            <small>{t.packages.priceFrom}</small>
            <strong>{rupiah(pkg.price_from)}</strong>
          </p> */}
          <div className="card-actions">
            <Link className="btn btn-outline btn-sm" to={`/paket/${pkg.slug}`}>{t.packages.detail}</Link>
            <a
              className="btn btn-wa btn-sm"
              href={waLink(packageMessage(pkg.name))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={fmt(t.packages.bookAria, { name: pkg.name })}
              onClick={() => trackWA(`package:${pkg.slug}`)}
            >
              <WhatsAppIcon size={16} /> {t.packages.book}
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
