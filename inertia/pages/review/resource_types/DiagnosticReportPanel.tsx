import { type FC, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { periodText, refLabel } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  diagnosticReports: any[]
  onRaw: (r: any) => void
}

function title(r: any): string {
  return fhirStringish(r?.code) || 'Diagnostic report'
}

function effectiveText(r: any): string {
  if (typeof r?.effectiveDateTime === 'string' && r.effectiveDateTime) return r.effectiveDateTime
  const p = r?.effectivePeriod
  if (p && typeof p === 'object') {
    const t = periodText(p)
    if (t !== '—') return t
  }
  return '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('final') || s.includes('amended') || s.includes('corrected')) return 'emerald'
  if (s.includes('partial') || s.includes('preliminary')) return 'amber'
  if (s.includes('cancelled') || s.includes('entered-in-error')) return 'red'
  return 'slate'
}

const SLOT = 8

const DiagnosticReportPanel: FC<Props> = ({ diagnosticReports, onRaw }) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const sorted = useMemo(() => {
    const list = [...diagnosticReports]
    list.sort((a, b) =>
      String(b?.issued ?? b?.effectiveDateTime ?? '').localeCompare(
        String(a?.issued ?? a?.effectiveDateTime ?? '')
      )
    )
    return list
  }, [diagnosticReports])

  function toggle(k: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(k)) next.delete(k)
      else next.add(k)
      return next
    })
  }

  return (
    <ResourceTypeSection
      title="DiagnosticReport"
      subtitle="Results with effective time, performers, specimens, and linked observations."
      count={diagnosticReports.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No diagnostic reports in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((r, idx) => {
            const id = typeof r?.id === 'string' ? r.id : `idx-${idx}`
            const status = typeof r?.status === 'string' ? r.status : '—'
            const cats = Array.isArray(r?.category) ? r.category : []
            const results = Array.isArray(r?.result) ? r.result : []
            const imaging = Array.isArray(r?.imagingStudy) ? r.imagingStudy : []
            const specimens = Array.isArray(r?.specimen) ? r.specimen : []
            const perfs = Array.isArray(r?.performer) ? r.performer : []
            const open = expanded.has(id)
            const resSlice = results.slice(0, open ? 60 : SLOT)

            return (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{title(r)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(r)}
                    >
                      Raw
                    </button>
                  </div>
                </div>
                <div className="px-5 sm:px-8 py-5 space-y-4 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Effective</div>
                      <div className="text-slate-800 mt-1">{effectiveText(r)}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Issued</div>
                      <div className="text-slate-800 mt-1">
                        {typeof r?.issued === 'string' && r.issued ? r.issued : '—'}
                      </div>
                    </div>
                    {refLabel(r?.subject) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</div>
                        <div className="text-slate-800 mt-1">{refLabel(r.subject)}</div>
                      </div>
                    ) : null}
                    {refLabel(r?.encounter) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                        <div className="text-slate-800 mt-1">{refLabel(r.encounter)}</div>
                      </div>
                    ) : null}
                  </div>

                  {cats.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Category</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {cats.map((c: any, i: number) => (
                          <li key={i}>{fhirStringish(c) || '—'}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {perfs.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Performer</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {perfs.map((p: any, i: number) => (
                          <li key={i}>{refLabel(p)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {specimens.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Specimen</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {specimens.map((s: any, i: number) => (
                          <li key={i}>{refLabel(s)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {results.length > 0 ? (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Result references ({results.length})
                        </div>
                        {results.length > SLOT ? (
                          <button
                            type="button"
                            onClick={() => toggle(id)}
                            className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                          >
                            {open ? 'Show less' : 'Show more'}
                          </button>
                        ) : null}
                      </div>
                      <ul className="list-disc list-inside text-slate-800 font-mono text-[13px]">
                        {resSlice.map((ref: any, i: number) => (
                          <li key={i}>{refLabel(ref)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {imaging.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Imaging study
                      </div>
                      <ul className="list-disc list-inside text-slate-800">
                        {imaging.map((im: any, i: number) => (
                          <li key={i}>{refLabel(im)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {typeof r?.conclusion === 'string' && r.conclusion.trim() ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Conclusion
                      </div>
                      <p className="text-slate-800 whitespace-pre-wrap">{r.conclusion.trim()}</p>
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

export default DiagnosticReportPanel
