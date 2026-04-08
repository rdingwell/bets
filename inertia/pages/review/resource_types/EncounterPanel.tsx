import { type FC, useMemo, useState } from 'react'
import {
  encounterCanonicalKey,
  encounterMatchTargets,
  findBundleResourcesReferencingEncounter,
} from '../lib/bundle_reference_index'
import { displayForResource } from '../lib/display_for_resource'
import { fhirStringish } from '../lib/fhir_display'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'

type Props = {
  encounters: any[]
  /** Raw bundle (for entry fullUrl, e.g. urn:uuid:… matching). */
  bundle?: any | null
  /** Full bundle resources (scanned for top-level encounter reference). */
  bundleResources?: any[]
  onRaw: (r: any) => void
}

function encounterTitle(enc: any): string {
  const types = Array.isArray(enc?.type) ? enc.type : []
  const t0 = types[0]
  const fromType = fhirStringish(t0)
  if (fromType) return fromType
  const cls = enc?.class
  if (cls && typeof cls === 'object') {
    if (typeof cls.display === 'string' && cls.display.trim()) return cls.display.trim()
    if (typeof cls.code === 'string' && cls.code.trim()) return cls.code.trim()
  }
  return 'Encounter'
}

function classLabel(enc: any): string {
  const cls = enc?.class
  if (!cls || typeof cls !== 'object') return '—'
  if (typeof cls.display === 'string' && cls.display.trim()) return cls.display.trim()
  if (typeof cls.code === 'string' && cls.code.trim()) return cls.code.trim()
  return '—'
}

function periodText(enc: any): string {
  const start = enc?.period?.start
  const end = enc?.period?.end
  const s = typeof start === 'string' ? start : ''
  const e = typeof end === 'string' ? end : ''
  if (s && e) return `${s} → ${e}`
  if (s) return s
  if (e) return e
  return '—'
}

function refLabel(ref: any): string {
  if (!ref || typeof ref !== 'object') return '—'
  if (typeof ref.display === 'string' && ref.display.trim()) return ref.display.trim()
  if (typeof ref.reference === 'string' && ref.reference) return ref.reference
  return '—'
}

function participantLine(p: any): string {
  const types = Array.isArray(p?.type) ? p.type : []
  const typeStr = types.map((t: any) => fhirStringish(t)).filter(Boolean).join(', ')
  const ind = refLabel(p?.individual)
  if (typeStr && ind !== '—') return `${typeStr}: ${ind}`
  if (ind !== '—') return ind
  if (typeStr) return typeStr
  return 'Participant'
}

function diagnosisLine(d: any): string {
  const cond = refLabel(d?.condition)
  const use = fhirStringish(d?.use)
  if (cond !== '—' && use) return `${cond} (${use})`
  if (cond !== '—') return cond
  return fhirStringish(d?.condition) || 'Diagnosis'
}

function locationLine(loc: any): string {
  const ref = refLabel(loc?.location)
  const status = typeof loc?.status === 'string' ? loc.status : ''
  if (ref !== '—' && status) return `${ref} · ${status}`
  if (ref !== '—') return ref
  return 'Location'
}

function statusTone(status: string): 'emerald' | 'amber' | 'red' | 'slate' | 'blue' {
  const s = status.toLowerCase()
  if (s.includes('finished') || s.includes('arrived')) return 'emerald'
  if (s.includes('in-progress') || s.includes('triaged')) return 'blue'
  if (s.includes('planned') || s.includes('onleave') || s.includes('unknown')) return 'amber'
  if (s.includes('cancelled') || s.includes('entered-in-error')) return 'red'
  return 'slate'
}

const SLOT = 6

function cmpResolved(a: any, b: any): number {
  const rtA = typeof a?.resourceType === 'string' ? a.resourceType : ''
  const rtB = typeof b?.resourceType === 'string' ? b.resourceType : ''
  const c = rtA.localeCompare(rtB)
  if (c !== 0) return c
  const idA = typeof a?.id === 'string' ? a.id : ''
  const idB = typeof b?.id === 'string' ? b.id : ''
  return idA.localeCompare(idB)
}

const EncounterPanel: FC<Props> = ({ encounters, bundle = null, bundleResources = [], onRaw }) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const sorted = useMemo(() => {
    const list = [...encounters]
    list.sort((a, b) =>
      String(b?.period?.start ?? b?.period?.end ?? '').localeCompare(String(a?.period?.start ?? a?.period?.end ?? ''))
    )
    return list
  }, [encounters])

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function rowKey(enc: any, idx: number): string {
    return typeof enc?.id === 'string' ? enc.id : `idx-${idx}`
  }

  function block(
    key: string,
    items: any[],
    label: string,
    renderLine: (item: any, i: number) => { key: number; text: string }
  ) {
    if (items.length === 0) return null
    const open = expanded.has(key)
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
              onClick={() => toggle(key)}
              className="text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              {open ? 'Show less' : 'Show more'}
            </button>
          ) : null}
        </div>
        <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
          {slice.map((item, i) => {
            const row = renderLine(item, i)
            return (
              <li key={`${key}-${row.key}`}>
                {row.text}
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <ResourceTypeSection
      title="Encounter"
      subtitle="Visits with class, timing, bundle resources whose encounter field points at each visit, plus reasons, participants, and locations."
      count={encounters.length}
    >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-600">No encounters in this bundle.</p>
      ) : (
        <div className="space-y-6">
          {sorted.map((enc, idx) => {
            const id = rowKey(enc, idx)
            const status = typeof enc?.status === 'string' ? enc.status : '—'
            const cls = classLabel(enc)
            const priority = fhirStringish(enc?.priority)
            const reasons = [
              ...(Array.isArray(enc?.reasonCode) ? enc.reasonCode.map((c: any) => fhirStringish(c)) : []),
              ...(Array.isArray(enc?.reasonReference) ? enc.reasonReference.map((r: any) => refLabel(r)) : []),
            ].filter((s) => s && s !== '—')
            const participants = Array.isArray(enc?.participant) ? enc.participant : []
            const diagnoses = Array.isArray(enc?.diagnosis) ? enc.diagnosis : []
            const locations = Array.isArray(enc?.location) ? enc.location : []
            const hosp = enc?.hospitalization && typeof enc.hospitalization === 'object' ? enc.hospitalization : null
            const serviceProvider = refLabel(enc?.serviceProvider)
            const matchTargets = encounterMatchTargets(enc, bundle)
            const canonicalEncounter = encounterCanonicalKey(enc)
            const incoming = findBundleResourcesReferencingEncounter(bundleResources, enc, bundle)
            incoming.sort(cmpResolved)
            const refsExpanded = expanded.has(`${id}-refs`)
            const incomingSlice = incoming.slice(0, refsExpanded ? 80 : SLOT)

            return (
              <div
                key={id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                <div className="px-5 sm:px-8 py-5 border-b border-slate-200 bg-slate-50/60">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-slate-900">{encounterTitle(enc)}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {status !== '—' ? <Badge tone={statusTone(status)}>{status}</Badge> : null}
                        {cls !== '—' ? <Badge>{cls}</Badge> : null}
                        {priority ? <Badge tone="slate">{priority}</Badge> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm shrink-0 self-start"
                      onClick={() => onRaw(enc)}
                    >
                      Raw
                    </button>
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-5 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Period</div>
                      <div className="text-slate-800 mt-1">{periodText(enc)}</div>
                    </div>
                    {serviceProvider !== '—' ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Service provider
                        </div>
                        <div className="text-slate-800 mt-1">{serviceProvider}</div>
                      </div>
                    ) : null}
                  </div>

                  {reasons.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Reason</div>
                      <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                        {reasons.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {block(`${id}-part`, participants, 'Participants', (p, i) => ({
                    key: i,
                    text: participantLine(p),
                  }))}
                  {block(`${id}-dx`, diagnoses, 'Diagnosis', (d, i) => ({
                    key: i,
                    text: diagnosisLine(d),
                  }))}
                  {block(`${id}-loc`, locations, 'Locations', (loc, i) => ({
                    key: i,
                    text: locationLine(loc),
                  }))}

                  {matchTargets.size > 0 ? (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Resources with encounter → this visit ({incoming.length})
                        </div>
                        {incoming.length > SLOT ? (
                          <button
                            type="button"
                            onClick={() => toggle(`${id}-refs`)}
                            className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                          >
                            {refsExpanded ? 'Show less' : 'Show more'}
                          </button>
                        ) : null}
                      </div>
                      <p className="text-xs text-slate-600 mb-3">
                        Bundle resources whose <span className="font-mono">encounter</span> matches this visit via{' '}
                        <span className="font-mono">{'Encounter/<id>'}</span> (or an absolute URL to it), or{' '}
                        <span className="font-mono">urn:uuid:…</span> / bundle <span className="font-mono">fullUrl</span>{' '}
                        for this encounter’s entry
                        {canonicalEncounter ? (
                          <>
                            {' '}
                            (e.g. <span className="font-mono">{canonicalEncounter}</span>
                            ).
                          </>
                        ) : (
                          <>.</>
                        )}
                      </p>
                      {incoming.length > 0 ? (
                        <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-200">
                          {incomingSlice.map((res: any, ri: number) => {
                            const rt = typeof res?.resourceType === 'string' ? res.resourceType : 'Resource'
                            const rid = typeof res?.id === 'string' ? res.id : '—'
                            return (
                              <div
                                key={`${rt}-${rid}-${ri}`}
                                className="px-4 py-3 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-mono text-slate-500">
                                    {rt}/{rid}
                                  </div>
                                  <div className="text-sm font-medium text-slate-900 mt-0.5">
                                    {displayForResource(res)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="min-h-[2.25rem] shrink-0 px-3 py-2 bg-white border border-slate-200 rounded-xl text-[13px] font-medium hover:bg-slate-50 shadow-sm self-start"
                                  onClick={() => onRaw(res)}
                                >
                                  Raw
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-600">
                          No resources in this bundle have <span className="font-mono">encounter</span> set to this
                          encounter.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600">
                      This encounter has no <span className="font-mono">id</span> and no bundle <span className="font-mono">entry.fullUrl</span> for its resource, so <span className="font-mono">encounter</span> references cannot be matched.
                    </p>
                  )}

                  {hosp ? (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Hospitalization
                      </div>
                      {fhirStringish(hosp.admitSource) ||
                      fhirStringish(hosp.dischargeDisposition) ||
                      fhirStringish(hosp.destination) ? (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-800">
                          {fhirStringish(hosp.admitSource) ? (
                            <>
                              <dt className="text-slate-500">Admit source</dt>
                              <dd>{fhirStringish(hosp.admitSource)}</dd>
                            </>
                          ) : null}
                          {fhirStringish(hosp.dischargeDisposition) ? (
                            <>
                              <dt className="text-slate-500">Discharge</dt>
                              <dd>{fhirStringish(hosp.dischargeDisposition)}</dd>
                            </>
                          ) : null}
                          {fhirStringish(hosp.destination) ? (
                            <>
                              <dt className="text-slate-500">Destination</dt>
                              <dd>{fhirStringish(hosp.destination)}</dd>
                            </>
                          ) : null}
                        </dl>
                      ) : (
                        <p className="text-sm text-slate-600">Present — see Raw for details.</p>
                      )}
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

export default EncounterPanel
