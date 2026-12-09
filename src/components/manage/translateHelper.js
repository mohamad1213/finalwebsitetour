import { manageApi } from '../../api'

/**
 * Terjemahkan field pasangan (idField -> enField) pada object form secara batch.
 * @param {object} obj
 * @param {Array<[string, string, boolean?]>} specs - [idField, enField, multiline]
 * @param {boolean} overwrite - jika false, hanya isi enField yang kosong
 */
export async function autoTranslateFields(obj, specs, overwrite = true) {
  const items = []
  for (const [srcKey, dstKey, multiline = false] of specs) {
    const src = (obj[srcKey] || '').trim()
    const dst = (obj[dstKey] || '').trim()
    if (src && (overwrite || !dst)) {
      items.push({ key: dstKey, text: src, multiline })
    }
  }
  if (!items.length) return obj
  const res = await manageApi.translate(items, 'id', 'en')
  const tr = res.translations || {}
  const next = { ...obj }
  for (const [k, v] of Object.entries(tr)) {
    if (v) next[k] = v
  }
  return next
}
