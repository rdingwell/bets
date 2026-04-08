import { type FC, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  conditions: any[]
  onRaw: (resource: any) => void
}

function problemName(c: any): string {
  return fhirStringish(c?.code) || '—'
}

function whenText(c: any): string {
  const v = c?.onsetDateTime || c?.recordedDate
  return typeof v === 'string' && v ? v : '—'
}

function statusText(c: any): string {
  if (typeof c?.clinicalStatus === 'string') return c.clinicalStatus
  return fhirStringish(c?.clinicalStatus) || '—'
}

function statusTone(s: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const v = s.toLowerCase()
  if (v.includes('active')) return 'emerald'
  if (v.includes('resolved') || v.includes('inactive')) return 'slate'
  if (v.includes('recurrence') || v.includes('relapse')) return 'amber'
  return 'slate'
}

const ProblemsCard: FC<Props> = ({ conditions, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...conditions]
    list.sort((a, b) => statusText(a).localeCompare(statusText(b)))
    return list
  }, [conditions])

  return (
    <SectionCard
      title="Problems"
      subtitle="Conditions ordered by clinical status."
      count={conditions.length}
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
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No problems found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((c, idx) => {
            const st = statusText(c)
            return (
              <div key={c?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{problemName(c)}</div>
                  <div className="text-sm text-slate-600 mt-1">Onset/Recorded: {whenText(c)}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {st !== '—' ? <Badge tone={statusTone(st)}>{st}</Badge> : null}
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(c)}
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

export default ProblemsCard

