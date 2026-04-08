import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { dosageSummary, medicationLabel, refLabel } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  medicationRequests: any[]
  onRaw: (r: any) => void
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('active') || s.includes('completed')) return 'emerald'
  if (s.includes('stopped') || s.includes('entered-in-error')) return 'red'
  if (s.includes('draft') || s.includes('on-hold') || s.includes('unknown')) return 'amber'
  return 'slate'
}

const MedicationRequestPanel: FC<Props> = ({ medicationRequests, onRaw }) => {
  const sorted = useMemo(() => {
    const list = [...medicationRequests]
    list.sort((a, b) =>
      String(b?.authoredOn ?? '').localeCompare(String(a?.authoredOn ?? ''))
    )
    return list
  }, [medicationRequests])

  return (
    <ResourceTypeSection
      title="MedicationRequest"
      subtitle="Orders with intent, dose instructions, requester, and dispense details."
      count={medicationRequests.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No medication requests in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((m, idx) => {
            const id = typeof m?.id === 'string' ? m.id : `idx-${idx}`
            const status = typeof m?.status === 'string' ? m.status : '—'
            const intent = typeof m?.intent === 'string' ? m.intent : '—'
            const cats = Array.isArray(m?.category) ? m.category : []
            const reasons = Array.isArray(m?.reasonCode) ? m.reasonCode : []
            const notes = Array.isArray(m?.note) ? m.note : []
            const di = Array.isArray(m?.dosageInstruction) ? m.dosageInstruction : []
            const priority = fhirStringish(m?.priority)

            return (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{medicationLabel(m)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                        {intent !== '—' ? <Badge tone="slate">{intent}</Badge> : null}
                        {priority ? <Badge tone="blue">{priority}</Badge> : null}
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
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Authored</div>
                      <div className="text-slate-800 mt-1">
                        {typeof m?.authoredOn === 'string' && m.authoredOn ? m.authoredOn : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Dosage</div>
                      <div className="text-slate-800 mt-1">{dosageSummary(m)}</div>
                    </div>
                    {refLabel(m?.subject) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</div>
                        <div className="text-slate-800 mt-1">{refLabel(m.subject)}</div>
                      </div>
                    ) : null}
                    {refLabel(m?.encounter) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                        <div className="text-slate-800 mt-1">{refLabel(m.encounter)}</div>
                      </div>
                    ) : null}
                    {refLabel(m?.requester) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Requester</div>
                        <div className="text-slate-800 mt-1">{refLabel(m.requester)}</div>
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

                  {di.length > 1 || (di.length === 1 && typeof di[0]?.text === 'string' && di[0].text) ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Instructions ({di.length})
                      </div>
                      <ul className="list-disc list-inside text-slate-800 space-y-1">
                        {di.map((d: any, i: number) => (
                          <li key={i}>
                            {typeof d?.text === 'string' && d.text.trim()
                              ? d.text.trim()
                              : fhirStringish(d?.additionalInstruction) || `Instruction ${i + 1}`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {notes.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Notes</div>
                      <div className="space-y-2 text-slate-700">
                        {notes.map((n: any, i: number) =>
                          n?.text && typeof n.text === 'string' ? (
                            <p key={i} className="whitespace-pre-wrap border-l-2 border-slate-200 pl-3">
                              {n.text}
                            </p>
                          ) : null
                        )}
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

export default MedicationRequestPanel
