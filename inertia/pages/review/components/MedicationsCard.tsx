import { type FC, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  medications: any[]
  onRaw: (resource: any) => void
}

function medName(m: any): string {
  const ref = m?.medicationReference?.display
  return (
    fhirStringish(m?.medicationCodeableConcept) ||
    (typeof ref === 'string' && ref.trim() ? ref.trim() : '') ||
    fhirStringish(m?.medication) ||
    '—'
  )
}

function doseText(m: any): string {
  const di = Array.isArray(m?.dosageInstruction) ? m.dosageInstruction : []
  const first = di[0]
  if (!first) return '—'
  if (typeof first.text === 'string' && first.text.trim()) return first.text.trim()
  const dose = first.doseAndRate?.[0]?.doseQuantity
  if (dose && (typeof dose.value === 'number' || typeof dose.value === 'string')) {
    const unit = dose.unit || dose.code || ''
    return `${dose.value}${unit ? ` ${unit}` : ''}`
  }
  return '—'
}

function whenText(m: any): string {
  const v = m?.authoredOn || m?.effectiveDateTime || m?.dateAsserted || m?.recordedDate
  return typeof v === 'string' && v ? v : '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('active') || s.includes('completed')) return 'emerald'
  if (s.includes('stopped') || s.includes('entered-in-error')) return 'red'
  if (s.includes('draft') || s.includes('unknown')) return 'amber'
  return 'slate'
}

const MedicationsCard: FC<Props> = ({ medications, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...medications]
    list.sort((a, b) => String(a?.status ?? '').localeCompare(String(b?.status ?? '')))
    return list
  }, [medications])

  return (
    <SectionCard
      title="Medications"
      subtitle="Active and historical medication resources."
      count={medications.length}
      right={
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="min-h-[3rem] px-5 py-3 bg-white border border-slate-200/90 rounded-xl text-[15px] font-medium hover:bg-slate-50 transition-colors duration-200 inline-flex items-center gap-2.5 shadow-sm"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      }
    >
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No medications found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((m, idx) => {
            const status = typeof m?.status === 'string' ? m.status : 'unknown'
            return (
              <div key={m?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{medName(m)}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    Dose: {doseText(m)} · {whenText(m)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge tone={statusTone(status)}>{status}</Badge>
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(m)}
                  >
                    Raw
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : null}
    </SectionCard>
  )
}

export default MedicationsCard

