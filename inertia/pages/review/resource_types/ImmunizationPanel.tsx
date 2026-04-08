import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { refLabel } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  immunizations: any[]
  onRaw: (r: any) => void
}

function title(i: any): string {
  return fhirStringish(i?.vaccineCode) || 'Immunization'
}

function occurrenceText(i: any): string {
  if (typeof i?.occurrenceDateTime === 'string' && i.occurrenceDateTime) return i.occurrenceDateTime
  if(typeof i?.occurrenceString === 'string' && i.occurrenceString) return i.occurrenceString
  return '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('completed')) return 'emerald'
  if (s.includes('entered-in-error')) return 'red'
  if (s.includes('not-done')) return 'amber'
  return 'slate'
}

const ImmunizationPanel: FC<Props> = ({ immunizations, onRaw }) => {
  const sorted = useMemo(() => {
    const list = [...immunizations]
    list.sort((a, b) =>
      String(b?.occurrenceDateTime ?? '').localeCompare(String(a?.occurrenceDateTime ?? ''))
    )
    return list
  }, [immunizations])

  return (
    <ResourceTypeSection
      title="Immunization"
      subtitle="Vaccine events with lot, site, route, and performer."
      count={immunizations.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No immunizations in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((i, idx) => {
            const id = typeof i?.id === 'string' ? i.id : `idx-${idx}`
            const status = typeof i?.status === 'string' ? i.status : '—'
            const performers = Array.isArray(i?.performer) ? i.performer : []
            const reasons = Array.isArray(i?.reasonCode) ? i.reasonCode : []

            return (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{title(i)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                        {i?.primarySource === true ? <Badge tone="slate">Primary source</Badge> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(i)}
                    >
                      Raw
                    </button>
                  </div>
                </div>
                <div className="px-5 sm:px-8 py-5 space-y-4 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occurrence</div>
                      <div className="text-slate-800 mt-1">{occurrenceText(i)}</div>
                    </div>
                    {refLabel(i?.patient) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Patient</div>
                        <div className="text-slate-800 mt-1">{refLabel(i.patient)}</div>
                      </div>
                    ) : null}
                    {refLabel(i?.encounter) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                        <div className="text-slate-800 mt-1">{refLabel(i.encounter)}</div>
                      </div>
                    ) : null}
                    {typeof i?.lotNumber === 'string' && i.lotNumber ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Lot</div>
                        <div className="text-slate-800 mt-1 font-mono text-[13px]">{i.lotNumber}</div>
                      </div>
                    ) : null}
                    {typeof i?.expirationDate === 'string' && i.expirationDate ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Expiration</div>
                        <div className="text-slate-800 mt-1">{i.expirationDate}</div>
                      </div>
                    ) : null}
                  </div>

                  {(fhirStringish(i?.site) || fhirStringish(i?.route)) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {fhirStringish(i?.site) ? (
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Site</div>
                          <div className="text-slate-800 mt-1">{fhirStringish(i.site)}</div>
                        </div>
                      ) : null}
                      {fhirStringish(i?.route) ? (
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Route</div>
                          <div className="text-slate-800 mt-1">{fhirStringish(i.route)}</div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {i?.doseQuantity && typeof i.doseQuantity === 'object' ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Dose</div>
                      <div className="text-slate-800 mt-1">{fhirStringish(i.doseQuantity) || '—'}</div>
                    </div>
                  ) : null}

                  {performers.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Performer</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {performers.map((pe: any, pi: number) => (
                          <li key={pi}>
                            {refLabel(pe?.actor)}
                            {fhirStringish(pe?.function) ? ` · ${fhirStringish(pe.function)}` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {reasons.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Reason</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {reasons.map((c: any, ri: number) => (
                          <li key={ri}>{fhirStringish(c) || '—'}</li>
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

export default ImmunizationPanel
