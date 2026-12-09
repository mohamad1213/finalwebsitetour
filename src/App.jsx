import { lazy, Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ClientOnly } from 'vite-react-ssg'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import WhatsAppFloat from './components/WhatsAppFloat'
import { Loader } from './components/ui'
import { SiteProvider, useSite } from './SiteContext'

const Chatbot = lazy(() => import('./components/Chatbot'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function useScrollReveal(key) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
    const els = Array.from(
      document.querySelectorAll('.section-head, .pillar-card, .package-card, .testimonial, .social-card, .mosaic-item')
    )
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    )
    for (const el of els) {
      el.classList.add('reveal')
      io.observe(el)
    }
    return () => io.disconnect()
  }, [key])
}

function AppShell() {
  const { site, error, t } = useSite()
  const { pathname } = useLocation()
  useScrollReveal(pathname)

  if (error) {
    return (
      <div className="center-screen">
        <h1>{t.common.siteDownTitle}</h1>
        <p>{t.common.siteDownDesc}</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>{t.common.reload}</button>
      </div>
    )
  }
  if (!site) return <Loader full label={t.common.loading} />

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main">{t.skipToContent}</a>
      <Navbar />
      <main id="main">
        <Suspense fallback={<Loader label={t.common.loading} />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ClientOnly>
        {() => (
          <Suspense fallback={null}>
            <Chatbot />
          </Suspense>
        )}
      </ClientOnly>
      <WhatsAppFloat />
    </>
  )
}

export default function App() {
  return (
    <SiteProvider>
      <AppShell />
    </SiteProvider>
  )
}
