import { ViteReactSSG } from 'vite-react-ssg'
import { routes } from './routes.jsx'
import './styles.css'
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    try {
      const last = Number(window.sessionStorage.getItem('chunk_reload_at') || 0)
      if (Date.now() - last < 10000) return // cegah reload berulang
      window.sessionStorage.setItem('chunk_reload_at', String(Date.now()))
    } catch {
      /* abaikan */
    }
    window.location.reload()
  })
}

export const createRoot = ViteReactSSG({ routes })