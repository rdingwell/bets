import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  immunizations: any[]
  onRaw: (resource: any) => void
}

function vaccineName(i: any): string {
  return i?.vaccineCode?.text || i?.vaccineCode?.coding?.[0]?.display || i?.vaccineCode?.coding?.[0]?.code || '—'
}

function whenText(i: any): string {
  const v = i?.occurrenceDateTime || i?.recorded
  return typeof v === 'string' && v ? v : '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('completed')) return 'emerald'
  if (s.includes('entered-in-error')) return 'red'
  if (s.includes('not-done')) return 'amber'
  return 'slate'
}

const ImmunizationsCard: FC<Props> = ({ immunizations, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...immunizations]
    list.sort((a, b) => String(b?.occurrenceDateTime ?? b?.recorded ?? '').localeCompare(String(a?.occurrenceDateTime ?? a?.recorded ?? '')))
    return list
  }, [immunizations])

  return (
    <SectionCard
      title="Immunizations"
      subtitle="Vaccinations and administration events."
      count={immunizations.length}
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
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No immunizations found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((i, idx) => {
            const status = typeof i?.status === 'string' ? i.status : 'unknown'
            return (
              <div key={i?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{vaccineName(i)}</div>
                  <div className="text-sm text-slate-600 mt-1">{whenText(i)}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge tone={statusTone(status)}>{status}</Badge>
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(i)}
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

export default ImmunizationsCard

