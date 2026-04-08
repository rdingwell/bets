import { type FC, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  carePlans: any[]
  onRaw: (r: any) => void
}

function planTitle(cp: any): string {
  if (typeof cp?.title === 'string' && cp.title.trim()) return cp.title.trim()
  const cat = Array.isArray(cp?.category) ? cp.category[0] : null
  return fhirStringish(cat) || 'Care plan'
}

function periodText(cp: any): string {
  const start = cp?.period?.start
  const end = cp?.period?.end
  const s = typeof start === 'string' ? start : ''
  const e = typeof end === 'string' ? end : ''
  if (s && e) return `${s} → ${e}`
  if (s) return s
  if (e) return e
  return '—'
}

function refLabel(ref: any): string {
  if (!ref || typeof ref !== 'object') return '—'
  if (typeof ref.display === 'string' && ref.display.trim()) return ref.display.trim()
  if (typeof ref.reference === 'string' && ref.reference) return ref.reference
  return '—'
}

function activityLine(act: any): { label: string; status: string; kind: string } {
  const d = act?.detail
  const ref = act?.reference
  let label = ''
  if (typeof ref?.display === 'string' && ref.display) label = ref.display
  else if (typeof ref?.reference === 'string') label = ref.reference
  else if (d && typeof d.description === 'string' && d.description) label = d.description
  else label = fhirStringish(d?.code) || 'Activity'
  const status = typeof d?.status === 'string' ? d.status : '—'
  const kind = typeof d?.kind === 'string' ? d.kind : '—'
  return { label, status, kind }
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('active') || s.includes('completed')) return 'emerald'
  if (s.includes('draft') || s.includes('unknown') || s.includes('on-hold')) return 'amber'
  if (s.includes('revoked') || s.includes('entered-in-error')) return 'red'
  return 'slate'
}

const CarePlanPanel: FC<Props> = ({ carePlans, onRaw }) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const sorted = useMemo(() => {
    const list = [...carePlans]
    list.sort((a, b) => String(b?.period?.start ?? b?.created ?? '').localeCompare(String(a?.period?.start ?? a?.created ?? '')))
    return list
  }, [carePlans])

  function toggleActivities(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function planKey(cp: any, idx: number): string {
    return typeof cp?.id === 'string' ? cp.id : `idx-${idx}`
  }

  return (
    <ResourceTypeSection
      title="CarePlan"
      subtitle="Care plans with period, problems addressed, goals, and activities."
      count={carePlans.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No care plans in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((cp, idx) => {
            const id = planKey(cp, idx)
            const status = typeof cp?.status === 'string' ? cp.status : '—'
            const intent = typeof cp?.intent === 'string' ? cp.intent : '—'
            const description =
              typeof cp?.description === 'string' && cp.description.trim() ? cp.description.trim() : null
            const addresses = Array.isArray(cp?.addresses) ? cp.addresses : []
            const goals = Array.isArray(cp?.goal) ? cp.goal : []
            const activities = Array.isArray(cp?.activity) ? cp.activity : []
            const activitiesOpen = expandedIds.has(id)
            const showAct = activities.slice(0, activitiesOpen ? 50 : 6)

            return (
              <div
                key={id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{planTitle(cp)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                        {intent !== '—' ? <Badge>{intent}</Badge> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(cp)}
                    >
                      Raw
                    </button>
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-5 space-y-5">
                  {description ? (
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{description}</p>
                  ) : null}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Period</div>
                      <div className="text-slate-800 mt-1">{periodText(cp)}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Created</div>
                      <div className="text-slate-800 mt-1">{formatDate(cp?.created)}</div>
                    </div>
                  </div>

                  {addresses.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Addresses (problems)
                      </div>
                      <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                        {addresses.map((ref: any, i: number) => (
                          <li key={i}>{refLabel(ref)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {goals.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Goals</div>
                      <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                        {goals.map((ref: any, i: number) => (
                          <li key={i}>{refLabel(ref)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {activities.length > 0 ? (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Activities ({activities.length})
                        </div>
                        {activities.length > 6 ? (
                          <button
                            type="button"
                            onClick={() => toggleActivities(id)}
                            className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                          >
                            {activitiesOpen ? 'Show less' : 'Show more'}
                          </button>
                        ) : null}
                      </div>
                      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
                        {showAct.map((act: any, i: number) => {
                          const { label, status: actStatus, kind } = activityLine(act)
                          return (
                            <div key={i} className="px-4 py-3 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div className="text-sm font-medium text-slate-900 min-w-0">{label}</div>
                              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs text-slate-600">
                                {kind !== '—' ? <span className="tabular-nums">{kind}</span> : null}
                                {actStatus !== '—' ? <Badge tone="slate">{actStatus}</Badge> : null}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </ResourceTypeSection>
  )
}

function formatDate(v: any): string {
  return typeof v === 'string' && v ? v : '—'
}

export default CarePlanPanel
