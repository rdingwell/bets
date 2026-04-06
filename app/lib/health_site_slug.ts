import HealthSite from '#models/health_site'

/** Matches admin / API expectations: lowercase, hyphen-separated segments. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const MAX_SLUG_LEN = 128

/**
 * Derive a URL slug from a display name (lowercase, ASCII alphanumerics + hyphens).
 */
export function slugFromHealthSiteName(name: string): string {
  const raw = name
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_SLUG_LEN)
    .replace(/-+$/g, '')

  if (raw.length > 0 && SLUG_PATTERN.test(raw)) {
    return raw
  }
  return 'health-site'
}

/**
 * Ensure a unique `health_sites.slug`, optionally ignoring an existing row (for updates).
 */
export async function uniqueHealthSiteSlug(base: string, excludeSiteId?: number): Promise<string> {
  const truncated =
    base.slice(0, MAX_SLUG_LEN).replace(/-+$/g, '') || slugFromHealthSiteName('health site')

  let candidate = truncated
  let n = 0
  for (;;) {
    const q = HealthSite.query().where('slug', candidate)
    if (excludeSiteId !== undefined) {
      q.whereNot('id', excludeSiteId)
    }
    const taken = await q.first()
    if (!taken) {
      return candidate
    }
    n += 1
    const suffix = `-${n}`
    const head = truncated.slice(0, Math.max(1, MAX_SLUG_LEN - suffix.length)).replace(/-+$/g, '')
    candidate = `${head}${suffix}`
    if (!SLUG_PATTERN.test(candidate)) {
      candidate = `site-${n}`
    }
  }
}
