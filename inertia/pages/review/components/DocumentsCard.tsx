import { type FC, useMemo, useState } from 'react'
import SectionCard from './SectionCard'
import Badge from './Badge'

type Props = {
  documents: any[]
  onRaw: (resource: any) => void
}

function titleText(d: any): string {
  return (
    d?.description ||
    d?.title ||
    d?.type?.text ||
    d?.type?.coding?.[0]?.display ||
    d?.code?.text ||
    d?.code?.coding?.[0]?.display ||
    '—'
  )
}

function whenText(d: any): string {
  const v = d?.date || d?.effectiveDateTime || d?.issued
  return typeof v === 'string' && v ? v : '—'
}

const DocumentsCard: FC<Props> = ({ documents, onRaw }) => {
  const [expanded, setExpanded] = useState(false)

  const sorted = useMemo(() => {
    const list = [...documents]
    list.sort((a, b) => String(b?.date ?? b?.issued ?? '').localeCompare(String(a?.date ?? a?.issued ?? '')))
    return list
  }, [documents])

  return (
    <SectionCard
      title="Documents"
      subtitle="DocumentReference and DiagnosticReport summaries."
      count={documents.length}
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
      {sorted.length === 0 ? <div className="text-sm text-slate-600">No documents found.</div> : null}

      {sorted.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {sorted.slice(0, expanded ? 30 : 10).map((d, idx) => {
            const status = typeof d?.status === 'string' ? d.status : ''
            return (
              <div key={d?.id ?? `${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{titleText(d)}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {d?.resourceType ?? 'Document'} · {whenText(d)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {status ? <Badge>{status}</Badge> : null}
                  <button
                    type="button"
                    className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                    onClick={() => onRaw(d)}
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

export default DocumentsCard

