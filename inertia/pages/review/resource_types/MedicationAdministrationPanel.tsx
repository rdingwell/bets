import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { medicationLabel, periodText, refLabel } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  medicationAdministrations: any[]
  onRaw: (r: any) => void
}

function effectiveText(m: any): string {
  if (typeof m?.effectiveDateTime === 'string' && m.effectiveDateTime) return m.effectiveDateTime
  const p = m?.effectivePeriod
  if (p && typeof p === 'object') {
    const t = periodText(p)
    if (t !== '—') return t
  }
  return '—'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('completed')) return 'emerald'
  if (s.includes('in-progress')) return 'emerald'
  if (s.includes('stopped') || s.includes('entered-in-error')) return 'red'
  if (s.includes('not-done') || s.includes('on-hold')) return 'amber'
  return 'slate'
}

const MedicationAdministrationPanel: FC<Props> = ({ medicationAdministrations, onRaw }) => {
  const sorted = useMemo(() => {
    const list = [...medicationAdministrations]
    list.sort((a, b) =>
      String(b?.effectiveDateTime ?? '').localeCompare(String(a?.effectiveDateTime ?? ''))
    )
    return list
  }, [medicationAdministrations])

  return (
    <ResourceTypeSection
      title="MedicationAdministration"
      subtitle="Given medications with effective time, context, performer, and dosage."
      count={medicationAdministrations.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No medication administrations in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((m, idx) => {
            const id = typeof m?.id === 'string' ? m.id : `idx-${idx}`
            const status = typeof m?.status === 'string' ? m.status : '—'
            const reasons = Array.isArray(m?.reasonCode) ? m.reasonCode : []
            const perfs = Array.isArray(m?.performer) ? m.performer : []
            const dosage = m?.dosage && typeof m.dosage === 'object' ? m.dosage : null
            const ctx = m?.context && typeof m.context === 'object' ? m.context : null

            return (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{medicationLabel(m)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(m)}
                    >
                      Raw
                    </button>
                  </div>
                </div>
                <div className="px-5 sm:px-8 py-5 space-y-4 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Effective</div>
                      <div className="text-slate-800 mt-1">{effectiveText(m)}</div>
                    </div>
                    {refLabel(m?.subject) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</div>
                        <div className="text-slate-800 mt-1">{refLabel(m.subject)}</div>
                      </div>
                    ) : null}
                    {ctx && refLabel(ctx.encounter) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                        <div className="text-slate-800 mt-1">{refLabel(ctx.encounter)}</div>
                      </div>
                    ) : null}
                    {refLabel(m?.request) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Request</div>
                        <div className="text-slate-800 mt-1">{refLabel(m.request)}</div>
                      </div>
                    ) : null}
                  </div>

                  {perfs.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Performer
                      </div>
                      <ul className="list-disc list-inside text-slate-800">
                        {perfs.map((pe: any, i: number) => (
                          <li key={i}>
                            {refLabel(pe?.actor)}
                            {fhirStringish(pe?.function) ? ` · ${fhirStringish(pe.function)}` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {dosage ? (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Dosage</div>
                      {typeof dosage.text === 'string' && dosage.text ? (
                        <p className="text-slate-800 whitespace-pre-wrap">{dosage.text}</p>
                      ) : null}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-800">
                        {fhirStringish(dosage.route) ? (
                          <div>
                            <span className="text-slate-500">Route: </span>
                            {fhirStringish(dosage.route)}
                          </div>
                        ) : null}
                        {dosage.dose && typeof dosage.dose === 'object' ? (
                          <div>
                            <span className="text-slate-500">Dose: </span>
                            {fhirStringish(dosage.dose)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  {reasons.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Reason</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {reasons.map((c: any, i: number) => (
                          <li key={i}>{fhirStringish(c) || '—'}</li>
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

export default MedicationAdministrationPanel
