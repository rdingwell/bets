import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  observations: any[]
  diagnosticReports: any[]
  onRaw: (resource: any) => void
}

function asMillis(s: any): number {
  if (typeof s !== 'string') return 0
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : 0
}

function titleText(r: any): string {
  if (r?.resourceType === 'DiagnosticReport') {
    return r?.code?.text || r?.code?.coding?.[0]?.display || r?.code?.coding?.[0]?.code || 'Diagnostic report'
  }
  return r?.code?.text || r?.code?.coding?.[0]?.display || r?.code?.coding?.[0]?.code || 'Imaging observation'
}

function whenText(r: any): string {
  const v = r?.effectiveDateTime || r?.issued || r?.date
  return typeof v === 'string' && v ? v : '—'
}

const ImagingCard: FC<Props> = ({ observations, diagnosticReports, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const combined = useMemo(() => {
    const list = [
      ...diagnosticReports.map((d) => ({ r: d, t: asMillis(d?.issued || d?.effectiveDateTime || d?.date) })),
      ...observations.map((o) => ({ r: o, t: asMillis(o?.effectiveDateTime || o?.issued) })),
    ]
    list.sort((a, b) => b.t - a.t)
    return list.map((x) => x.r)
  }, [diagnosticReports, observations])

  return (
    <SectionCard
      title="Imaging"
      subtitle="Imaging-related observations and reports (when present)."
      count={combined.length}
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
      {combined.length === 0 ? <div className="text-sm text-slate-600">No imaging items found.</div> : null}

      {combined.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {combined.slice(0, expanded ? 30 : 10).map((r, idx) => {
            const status = typeof r?.status === 'string' ? r.status : ''
            return (
              <div key={r?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{titleText(r)}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {r?.resourceType ?? 'Imaging'} · {whenText(r)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {status ? <Badge>{status}</Badge> : null}
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(r)}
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

export default ImagingCard

