import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api'
import { getSnapshot } from './data/ssgStore'
import { useFetch } from './hooks/useFetch'
import { TRANSLATIONS, fmt } from './i18n'

const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)

const LANG_KEY = 'site_lang'

function loadAnalytics(id) {
  if (typeof document === 'undefined' || !id || document.getElementById('ga-script')) return
  const s = document.createElement('script')
  s.id = 'ga-script'
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(s)
  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', id)
}

export function SiteProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window === 'undefined') return 'id'
    const saved = window.localStorage.getItem(LANG_KEY)
    return saved === 'en' ? 'en' : 'id'
  })
  const [reloadTick, setReloadTick] = useState(0)

  const setLang = (next) => {
    const normalized = next === 'en' ? 'en' : 'id'
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_KEY, normalized)
    }
    setLangState(normalized)
  }

  const refreshSite = useCallback(() => setReloadTick((n) => n + 1), [])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
    }
  }, [lang])

  const initialSite = getSnapshot(lang).site || null
  const { data: site, loading, error } = useFetch(() => api.site(lang), [lang, reloadTick], initialSite)

  useEffect(() => {
    if (site?.google_analytics_id) loadAnalytics(site.google_analytics_id)
  }, [site])

  const value = useMemo(() => {
    const t = TRANSLATIONS[lang] || TRANSLATIONS.id
    const resolvedSite = site || initialSite
    if (!resolvedSite) return { site: null, loading, error, lang, setLang, refreshSite, t }
    const waLink = (text) => `https://wa.me/${resolvedSite.whatsapp_number}?text=${encodeURIComponent(text || '')}`
    const packageMessage = (name) => fmt(t.packages.waPackageMsg, { brand: resolvedSite.brand_name, name })
    const trackWA = (label) => typeof window !== 'undefined' && window.gtag?.('event', 'whatsapp_click', { label })
    return { site: resolvedSite, loading, error, lang, setLang, refreshSite, t, waLink, packageMessage, trackWA }
  }, [site, initialSite, loading, error, lang, refreshSite])

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
