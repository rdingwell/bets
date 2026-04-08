/**
 * Match bundle resources whose top-level `encounter` reference points at an Encounter
 * (`Encounter/<id>`, absolute URL to that, or `urn:uuid:` / entry fullUrl from the bundle).
 */

/** Map a Reference.reference string to `ResourceType/id` when possible. */
export function normalizeReference(ref: string): string | null {
  if (!ref || typeof ref !== 'string') return null
  const trimmed = ref.trim()
  const rel = /^([A-Za-z][A-Za-z0-9.]*)\/([^/|?#]+)$/.exec(trimmed)
  if (rel) return `${rel[1]}/${rel[2]}`
  const abs = /\/([A-Za-z][A-Za-z0-9.]*)\/([^/?#]+)$/.exec(trimmed)
  if (abs) return `${abs[1]}/${abs[2]}`
  return null
}

/** Literal `reference` string from the resource’s `encounter` element, if present. */
function encounterElementReference(resource: any): string | null {
  const enc = resource?.encounter
  if (!enc || typeof enc !== 'object') return null
  if (typeof enc.reference === 'string' && enc.reference.trim()) return enc.reference.trim()
  return null
}

/** `Encounter/id` when `encounter` is a persisted Encounter, else null. */
export function encounterCanonicalKey(encounter: any): string | null {
  const rt = typeof encounter?.resourceType === 'string' ? encounter.resourceType : null
  const id = typeof encounter?.id === 'string' ? encounter.id : null
  if (rt !== 'Encounter' || !id) return null
  return `Encounter/${id}`
}

/**
 * All reference strings that should be treated as equivalent to this encounter in this bundle:
 * `Encounter/<id>`, plus `entry.fullUrl` (and its normalized `.../Encounter/id` form) for the entry
 * whose `resource` is the same object as `encounter`.
 */
function looksLikeUuid(s: string): boolean {
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/i.test(s)
}

export function encounterMatchTargets(encounter: any, bundle: any | null | undefined): Set<string> {
  const targets = new Set<string>()
  const key = encounterCanonicalKey(encounter)
  if (key) targets.add(key)
  const encId = typeof encounter?.id === 'string' ? encounter.id : ''
  if (encId && looksLikeUuid(encId)) {
    targets.add(`urn:uuid:${encId}`)
  }

  const entries = Array.isArray(bundle?.entry) ? bundle.entry : []
  for (const e of entries) {
    if (e?.resource !== encounter) continue
    const fu = typeof e?.fullUrl === 'string' ? e.fullUrl.trim() : ''
    if (fu) {
      targets.add(fu)
      const n = normalizeReference(fu)
      if (n) targets.add(n)
    }
  }
  return targets
}

function encounterReferenceMatches(refStr: string, targets: Set<string>): boolean {
  const t = refStr.trim()
  if (!t) return false
  if (targets.has(t)) return true
  const norm = normalizeReference(t)
  if (norm && targets.has(norm)) return true
  return false
}

/**
 * Bundle entries whose **encounter** attribute references this encounter, using either
 * `Encounter/<id>`-style references or the same `urn:uuid:` / fullUrl used in the bundle entry.
 */
export function findBundleResourcesReferencingEncounter(
  bundleResources: any[],
  encounter: any,
  bundle: any | null | undefined
): any[] {
  const targets = encounterMatchTargets(encounter, bundle)
  if (targets.size === 0) return []

  const out: any[] = []
  const seen = new Set<any>()
  for (const r of bundleResources) {
    if (!r || typeof r !== 'object') continue
    const rt = typeof r.resourceType === 'string' ? r.resourceType : null
    const id = typeof r.id === 'string' ? r.id : null
    if (rt === 'Encounter' && id === encounter?.id) continue

    const refStr = encounterElementReference(r)
    if (!refStr || !encounterReferenceMatches(refStr, targets)) continue

    if (seen.has(r)) continue
    seen.add(r)
    out.push(r)
  }
  return out
}
