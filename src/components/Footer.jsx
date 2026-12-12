import { Link } from 'react-router-dom'
import { useSite } from '../SiteContext'

export default function Footer() {
  const { site, lang, t, waLink } = useSite()
  const isEn = lang === 'en'
  const social = [
    ['Facebook', site.facebook_url],
    ['Instagram', site.instagram_url],
    ['TripAdvisor', site.tripadvisor_url],
    ['Google Review', site.google_review_url],
  ].filter(([, url]) => url)

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="brand brand-light">
            <span className="brand-mark" aria-hidden="true">◆</span>
            {site.brand_name}
          </p>
          <p className="muted-light">{site.tagline}</p>
          {site.address && <p className="muted-light">{site.address}</p>}
          <p className="muted-light">WhatsApp: +{site.whatsapp_number}</p>
        </div>
        <nav aria-label="Footer">
          <p className="footer-title">{t.footer.explore}</p>
          <Link to="/paket">{t.footer.packages}</Link>
          <Link to="/destinasi/tanjung-puting">Tanjung Puting</Link>
          <Link to="/tentang">{t.footer.about}</Link>
          <Link to="/galeri">{t.footer.gallery}</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/testimoni">{isEn ? 'Testimonials' : 'Testimoni'}</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/syarat-ketentuan">{t.faq.termsTitle}</Link>
          <Link to="/kebijakan-privasi">{isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}</Link>
        </nav>
        <div>
          <p className="footer-title">{t.footer.contactUs}</p>
          <a href={waLink(t.footer.waInquiry)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          {site.contact_email && <a href={`mailto:${site.contact_email}`}>{site.contact_email}</a>}
          {social.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
          ))}
        </div>
      </div>
      <div className="container footer-bottom footer-bottom-row">
        <span>© {new Date().getFullYear()} {site.brand_name}. {t.footer.rights}</span>
        <Link to="/kelola" className="admin-login-btn">
          🔒 {isEn ? 'Admin Login' : 'Login Admin'}
        </Link>
      </div>
    </footer>
  )
}