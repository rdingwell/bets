import { fhirStringish } from './fhir_display'

export function refLabel(ref: any): string {
  if (!ref || typeof ref !== 'object') return '—'
  if (typeof ref.display === 'string' && ref.display.trim()) return ref.display.trim()
  if (typeof ref.reference === 'string' && ref.reference) return ref.reference
  return '—'
}

export function periodText(p: any): string {
  const start = p?.start
  const end = p?.end
  const s = typeof start === 'string' ? start : ''
  const e = typeof end === 'string' ? end : ''
  if (s && e) return `${s} → ${e}`
  if (s) return s
  if (e) return e
  return '—'
}

export function medicationLabel(m: any): string {
  const ref = m?.medicationReference
  const d = ref && typeof ref.display === 'string' && ref.display.trim() ? ref.display.trim() : ''
  return fhirStringish(m?.medicationCodeableConcept) || d || fhirStringish(m?.medication) || '—'
}

export function dosageSummary(m: any): string {
  const di = Array.isArray(m?.dosageInstruction) ? m.dosageInstruction : []
  const first = di[0]
  if (!first) return '—'
  if (typeof first.text === 'string' && first.text.trim()) return first.text.trim()
  const dose = first.doseAndRate?.[0]?.doseQuantity
  if (dose && (typeof dose.value === 'number' || typeof dose.value === 'string')) {
    const unit = typeof dose.unit === 'string' ? dose.unit : typeof dose.code === 'string' ? dose.code : ''
    return `${dose.value}${unit ? ` ${unit}` : ''}`
  }
  return '—'
}
