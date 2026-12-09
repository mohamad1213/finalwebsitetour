import { useEffect, useState } from 'react'

// Memuat data async dengan dukungan initialData (untuk prerender SSG tanpa flash loading).
export function useFetch(fn, deps = [], initialData = null) {
  const [state, setState] = useState(() => ({
    data: initialData,
    loading: initialData === null,
    error: null,
  }))

  useEffect(() => {
    let alive = true
    if (initialData === null) {
      setState((s) => ({ ...s, loading: true, error: null }))
    }
    fn()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (!alive) return
        // Jika sudah ada initialData SSG dan API offline/statis, pertahankan initialData
        setState((prev) =>
          prev.data !== null
            ? { ...prev, loading: false, error: null }
            : { data: null, loading: false, error }
        )
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
