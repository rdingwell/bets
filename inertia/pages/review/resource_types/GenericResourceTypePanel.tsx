import { type FC, useMemo, useState, useCallback } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { useAutoExpand } from '../lib/use_auto_expand'
import ResourceTypeSection from './ResourceTypeSection'
import Highlight from '../components/Highlight'

type Props = {
  resourceType: string
  resources: any[]
  onRaw: (r: any) => void
}

function displayText(r: any): string {
  const parts = [
    fhirStringish(r?.text),
    fhirStringish(r?.code),
    fhirStringish(r?.type),
    fhirStringish(r?.name?.[0]),
    typeof r?.title === 'string' ? r.title : '',
    typeof r?.description === 'string' ? r.description : '',
    typeof r?.status === 'string' ? r.status : '',
  ]
  return parts.find((p) => p) || '—'
}

const SLOT = 10

const GenericResourceTypePanel: FC<Props> = ({ resourceType, resources, onRaw }) => {
  const [expanded, setExpanded] = useState(false)
  const setExpandedCb = useCallback((v: boolean) => setExpanded(v), [])

  const list = useMemo(() => resources ?? [], [resources])

  useAutoExpand(list, SLOT, expanded, setExpandedCb)

  return (
    <ResourceTypeSection
      title={resourceType}
      subtitle="Generic view (no specialized renderer yet)."
      count={list.length}
      right={
        list.length > SLOT ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="min-h-[3rem] px-5 py-3 bg-white border border-slate-200/90 rounded-xl text-[15px] font-medium hover:bg-slate-50 transition-colors duration-200 inline-flex items-center gap-2.5 shadow-sm"
          >
            {expanded ? 'Show less' : 'Show more'}
          </button>
        ) : null
      }
    >
      {list.length === 0 ? <div className="text-sm text-slate-600">None found.</div> : null}

      {list.length > 0 ? (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          {list.slice(0, expanded ? 60 : SLOT).map((r, idx) => (
            <div key={r?.id ?? `${idx}`} id={r?.id ? `resource-${resourceType}-${r.id}` : undefined} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate"><Highlight text={displayText(r)} /></div>
                <div className="text-sm text-slate-600 mt-1 font-mono truncate">{r?.id ? String(r.id) : '—'}</div>
              </div>
              <button
                type="button"
                className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0"
                onClick={() => onRaw(r)}
              >
                Raw
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </ResourceTypeSection>
  )
}

export default GenericResourceTypePanel

