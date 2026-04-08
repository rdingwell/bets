import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { periodText, refLabel } from '../lib/fhir_resource_helpers'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  documentReferences: any[]
  onRaw: (r: any) => void
}

function title(d: any): string {
  return fhirStringish(d?.type) || fhirStringish(d?.category?.[0]) || 'Document'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const s = status.toLowerCase()
  if (s.includes('current')) return 'emerald'
  if (s.includes('superseded')) return 'amber'
  if (s.includes('entered-in-error')) return 'red'
  return 'slate'
}

const DocumentReferencePanel: FC<Props> = ({ documentReferences, onRaw }) => {
  const sorted = useMemo(() => {
    const list = [...documentReferences]
    list.sort((a, b) =>
      String(b?.date ?? '').localeCompare(String(a?.date ?? ''))
    )
    return list
  }, [documentReferences])

  return (
    <ResourceTypeSection
      title="DocumentReference"
      subtitle="Documents with type, authors, dates, and content attachments."
      count={documentReferences.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No document references in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((d, idx) => {
            const id = typeof d?.id === 'string' ? d.id : `idx-${idx}`
            const status = typeof d?.status === 'string' ? d.status : '—'
            const cats = Array.isArray(d?.category) ? d.category : []
            const authors = Array.isArray(d?.author) ? d.author : []
            const content = Array.isArray(d?.content) ? d.content : []
            const ctx = d?.context && typeof d.context === 'object' ? d.context : null

            return (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{title(d)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                      </div>
                      {typeof d?.description === 'string' && d.description.trim() ? (
                        <p className="text-sm text-slate-600 mt-2 line-clamp-3">{d.description.trim()}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(d)}
                    >
                      Raw
                    </button>
                  </div>
                </div>
                <div className="px-5 sm:px-8 py-5 space-y-4 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Date</div>
                      <div className="text-slate-800 mt-1">
                        {typeof d?.date === 'string' && d.date ? d.date : '—'}
                      </div>
                    </div>
                    {refLabel(d?.subject) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</div>
                        <div className="text-slate-800 mt-1">{refLabel(d.subject)}</div>
                      </div>
                    ) : null}
                    {refLabel(d?.custodian) !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Custodian</div>
                        <div className="text-slate-800 mt-1">{refLabel(d.custodian)}</div>
                      </div>
                    ) : null}
                  </div>

                  {ctx ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {refLabel(ctx.encounter) !== '—' ? (
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                          <div className="text-slate-800 mt-1">{refLabel(ctx.encounter)}</div>
                        </div>
                      ) : null}
                      {ctx.period && typeof ctx.period === 'object' ? (
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Context period
                          </div>
                          <div className="text-slate-800 mt-1">{periodText(ctx.period)}</div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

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

                  {authors.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Author</div>
                      <ul className="list-disc list-inside text-slate-800">
                        {authors.map((a: any, i: number) => (
                          <li key={i}>{refLabel(a)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {content.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Content ({content.length})
                      </div>
                      <div className="space-y-3">
                        {content.map((c: any, i: number) => {
                          const att = c?.attachment && typeof c.attachment === 'object' ? c.attachment : null
                          const url = att && typeof att.url === 'string' ? att.url : ''
                          const ttl = att && typeof att.title === 'string' ? att.title : ''
                          const ct = att && typeof att.contentType === 'string' ? att.contentType : ''
                          return (
                            <div key={i} className="rounded-xl border border-slate-200 px-4 py-3 bg-slate-50/50">
                              {ttl ? <div className="font-medium text-slate-900">{ttl}</div> : null}
                              <div className="text-xs font-mono text-slate-600 mt-1 space-y-0.5">
                                {ct ? <div>{ct}</div> : null}
                                {url ? (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-700 hover:underline break-all"
                                  >
                                    {url}
                                  </a>
                                ) : null}
                                {!url && !ttl && !ct ? <div className="text-slate-500">Attachment (see Raw)</div> : null}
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

export default DocumentReferencePanel
