import { useSite } from '../SiteContext'
import { Stars } from './ui'

export default function TestimonialCard({ t: item }) {
  const { t } = useSite()
  return (
    <figure className="card testimonial">
      <Stars value={item.rating} />
      <blockquote>“{item.quote}”</blockquote>
      <figcaption>
        <strong>{item.guest_name}</strong>
        <span>
          {[item.origin, item.package_name].filter(Boolean).join(' · ')}
          {item.source !== 'other' && <em className="source"> {t.common.via} {item.source_label}</em>}
        </span>
      </figcaption>
    </figure>
  )
}
