/**
 * Client-side slug preview for health site names.
 * Keep in sync with `app/lib/health_site_slug.ts` → `slugFromHealthSiteName`.
 */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_SLUG_LEN = 128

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
