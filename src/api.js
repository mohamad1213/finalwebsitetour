// Base URL API: kosong = same-origin (proxy Vite saat dev -> http://127.0.0.1:8000).
// Override lewat VITE_API_BASE di frontend/.env.* bila backend di domain terpisah.
// export const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '')
export const API_BASE = "https://backend.ruditourguide.com"
export function mediaUrl(src) {
  if (!src) return ''
  // Normalisasi URL lokal absolut menjadi path relatif agar proxy Vite & akses mobile tetap bekerja
  const normalized = src.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?=\/media\/)/i, '')
  if (normalized.startsWith('/media/') && API_BASE) return `${API_BASE}${normalized}`
  return normalized
}

export const MANAGE_TOKEN_KEY = 'rudi_borneo_manage_token'

function withLang(path, lang) {
  if (!lang) return path
  const sep = path.includes('?') ? '&' : '?'
  return `${path}${sep}lang=${encodeURIComponent(lang)}`
}

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData
  const headers = {
    Accept: 'application/json',
    ...(!isFormData && options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers,
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const fallback = res.status === 429
      ? 'Terlalu banyak permintaan. Coba lagi nanti.'
      : data?.detail || 'Terjadi kesalahan.'
    const err = new Error(fallback)
    err.status = res.status
    err.fields = res.status === 400 ? data : null
    throw err
  }
  return data
}

function authRequest(path, options = {}) {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem(MANAGE_TOKEN_KEY) || '' : ''
  return request(path, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
}

export const api = {
  site: (lang = 'id') => request(withLang('/site/', lang)),
  home: (lang = 'id') => request(withLang('/home/', lang)),
  packages: (params = {}, lang = 'id') => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
    return request(withLang(`/packages/${qs ? `?${qs}` : ''}`, lang))
  },
  package: (slug, lang = 'id') => request(withLang(`/packages/${encodeURIComponent(slug)}/`, lang)),
  guides: (lang = 'id') => request(withLang('/guides/', lang)),
  gallery: (lang = 'id') => request(withLang('/gallery/', lang)),
  testimonials: (lang = 'id') => request(withLang('/testimonials/', lang)),
  faqs: (lang = 'id') => request(withLang('/faqs/', lang)),
  posts: (lang = 'id') => request(withLang('/posts/', lang)),
  post: (slug, lang = 'id') => request(withLang(`/posts/${encodeURIComponent(slug)}/`, lang)),
  sendInquiry: (payload) => request('/inquiries/', { method: 'POST', body: JSON.stringify(payload) }),
  chat: (payload) => request('/chat/', { method: 'POST', body: JSON.stringify(payload) }),
}

function serializeBody(data) {
  if (data instanceof FormData) return data
  return JSON.stringify(data)
}

export const manageApi = {
  login: (username, password) =>
    request('/manage/login/', { method: 'POST', body: JSON.stringify({ username, password }) }),
  overview: () => authRequest('/manage/overview/'),
  getSite: () => authRequest('/manage/site/'),
  updateSite: (data) => authRequest('/manage/site/', { method: 'PATCH', body: serializeBody(data) }),
  translate: (items, source = 'id', target = 'en') =>
    authRequest('/manage/translate/', { method: 'POST', body: JSON.stringify({ items, source, target }) }),
  list: (resource) => authRequest(`/manage/${resource}/`),
  create: (resource, data) => authRequest(`/manage/${resource}/`, { method: 'POST', body: serializeBody(data) }),
  update: (resource, id, data) =>
    authRequest(`/manage/${resource}/${id}/`, { method: 'PATCH', body: serializeBody(data) }),
  remove: (resource, id) => authRequest(`/manage/${resource}/${id}/`, { method: 'DELETE' }),
}

export const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0))
