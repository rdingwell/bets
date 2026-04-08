import { type FC, useMemo, useState } from 'react'
import { displayForResource } from '../lib/display_for_resource'
import { extractTimelineDate, timelineSummary } from '../lib/fhir_resource_helpers'
import Badge from '../components/Badge'
import Highlight from '../components/Highlight'

type Props = {
  resources: any[]
  onRaw: (r: any) => void
  onNavigate: (r: any) => void
}

type TimelineEvent = {
  resource: any
  resourceType: string
  date: string | null
  dateMs: number
  title: string
  summary: string
}

const TYPE_TONES: Record<string, 'emerald' | 'amber' | 'blue' | 'red' | 'slate'> = {
  Encounter: 'blue',
  Condition: 'amber',
  Procedure: 'emerald',
  Observation: 'slate',
  MedicationRequest: 'blue',
  MedicationAdministration: 'emerald',
  Immunization: 'emerald',
  DiagnosticReport: 'amber',
  DocumentReference: 'slate',
  CarePlan: 'blue',
  Patient: 'slate',
}

function formatDayHeader(dateStr: string): string {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 10)
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function dayKey(dateStr: string): string {
  return dateStr.slice(0, 10)
}

const TimelinePanel: FC<Props> = ({ resources, onRaw, onNavigate }) => {
  const [newestFirst, setNewestFirst] = useState(true)

  const events = useMemo<TimelineEvent[]>(() => {
    return resources.map((r) => {
      const date = extractTimelineDate(r)
      return {
        resource: r,
        resourceType: typeof r?.resourceType === 'string' ? r.resourceType : 'Resource',
        date,
        dateMs: date ? new Date(date).getTime() : 0,
        title: displayForResource(r),
        summary: timelineSummary(r),
      }
    })
  }, [resources])

  const sorted = useMemo(() => {
    const dated = events.filter((e) => e.dateMs > 0)
    const undated = events.filter((e) => e.dateMs === 0)
    dated.sort((a, b) => (newestFirst ? b.dateMs - a.dateMs : a.dateMs - b.dateMs))
    return { dated, undated }
  }, [events, newestFirst])

  const groups = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>()
    for (const e of sorted.dated) {
      const key = dayKey(e.date!)
      const list = map.get(key) ?? []
      list.push(e)
      map.set(key, list)
    }
    return Array.from(map.entries())
  }, [sorted.dated])

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 sm:px-10 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <h2 className="text-lg font-bold text-slate-900">Timeline</h2>
              <span className="text-sm text-slate-500 tabular-nums">{resources.length} events</span>
            </div>
            <p className="text-sm text-slate-600 mt-1.5">
              All resources plotted chronologically by their primary date.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0"
          >
            {newestFirst ? 'Oldest first' : 'Newest first'}
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-10">
        {groups.length === 0 && sorted.undated.length === 0 ? (
          <p className="text-sm text-slate-600">No resources to display.</p>
        ) : (
          <div className="relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-slate-200" />

            <div className="space-y-8">
              {groups.map(([key, evts]) => (
                <div key={key}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-[15px] h-[15px] rounded-full bg-slate-300 border-2 border-white shadow-sm shrink-0 relative z-10" />
                    <div className="text-sm font-semibold text-slate-700">
                      {formatDayHeader(evts[0].date!)}
                    </div>
                  </div>
                  <div className="ml-[29px] space-y-2">
                    {evts.map((evt, i) => (
                      <div
                        key={`${evt.resourceType}-${evt.resource?.id ?? i}`}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 hover:bg-slate-50 transition-colors"
                      >
                        <Badge tone={TYPE_TONES[evt.resourceType] ?? 'slate'}>
                          {evt.resourceType}
                        </Badge>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            className="text-sm font-medium text-slate-900 hover:text-blue-700 hover:underline text-left truncate block max-w-full"
                            onClick={() => onNavigate(evt.resource)}
                          >
                            <Highlight text={evt.title} />
                          </button>
                          {evt.summary ? (
                            <div className="text-xs text-slate-500 mt-0.5">
                              <Highlight text={evt.summary} />
                            </div>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-slate-400 tabular-nums hidden sm:inline">
                            {evt.date!.length > 10 ? evt.date!.slice(11, 19) : ''}
                          </span>
                          <button
                            type="button"
                            className="min-h-[2rem] px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-medium hover:bg-slate-50 shadow-sm"
                            onClick={() => onRaw(evt.resource)}
                          >
                            Raw
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {sorted.undated.length > 0 ? (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-[15px] h-[15px] rounded-full bg-slate-200 border-2 border-white shadow-sm shrink-0 relative z-10" />
                    <div className="text-sm font-semibold text-slate-500">Undated</div>
                  </div>
                  <div className="ml-[29px] space-y-2">
                    {sorted.undated.map((evt, i) => (
                      <div
                        key={`undated-${evt.resourceType}-${evt.resource?.id ?? i}`}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 hover:bg-slate-50 transition-colors"
                      >
                        <Badge tone={TYPE_TONES[evt.resourceType] ?? 'slate'}>
                          {evt.resourceType}
                        </Badge>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            className="text-sm font-medium text-slate-900 hover:text-blue-700 hover:underline text-left truncate block max-w-full"
                            onClick={() => onNavigate(evt.resource)}
                          >
                            <Highlight text={evt.title} />
                          </button>
                          {evt.summary ? (
                            <div className="text-xs text-slate-500 mt-0.5">
                              <Highlight text={evt.summary} />
                            </div>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          className="min-h-[2rem] px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-medium hover:bg-slate-50 shadow-sm shrink-0"
                          onClick={() => onRaw(evt.resource)}
                        >
                          Raw
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TimelinePanel
