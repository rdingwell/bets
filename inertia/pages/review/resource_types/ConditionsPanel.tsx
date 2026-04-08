import { type FC, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  conditions: any[]
  onRaw: (r: any) => void
}

function conditionTitle(c: any): string {
  return fhirStringish(c?.code) || 'Condition'
}

function refLabel(ref: any): string {
  if (!ref || typeof ref !== 'object') return '—'
  if (typeof ref.display === 'string' && ref.display.trim()) return ref.display.trim()
  if (typeof ref.reference === 'string' && ref.reference) return ref.reference
  return '—'
}

function periodText(p: any): string {
  const start = p?.start
  const end = p?.end
  const s = typeof start === 'string' ? start : ''
  const e = typeof end === 'string' ? end : ''
  if (s && e) return `${s} → ${e}`
  if (s) return s
  if (e) return e
  return '—'
}

/** FHIR choice types onset[x] / abatement[x] */
function choiceOnsetOrAbatement(c: any, prefix: 'onset' | 'abatement'): string {
  const dateTime = c?.[`${prefix}DateTime`]
  if (typeof dateTime === 'string' && dateTime) return dateTime
  const str = c?.[`${prefix}String`]
  if (typeof str === 'string' && str) return str
  const period = c?.[`${prefix}Period`]
  if (period && typeof period === 'object') {
    const t = periodText(period)
    if (t !== '—') return t
  }
  const age = c?.[`${prefix}Age`]
  const ageS = fhirStringish(age)
  if (ageS) return ageS
  const range = c?.[`${prefix}Range`]
  const rangeS = fhirStringish(range)
  if (rangeS) return rangeS
  return '—'
}

function clinicalTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const v = status.toLowerCase()
  if (v.includes('active')) return 'emerald'
  if (v.includes('recurrence') || v.includes('relapse')) return 'amber'
  if (v.includes('resolved') || v.includes('inactive') || v.includes('remission')) return 'slate'
  if (v.includes('entered-in-error')) return 'red'
  return 'slate'
}

function verificationTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' {
  const v = status.toLowerCase()
  if (v.includes('confirmed')) return 'emerald'
  if (v.includes('provisional') || v.includes('differential') || v.includes('unconfirmed')) return 'amber'
  if (v.includes('refuted') || v.includes('entered-in-error')) return 'red'
  return 'slate'
}

function noteTexts(c: any): string[] {
  const notes = Array.isArray(c?.note) ? c.note : []
  const out: string[] = []
  for (const n of notes) {
    if (n && typeof n.text === 'string' && n.text.trim()) out.push(n.text.trim())
  }
  return out
}

const SLOT = 6

const ConditionsPanel: FC<Props> = ({ conditions, onRaw }) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const sorted = useMemo(() => {
    const list = [...conditions]
    list.sort((a, b) =>
      String(b?.recordedDate ?? b?.onsetDateTime ?? '').localeCompare(
        String(a?.recordedDate ?? a?.onsetDateTime ?? '')
      )
    )
    return list
  }, [conditions])

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function rowKey(c: any, idx: number): string {
    return typeof c?.id === 'string' ? c.id : `idx-${idx}`
  }

  function listBlock(
    sectionKey: string,
    items: any[],
    label: string,
    line: (item: any, i: number) => string
  ) {
    if (items.length === 0) return null
    const open = expanded.has(sectionKey)
    const slice = items.slice(0, open ? 50 : SLOT)
    return (
      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label} ({items.length})
          </div>
          {items.length > SLOT ? (
            <button
              type="button"
              onClick={() => toggle(sectionKey)}
              className="text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              {open ? 'Show less' : 'Show more'}
            </button>
          ) : null}
        </div>
        <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
          {slice.map((item, i) => (
            <li key={`${sectionKey}-${i}`}>{line(item, i)}</li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <ResourceTypeSection
      title="Condition"
      subtitle="Clinical and verification status, onset, severity, body site, staging, evidence, and notes."
      count={conditions.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No conditions in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((c, idx) => {
            const id = rowKey(c, idx)
            const clinical = fhirStringish(c?.clinicalStatus) || '—'
            const verification = fhirStringish(c?.verificationStatus) || '—'
            const severity = fhirStringish(c?.severity)
            const categories = Array.isArray(c?.category) ? c.category : []
            const bodySites = Array.isArray(c?.bodySite) ? c.bodySite : []
            const stages = Array.isArray(c?.stage) ? c.stage : []
            const evidences = Array.isArray(c?.evidence) ? c.evidence : []
            const onset = choiceOnsetOrAbatement(c, 'onset')
            const abatement = choiceOnsetOrAbatement(c, 'abatement')
            const recorded =
              typeof c?.recordedDate === 'string' && c.recordedDate ? c.recordedDate : '—'
            const subject = refLabel(c?.subject)
            const encounter = refLabel(c?.encounter)
            const recorder = refLabel(c?.recorder)
            const asserter = refLabel(c?.asserter)
            const notes = noteTexts(c)

            return (
              <div
                key={id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{conditionTitle(c)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {clinical !== '—' ? (
                          <Badge tone={clinicalTone(clinical)}>{clinical}</Badge>
                        ) : null}
                        {verification !== '—' ? (
                          <Badge tone={verificationTone(verification)}>{verification}</Badge>
                        ) : null}
                        {severity ? <Badge tone="slate">{severity}</Badge> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(c)}
                    >
                      Raw
                    </button>
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-5 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Onset</div>
                      <div className="text-slate-800 mt-1">{onset}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Abatement</div>
                      <div className="text-slate-800 mt-1">{abatement}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recorded</div>
                      <div className="text-slate-800 mt-1">{recorded}</div>
                    </div>
                    {subject !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</div>
                        <div className="text-slate-800 mt-1">{subject}</div>
                      </div>
                    ) : null}
                    {encounter !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Encounter</div>
                        <div className="text-slate-800 mt-1">{encounter}</div>
                      </div>
                    ) : null}
                    {recorder !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recorder</div>
                        <div className="text-slate-800 mt-1">{recorder}</div>
                      </div>
                    ) : null}
                    {asserter !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Asserter</div>
                        <div className="text-slate-800 mt-1">{asserter}</div>
                      </div>
                    ) : null}
                  </div>

                  {categories.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Category
                      </div>
                      <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                        {categories.map((cat: any, i: number) => (
                          <li key={i}>{fhirStringish(cat) || '—'}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {bodySites.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Body site
                      </div>
                      <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                        {bodySites.map((bs: any, i: number) => {
                          const site = fhirStringish(bs?.site) || fhirStringish(bs)
                          return <li key={i}>{site || '—'}</li>
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {stages.length > 0
                    ? listBlock(`${id}-stage`, stages, 'Stage', (st) => {
                        const summary = fhirStringish(st?.summary)
                        const type = fhirStringish(st?.type)
                        const assessments = Array.isArray(st?.assessment) ? st.assessment : []
                        const assessLabels = assessments
                          .map((r: any) => refLabel(r))
                          .filter((s: string) => s !== '—')
                        const parts = [summary, type].filter(Boolean)
                        const head = parts.length ? parts.join(' · ') : 'Stage'
                        if (assessLabels.length === 0) return head
                        return `${head} — ${assessLabels.join(', ')}`
                      })
                    : null}

                  {evidences.length > 0
                    ? listBlock(`${id}-ev`, evidences, 'Evidence', (ev) => {
                        const codes = Array.isArray(ev?.code) ? ev.code : []
                        const codeParts = codes.map((x: any) => fhirStringish(x)).filter(Boolean)
                        const details = Array.isArray(ev?.detail) ? ev.detail : []
                        const detailLabels = details
                          .map((r: any) => refLabel(r))
                          .filter((s: string) => s !== '—')
                        const head = codeParts.length ? codeParts.join(', ') : 'Evidence'
                        if (detailLabels.length === 0) return head
                        return `${head} — ${detailLabels.join(', ')}`
                      })
                    : null}

                  {notes.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Notes</div>
                      <div className="space-y-2 text-sm text-slate-700">
                        {notes.map((t, i) => (
                          <p key={i} className="whitespace-pre-wrap leading-relaxed border-l-2 border-slate-200 pl-3">
                            {t}
                          </p>
                        ))}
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

export default ConditionsPanel
