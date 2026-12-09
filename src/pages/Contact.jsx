import InquiryForm from '../components/InquiryForm'
import Seo from '../components/Seo'
import { Breadcrumbs, FacebookIcon, WhatsAppIcon } from '../components/ui'
import { useSite } from '../SiteContext'
import { buildBreadcrumbSchema } from '../utils/seoSchema'

export default function Contact() {
  const { site, lang, t, waLink, trackWA } = useSite()
  const isEn = lang === 'en'
  const crumbs = [
    { name: t.nav.home, path: '/' },
    { name: t.contact.title, path: '/kontak' },
  ]

  // TODO: Ganti koordinat peta di bawah dengan lokasi titik kumpul/kantor operasional Anda yang tepat.
  const mapUrl = 'https://www.openstreetmap.org/export/embed.html?bbox=111.55%2C-2.85%2C111.80%2C-2.65&layer=mapnik&marker=-2.7438%2C111.70'

  return (
    <div className="container section">
      <Seo
        title={`${t.contact.title} - ${site.brand_name}`}
        description={isEn
          ? `Contact ${site.brand_name} via WhatsApp or inquiry form to book a Borneo open trip or private tour.`
          : `Hubungi ${site.brand_name} via WhatsApp atau formulir untuk memesan paket wisata Borneo & custom trip.`}
        path="/kontak"
        jsonLd={buildBreadcrumbSchema(crumbs)}
      />

      <Breadcrumbs items={crumbs} />

      <div className="contact-layout">
        <div>
          <header className="page-head">
            <h1>{t.contact.title}</h1>
            <p className="lead">{t.contact.lead}</p>
          </header>
          <div className="contact-cta-group">
            <a
              className="btn btn-wa btn-lg"
              href={waLink(t.contact.waContactMsg.replace('{brand}', site.brand_name))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWA('contact')}
            >
              <WhatsAppIcon /> {t.contact.chatWaNow}
            </a>
            {site.facebook_url && (
              <a
                className="btn btn-fb btn-lg"
                href={site.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FacebookIcon /> {t.contact.facebook}
              </a>
            )}
          </div>

          {/* NAP Konsisten: Name, Address, Phone */}
          <address className="nap-box">
            <ul className="contact-list">
              <li>
                <strong>{isEn ? 'Brand Name' : 'Nama Usaha'}</strong>
                {site.brand_name}
              </li>
              <li>
                <strong>WhatsApp / {isEn ? 'Phone' : 'Telepon'}</strong>
                <a href={waLink('')} target="_blank" rel="noopener noreferrer">+{site.whatsapp_number}</a>
              </li>
              <li>
                <strong>{t.contact.area}</strong>
                {site.address || 'Pangkalan Bun, Kalimantan Tengah (TODO: lengkapi alamat jalan)'}
              </li>
              {site.contact_email && (
                <li>
                  <strong>{t.contact.email}</strong>
                  <a href={`mailto:${site.contact_email}`}>{site.contact_email}</a>
                </li>
              )}
              {site.facebook_url && (
                <li>
                  <strong>{t.contact.facebook}</strong>
                  <a href={site.facebook_url} target="_blank" rel="noopener noreferrer">
                    {site.facebook_page_name || site.facebook_url.replace(/^https?:\/\/(www\.)?/, '')}
                  </a>
                </li>
              )}
              {site.instagram_url && (
                <li>
                  <strong>{t.contact.instagram}</strong>
                  <a href={site.instagram_url} target="_blank" rel="noopener noreferrer">
                    {site.instagram_url.replace(/^https?:\/\/(www\.)?/, '')}
                  </a>
                </li>
              )}
              {site.google_review_url && (
                <li>
                  <strong>{t.contact.maps}</strong>
                  <a href={site.google_review_url} target="_blank" rel="noopener noreferrer">
                    {t.contact.mapsLabel}
                  </a>
                </li>
              )}
            </ul>
          </address>

          <div className="map-wrap">
            <iframe
              title={isEn ? `${site.brand_name} Borneo Map` : `Peta Lokasi ${site.brand_name}`}
              src={mapUrl}
              width="600"
              height="280"
              loading="lazy"
            />
          </div>
        </div>
        <div className="card form-card">
          <h2 className="h3">{t.contact.formTitle}</h2>
          <InquiryForm custom />
        </div>
      </div>
    </div>
  )
}
