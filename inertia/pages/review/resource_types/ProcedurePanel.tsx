import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { periodText } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'
import ResourceLink from '../components/ResourceLink'
import Highlight from '../components/Highlight'

type Props = {
  procedures: any[]
  onRaw: (r: any) => void
}

function title(p: any): string {
  return fhirStringish(p?.code) || 'Procedure'
}

function performedText(p: any): string {
  if (typeof p?.performedDateTime === 'string' && p.performedDateTime) return p.performedDateTime
  if (typeof p?.performedString === 'string' && p.performedString) return p.performedString
  const pr = p?.performedPeriod
  if (pr && typeof pr === 'object') {
    const t = periodText(pr)
    if (t !== '—') return t
  }
  const age = fhirStringish(p?.performedAge)
  if (age) return age
  const range = fhirStringish(p?.performedRange)
  if (range) return range
  return '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' | 'blue' {
  const s = status.toLowerCase()
  if (s.includes('completed')) return 'emerald'
  if (s.includes('in-progress')) return 'blue'
  if (s.includes('preparation') || s.includes('not-done')) return 'amber'
  if (s.includes('stopped') || s.includes('entered-in-error')) return 'red'
  return 'slate'
}

const ProcedurePanel: FC<Props> = ({ procedures, onRaw }) => {
  const sorted = useMemo(() => {
    const list = [...procedures]
    list.sort((a, b) =>
      String(b?.performedDateTime ?? b?.recorded ?? '').localeCompare(
        String(a?.performedDateTime ?? a?.recorded ?? '')
      )
    )
    return list
  }, [procedures])

  return (
    <ResourceTypeSection title="Procedure" subtitle="Interventions with timing, encounter, and outcomes." count={procedures.length}>
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No procedures in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((p, idx) => {
            const id = typeof p?.id === 'string' ? p.id : `idx-${idx}`
            const status = typeof p?.status === 'string' ? p.status : '—'
            const categories = Array.isArray(p?.category) ? p.category : []
            const reasonCodes = Array.isArray(p?.reasonCode) ? p.reasonCode : []
            const complications = Array.isArray(p?.complication) ? p.complication : []
            const used = Array.isArray(p?.usedReference) ? p.usedReference : []

            return (
              <div key={id} id={`resource-Procedure-${id}`} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">
                        <Highlight text={title(p)} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                        {typeof p?.outcome === 'object' ? (
                          <Badge tone="slate">{fhirStringish(p.outcome) || '—'}</Badge>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(p)}
                    >
                      Raw
                    </button>
                  </div>
                </div>
                <div className="px-5 sm:px-8 py-5 space-y-4 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Performed</div>
                      <div className="text-slate-800 mt-1">{performedText(p)}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recorded</div>
                      <div className="text-slate-800 mt-1">
                        {typeof p?.recorded === 'string' && p.recorded ? p.recorded : '—'}
                      </div>
                    </div>
                    {p?.encounter?.reference || p?.encounter?.display ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                        <div className="text-slate-800 mt-1">
                          <ResourceLink reference={p.encounter} />
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {categories.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Category</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {categories.map((c: any, i: number) => (
                          <li key={i}>{fhirStringish(c) || '—'}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {reasonCodes.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Reason</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {reasonCodes.map((c: any, i: number) => (
                          <li key={i}>{fhirStringish(c) || '—'}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {complications.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Complication ({complications.length})
                      </div>
                      <ul className="list-disc list-inside text-slate-800">
                        {complications.map((r: any, i: number) => (
                          <li key={i}>
                            <ResourceLink reference={r} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {used.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Used</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {used.map((r: any, i: number) => (
                          <li key={i}>
                            <ResourceLink reference={r} />
                          </li>
                        ))}
                      </ul>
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

export default ProcedurePanel
