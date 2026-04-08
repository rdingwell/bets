import { fhirStringish } from './fhir_display'

/** Single-line summary for tables and reference lists (matches review table "Display" column). */
export function displayForResource(r: any): string {
  if (!r || typeof r !== 'object') return '—'
  const rt = typeof r.resourceType === 'string' ? r.resourceType : 'Resource'
  const id = typeof r.id === 'string' ? r.id : ''

  const narrative = fhirStringish(r.text)
  const codeText =
    fhirStringish(r.code) ||
    fhirStringish(r.type) ||
    fhirStringish(r.medicationCodeableConcept) ||
    ''
  const n0 = r.name?.[0]
  const nameFromHuman =
    typeof n0?.text === 'string'
      ? n0.text
      : n0
        ? [Array.isArray(n0.given) ? n0.given.filter((g: unknown) => typeof g === 'string').join(' ') : '', n0.family]
            .filter(Boolean)
            .join(' ')
            .trim()
        : ''
  const name = nameFromHuman || fhirStringish(n0) || (typeof r.title === 'string' ? r.title : '')

  const best = String(name || codeText || narrative || '').replace(/\s+/g, ' ').trim()
  return best ? `${best}` : `${rt}${id ? `/${id}` : ''}`
}
