import { Link } from 'react-router-dom'
import { useSite } from '../SiteContext'
import { FacebookIcon, MapPinIcon, SectionHeading, WhatsAppIcon } from './ui'

function extractHandle(url) {
  if (!url) return ''
  try {
    const u = new URL(url)
    return u.pathname.replace(/^\/+|\/+$/g, '') || u.hostname
  } catch {
    return url
  }
}

export default function FacebookSection() {
  const { site, t, waLink, trackWA } = useSite()
  const handle = extractHandle(site.facebook_url)
  const displayName = site.facebook_page_name || site.brand_name

  return (
    <section className="section section-social">
      <div className="container">
        <SectionHeading eyebrow={t.home.socialEyebrow} title={t.home.socialTitle}>
          {t.home.socialLead}
        </SectionHeading>

        <div className="social-card">
          <div className="social-card-main">
            <div className="fb-badge-row">
              <span className="fb-avatar" aria-hidden="true">
                <FacebookIcon size={28} />
              </span>
              <div>
                <p className="fb-label">{t.home.socialOfficialLabel}</p>
                <h3>{displayName}</h3>
                {handle && <p className="small">fb.com/{handle}</p>}
              </div>
            </div>

            <p className="social-desc">{t.home.socialPageDesc}</p>

            <div className="social-actions">
              {site.facebook_url ? (
                <a
                  className="btn btn-fb"
                  href={site.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FacebookIcon size={18} /> {t.home.socialFollowBtn}
                </a>
              ) : (
                <Link className="btn btn-outline" to="/kelola">
                  {t.home.socialNotConfigured}
                </Link>
              )}

              <a
                className="btn btn-wa"
                href={waLink(t.home.waConsultMsg.replace('{brand}', site.brand_name))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWA('social-card')}
              >
                <WhatsAppIcon size={18} /> {t.home.heroChatWa}
              </a>

              {site.google_review_url && (
                <a
                  className="btn btn-outline"
                  href={site.google_review_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPinIcon size={18} /> {t.home.socialMapsBtn}
                </a>
              )}
            </div>
          </div>

          <div className="social-highlights" aria-label={t.home.socialHighlightsAria}>
            <div className="social-stat-pill">
              <strong>{site.stats?.average_rating || '4.9'} ★</strong>
              <span>{t.home.statsRating}</span>
            </div>
            <div className="social-stat-pill">
              <strong>{Number(site.stats?.guests_served || 0).toLocaleString('id-ID')}+</strong>
              <span>{t.home.statsGuests}</span>
            </div>
            <div className="social-stat-pill">
              <strong>{Number(site.stats?.tours_completed || 0).toLocaleString('id-ID')}+</strong>
              <span>{t.home.statsTours}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
