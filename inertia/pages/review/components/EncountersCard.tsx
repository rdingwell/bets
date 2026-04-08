import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  encounters: any[]
  onRaw: (resource: any) => void
}

function encounterType(e: any): string {
  return e?.type?.[0]?.text || e?.type?.[0]?.coding?.[0]?.display || e?.class?.display || e?.class?.code || '—'
}

function whenText(e: any): string {
  const start = e?.period?.start
  const end = e?.period?.end
  const s = typeof start === 'string' ? start : ''
  const en = typeof end === 'string' ? end : ''
  if (s && en) return `${s} → ${en}`
  if (s) return s
  if (en) return en
  return '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('finished') || s.includes('completed')) return 'emerald'
  if (s.includes('in-progress')) return 'amber'
  if (s.includes('cancelled')) return 'red'
  return 'slate'
}

const EncountersCard: FC<Props> = ({ encounters, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...encounters]
    list.sort((a, b) => String(b?.period?.start ?? '').localeCompare(String(a?.period?.start ?? '')))
    return list
  }, [encounters])

  return (
    <SectionCard
      title="Encounters"
      subtitle="Visits and encounters."
      count={encounters.length}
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
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No encounters found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((e, idx) => {
            const status = typeof e?.status === 'string' ? e.status : ''
            return (
              <div key={e?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{encounterType(e)}</div>
                  <div className="text-sm text-slate-600 mt-1">{whenText(e)}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {status ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(e)}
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

export default EncountersCard

