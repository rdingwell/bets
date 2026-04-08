import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  observations: any[]
  onRaw: (resource: any) => void
}

function asMillis(s: any): number {
  if (typeof s !== 'string') return 0
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : 0
}

function whenText(o: any): string {
  const v = o?.effectiveDateTime || o?.issued
  return typeof v === 'string' && v ? v : '—'
}

function testName(o: any): string {
  return o?.code?.text || o?.code?.coding?.[0]?.display || o?.code?.coding?.[0]?.code || '—'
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

const LabsCard: FC<Props> = ({ observations, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const latestByTest = useMemo(() => {
    const map = new Map<string, any>()
    for (const o of observations) {
      const k = testName(o)
      const cur = map.get(k)
      if (!cur) {
        map.set(k, o)
        continue
      }
      if (asMillis(o?.effectiveDateTime || o?.issued) > asMillis(cur?.effectiveDateTime || cur?.issued)) map.set(k, o)
    }
    return Array.from(map.entries())
      .map(([name, o]) => ({ name, o }))
      .sort((a, b) => asMillis(b.o?.effectiveDateTime || b.o?.issued) - asMillis(a.o?.effectiveDateTime || a.o?.issued))
  }, [observations])

  return (
    <SectionCard
      title="Labs"
      subtitle="Latest results by test (expand for more)."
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
      {latestByTest.length === 0 ? <div className="text-sm text-slate-600">No lab results found.</div> : null}

      {latestByTest.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {latestByTest.slice(0, expanded ? 30 : 10).map(({ name, o }) => (
            <div key={name} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">{name}</div>
                <div className="text-sm text-slate-600 mt-1">{whenText(o)}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {typeof o?.status === 'string' ? <Badge>{o.status}</Badge> : null}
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
      ) : null}
    </SectionCard>
  )
}

export default LabsCard

