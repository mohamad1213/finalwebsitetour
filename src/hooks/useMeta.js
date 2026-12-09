import { useEffect } from 'react'

function setTag(selector, attr, key, value) {
  if (!value) return
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

// SEO dasar per halaman: title, description, Open Graph.
export function useMeta({ title, description, image }) {
  useEffect(() => {
    if (title) {
      document.title = title
      setTag('meta[property="og:title"]', 'property', 'og:title', title)
    }
    if (description) {
      setTag('meta[name="description"]', 'name', 'description', description)
      setTag('meta[property="og:description"]', 'property', 'og:description', description)
    }
    if (image) setTag('meta[property="og:image"]', 'property', 'og:image', image)
    setTag('meta[property="og:url"]', 'property', 'og:url', window.location.href)
  }, [title, description, image])
}
