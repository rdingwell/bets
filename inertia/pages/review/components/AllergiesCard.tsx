import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  allergies: any[]
  onRaw: (resource: any) => void
}

function allergyName(a: any): string {
  return (
    a?.code?.text ||
    a?.code?.coding?.[0]?.display ||
    a?.substance?.text ||
    a?.substance?.coding?.[0]?.display ||
    '—'
  )
}

function whenText(a: any): string {
  const v = a?.recordedDate || a?.onsetDateTime
  return typeof v === 'string' && v ? v : '—'
}

function statusText(a: any): string {
  return typeof a?.clinicalStatus?.text === 'string'
    ? a.clinicalStatus.text
    : (a?.clinicalStatus?.coding?.[0]?.code as string) || (typeof a?.clinicalStatus === 'string' ? a.clinicalStatus : '—')
}

function statusTone(s: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const v = s.toLowerCase()
  if (v.includes('active')) return 'red'
  if (v.includes('resolved') || v.includes('inactive')) return 'slate'
  return 'amber'
}

const AllergiesCard: FC<Props> = ({ allergies, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...allergies]
    list.sort((a, b) => statusText(a).localeCompare(statusText(b)))
    return list
  }, [allergies])

  return (
    <SectionCard
      title="Allergies"
      subtitle="AllergyIntolerance resources."
      count={allergies.length}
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
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No allergies found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((a, idx) => {
            const st = statusText(a)
            return (
              <div key={a?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{allergyName(a)}</div>
                  <div className="text-sm text-slate-600 mt-1">{whenText(a)}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {st !== '—' ? <Badge tone={statusTone(st)}>{st}</Badge> : null}
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(a)}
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

export default AllergiesCard

