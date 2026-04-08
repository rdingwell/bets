import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  procedures: any[]
  onRaw: (resource: any) => void
}

function procedureName(p: any): string {
  return p?.code?.text || p?.code?.coding?.[0]?.display || p?.code?.coding?.[0]?.code || '—'
}

function whenText(p: any): string {
  const v = p?.performedDateTime || p?.performedPeriod?.start || p?.performedPeriod?.end
  return typeof v === 'string' && v ? v : '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('completed')) return 'emerald'
  if (s.includes('in-progress')) return 'amber'
  if (s.includes('stopped') || s.includes('entered-in-error')) return 'red'
  return 'slate'
}

const ProceduresCard: FC<Props> = ({ procedures, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...procedures]
    list.sort((a, b) => String(b?.performedDateTime ?? b?.performedPeriod?.start ?? '').localeCompare(String(a?.performedDateTime ?? a?.performedPeriod?.start ?? '')))
    return list
  }, [procedures])

  return (
    <SectionCard
      title="Procedures"
      subtitle="Procedure resources."
      count={procedures.length}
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
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No procedures found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((p, idx) => {
            const status = typeof p?.status === 'string' ? p.status : ''
            return (
              <div key={p?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{procedureName(p)}</div>
                  <div className="text-sm text-slate-600 mt-1">{whenText(p)}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {status ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(p)}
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

export default ProceduresCard

