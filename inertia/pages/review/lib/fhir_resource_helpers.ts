import { fhirStringish } from './fhir_display'

export function humanName(p: any): string {
  const names = Array.isArray(p?.name) ? p.name : []
  const n = names[0]
  if (!n) return '—'
  const text = typeof n.text === 'string' ? n.text : ''
  if (text) return text
  const given = Array.isArray(n.given) ? n.given.filter((g: unknown) => typeof g === 'string') : []
  const family = typeof n.family === 'string' ? n.family : ''
  const full = `${given.join(' ')} ${family}`.trim()
  return full || '—'
}

export function formatDate(value: any): string {
  if (typeof value !== 'string') return '—'
  return value
}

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

export function extractTimelineDate(r: any): string | null {
  if (!r || typeof r !== 'object') return null
  const rt = typeof r.resourceType === 'string' ? r.resourceType : ''

  const candidates: (string | undefined)[] = []

  switch (rt) {
    case 'Encounter':
      candidates.push(r.period?.start)
      break
    case 'Condition':
      candidates.push(r.onsetDateTime, r.recordedDate)
      break
    case 'Procedure':
      candidates.push(r.performedDateTime, r.performedPeriod?.start, r.recorded)
      break
    case 'Observation':
      candidates.push(r.effectiveDateTime, r.effectivePeriod?.start, r.effectiveInstant, r.issued)
      break
    case 'MedicationRequest':
      candidates.push(r.authoredOn)
      break
    case 'MedicationAdministration':
      candidates.push(r.effectiveDateTime, r.effectivePeriod?.start)
      break
    case 'Immunization':
      candidates.push(r.occurrenceDateTime)
      break
    case 'DiagnosticReport':
      candidates.push(r.effectiveDateTime, r.issued)
      break
    case 'DocumentReference':
      candidates.push(r.date)
      break
    case 'CarePlan':
      candidates.push(r.period?.start, r.created)
      break
    default:
      candidates.push(r.date, r.created, r.issued, r.authoredOn, r.effectiveDateTime)
      break
  }

  candidates.push(r.meta?.lastUpdated)

  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim()
  }
  return null
}

export function timelineSummary(r: any): string {
  if (!r || typeof r !== 'object') return ''
  const rt = typeof r.resourceType === 'string' ? r.resourceType : ''

  switch (rt) {
    case 'Observation': {
      const parts: string[] = []
      const vq = r.valueQuantity
      if (vq && (typeof vq.value === 'number' || typeof vq.value === 'string')) {
        const unit = typeof vq.unit === 'string' ? vq.unit : typeof vq.code === 'string' ? vq.code : ''
        parts.push(`${vq.value}${unit ? ` ${unit}` : ''}`)
      } else if (typeof r.valueString === 'string') {
        parts.push(r.valueString)
      } else {
        const cc = fhirStringish(r.valueCodeableConcept)
        if (cc) parts.push(cc)
      }
      const interps = Array.isArray(r.interpretation) ? r.interpretation : []
      for (const interp of interps) {
        const t = fhirStringish(interp)
        if (t) { parts.push(`(${t})`); break }
      }
      return parts.join(' ')
    }
    case 'Encounter':
      return typeof r.status === 'string' ? r.status : ''
    case 'Condition':
      return fhirStringish(r.clinicalStatus) || ''
    case 'Procedure':
      return typeof r.status === 'string' ? r.status : ''
    case 'MedicationRequest':
      return typeof r.intent === 'string' ? r.intent : ''
    case 'MedicationAdministration':
      return typeof r.status === 'string' ? r.status : ''
    case 'Immunization':
      return typeof r.status === 'string' ? r.status : ''
    default:
      return typeof r.status === 'string' ? r.status : ''
  }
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
