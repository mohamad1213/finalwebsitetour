import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSite } from '../SiteContext'
import { WhatsAppIcon } from './ui'

export default function Navbar() {
  const { site, lang, setLang, t, waLink, trackWA } = useSite()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const links = [
    ['/', t.nav.home],
    ['/paket', t.nav.packages],
    ['/tentang', t.nav.about],
    ['/galeri', t.nav.gallery],
    ['/blog', 'Blog'],
    ['/faq', t.nav.faq],
    ['/kontak', t.nav.contact],
  ]

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label={`${site.brand_name} - ${t.nav.home}`}>
          <span className="brand-mark" aria-hidden="true"><img src="/icon.png" alt="" className="brand-logo" width="100" height="100" /></span>
          <span>{site.brand_name}</span>
        </Link>

        <div className="nav-mobile-actions">
          <div className="lang-switch" role="group" aria-label="Language">
            <button
              type="button"
              className={lang === 'id' ? 'active' : ''}
              onClick={() => setLang('id')}
              aria-pressed={lang === 'id'}
            >
              ID
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'active' : ''}
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
          </div>

          <button
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="nav-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>

        <nav id="nav-menu" className={`nav-menu ${open ? 'is-open' : ''}`} aria-label={t.nav.mainNav}>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
          ))}
          <div className="lang-switch lang-switch-desktop" role="group" aria-label="Language">
            <button
              type="button"
              className={lang === 'id' ? 'active' : ''}
              onClick={() => setLang('id')}
              aria-pressed={lang === 'id'}
            >
              ID
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'active' : ''}
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
