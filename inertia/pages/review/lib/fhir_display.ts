/**
 * Coerce common FHIR shapes (CodeableConcept, Narrative, primitives) to a display string.
 * Prevents React "Objects are not valid as a React child" when data is nested oddly.
 */
export function fhirStringish(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (typeof v !== 'object') return ''

  const o = v as Record<string, unknown>

  if (typeof o.text === 'string' && o.text) return o.text
  if (typeof o.div === 'string' && o.div) return o.div
  if (typeof o.status === 'string' && o.status) return o.status

  const coding = o.coding
  if (Array.isArray(coding) && coding.length > 0) {
    const c = coding[0] as Record<string, unknown>
    if (typeof c.display === 'string' && c.display) return c.display
    if (typeof c.code === 'string' && c.code) return c.code
  }

  return ''
}

export function fhirDisplayOrDash(v: unknown): string {
  const s = fhirStringish(v)
  return s || '—'
}
