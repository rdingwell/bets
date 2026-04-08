import { normalizeReference } from './bundle_reference_index'

export type ResourceIndex = Map<string, any>

export function buildResourceIndex(bundle: any): ResourceIndex {
  const index: ResourceIndex = new Map()
  const entries = Array.isArray(bundle?.entry) ? bundle.entry : []

  for (const entry of entries) {
    const r = entry?.resource
    if (!r || typeof r !== 'object') continue

    const rt = typeof r.resourceType === 'string' ? r.resourceType : null
    const id = typeof r.id === 'string' ? r.id : null

    if (rt && id) {
      index.set(`${rt}/${id}`, r)
    }

    const fullUrl = typeof entry.fullUrl === 'string' ? entry.fullUrl.trim() : ''
    if (fullUrl) {
      index.set(fullUrl, r)
      const normalized = normalizeReference(fullUrl)
      if (normalized && !index.has(normalized)) {
        index.set(normalized, r)
      }
    }
  }

  return index
}

export function resolveReference(index: ResourceIndex, ref: any): any | null {
  if (!ref || typeof ref !== 'object') return null
  const refStr = typeof ref.reference === 'string' ? ref.reference.trim() : ''
  if (!refStr) return null

  if (index.has(refStr)) return index.get(refStr)!

  const normalized = normalizeReference(refStr)
  if (normalized && index.has(normalized)) return index.get(normalized)!

  return null
}
