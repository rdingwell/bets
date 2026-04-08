import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  observations: any[]
  onRaw: (resource: any) => void
}

function formatWhen(o: any): string {
  const v = o?.effectiveDateTime || o?.issued
  return typeof v === 'string' && v ? v : '—'
}

function codeLabel(o: any): string {
  return (
    o?.code?.text ||
    o?.code?.coding?.[0]?.display ||
    o?.code?.coding?.[0]?.code ||
    '—'
  )
}

function valueText(o: any): string {
  if (o?.valueQuantity) {
    const v = o.valueQuantity.value
    const u = o.valueQuantity.unit || o.valueQuantity.code || ''
    if (typeof v === 'number' || typeof v === 'string') return `${v}${u ? ` ${u}` : ''}`
  }
  if (typeof o?.valueString === 'string') return o.valueString
  if (o?.valueCodeableConcept) return o.valueCodeableConcept.text || o.valueCodeableConcept.coding?.[0]?.display || '—'
  return '—'
}

function asMillis(s: any): number {
  if (typeof s !== 'string') return 0
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : 0
}

const VitalsCard: FC<Props> = ({ observations, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const latestByCode = useMemo(() => {
    const map = new Map<string, any>()
    for (const o of observations) {
      const key = codeLabel(o)
      const current = map.get(key)
      if (!current) {
        map.set(key, o)
        continue
      }
      if (asMillis(o?.effectiveDateTime || o?.issued) > asMillis(current?.effectiveDateTime || current?.issued)) {
        map.set(key, o)
      }
    }
    return Array.from(map.entries())
      .map(([label, o]) => ({ label, o }))
      .sort((a, b) => asMillis(b.o?.effectiveDateTime || b.o?.issued) - asMillis(a.o?.effectiveDateTime || a.o?.issued))
  }, [observations])

  const recent = useMemo(() => {
    return [...observations].sort((a, b) => asMillis(b?.effectiveDateTime || b?.issued) - asMillis(a?.effectiveDateTime || a?.issued))
  }, [observations])

  return (
    <SectionCard
      title="Vitals"
      subtitle="Latest readings with quick access to recent history."
      count={observations.length}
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
      {latestByCode.length === 0 ? <div className="text-sm text-slate-600">No vitals found.</div> : null}

      {latestByCode.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {latestByCode.slice(0, 6).map(({ label, o }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-semibold text-slate-900">{label}</div>
                {typeof o?.status === 'string' ? <Badge>{o.status}</Badge> : null}
              </div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">{valueText(o)}</div>
              <div className="mt-2 text-sm text-slate-600">{formatWhen(o)}</div>
              <div className="mt-4">
                <button
                  type="button"
                  className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                  onClick={() => onRaw(o)}
                >
                  Raw
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {expanded ? (
        <div className="mt-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Recent vitals</div>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
            {recent.slice(0, 30).map((o, idx) => (
              <div key={o?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{codeLabel(o)}</div>
                  <div className="text-sm text-slate-600 mt-1">{formatWhen(o)}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-sm font-semibold text-slate-900 tabular-nums">{valueText(o)}</div>
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(o)}
                  >
                    Raw
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </SectionCard>
  )
}

export default VitalsCard

