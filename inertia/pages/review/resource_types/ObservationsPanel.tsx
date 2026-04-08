import { type FC, useCallback, useEffect, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import { periodText } from '../lib/fhir_resource_helpers'
import { useResourceNav } from '../lib/resource_index_context'
import ResourceTypeSection from './ResourceTypeSection'
import Badge from '../components/Badge'
import Highlight from '../components/Highlight'
import ResourceLink from '../components/ResourceLink'
import TrendModal from '../components/TrendModal'

type Props = {
  observations: any[]
  onRaw: (r: any) => void
}

type BucketKey = 'vital-signs' | 'laboratory' | 'procedure' | 'imaging' | 'social-history' | 'other'
type Tone = 'slate' | 'emerald' | 'amber' | 'red' | 'blue'

/** Codes from http://terminology.hl7.org/CodeSystem/observation-category that get their own section. */
const KNOWN_CATEGORIES = new Set<BucketKey>([
  'vital-signs', 'laboratory', 'procedure', 'imaging', 'social-history',
])

function categoryOf(o: any): BucketKey {
  const cats = Array.isArray(o?.category) ? o.category : []
  for (const c of cats) {
    const codings = Array.isArray(c?.coding) ? c.coding : []
    for (const coding of codings) {
      const code = typeof coding?.code === 'string' ? coding.code : ''
      if (KNOWN_CATEGORIES.has(code as BucketKey)) return code as BucketKey
    }
  }
  return 'other'
}

function asMillis(s: any): number {
  if (typeof s !== 'string') return 0
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : 0
}

function whenText(o: any): string {
  if (typeof o?.effectiveDateTime === 'string' && o.effectiveDateTime) return o.effectiveDateTime
  if (o?.effectivePeriod) return periodText(o.effectivePeriod)
  if (typeof o?.effectiveInstant === 'string' && o.effectiveInstant) return o.effectiveInstant
  if (typeof o?.issued === 'string' && o.issued) return o.issued
  return '—'
}

function codeLabel(o: any): string {
  return fhirStringish(o?.code) || '—'
}

// --- value[x] -----------------------------------------------------------

function quantityText(q: any): string {
  if (!q) return ''
  const v = q.value
  const u = q.unit || q.code || ''
  if (typeof v === 'number' || typeof v === 'string') return `${v}${u ? ` ${u}` : ''}`
  return ''
}

function rangeText(r: any): string {
  if (!r) return ''
  const lo = quantityText(r.low)
  const hi = quantityText(r.high)
  if (lo && hi) return `${lo} – ${hi}`
  if (lo) return `≥ ${lo}`
  if (hi) return `≤ ${hi}`
  return ''
}

function ratioText(r: any): string {
  if (!r) return ''
  const n = quantityText(r.numerator)
  const d = quantityText(r.denominator)
  if (n && d) return `${n} / ${d}`
  return n || d || ''
}

function valueText(o: any): string {
  if (o?.valueQuantity) {
    const t = quantityText(o.valueQuantity)
    if (t) return t
  }
  if (typeof o?.valueString === 'string') return o.valueString
  if (o?.valueCodeableConcept) {
    const t = fhirStringish(o.valueCodeableConcept)
    if (t) return t
  }
  if (typeof o?.valueBoolean === 'boolean') return o.valueBoolean ? 'True' : 'False'
  if (typeof o?.valueInteger === 'number') return String(o.valueInteger)
  if (o?.valueRange) {
    const t = rangeText(o.valueRange)
    if (t) return t
  }
  if (o?.valueRatio) {
    const t = ratioText(o.valueRatio)
    if (t) return t
  }
  if (typeof o?.valueDateTime === 'string') return o.valueDateTime
  if (typeof o?.valueTime === 'string') return o.valueTime
  if (o?.valuePeriod) return periodText(o.valuePeriod)
  if (o?.valueSampledData) return '(sampled data)'

  if (o?.dataAbsentReason) {
    const dar = fhirStringish(o.dataAbsentReason)
    return dar ? `No value: ${dar}` : '—'
  }
  return '—'
}

// --- interpretation ------------------------------------------------------

const INTERP_TONES: Record<string, Tone> = {
  H: 'red', HH: 'red', HU: 'red',
  L: 'blue', LL: 'blue', LU: 'blue',
  A: 'amber', AA: 'amber',
  N: 'emerald',
  I: 'slate', IE: 'slate', IND: 'slate',
  S: 'emerald', R: 'red', MS: 'amber', VS: 'red',
}

const INTERP_LABELS: Record<string, string> = {
  H: 'High', HH: 'Critical high', HU: 'Sig. high',
  L: 'Low', LL: 'Critical low', LU: 'Sig. low',
  A: 'Abnormal', AA: 'Critical abnormal',
  N: 'Normal',
  I: 'Intermediate', IE: 'Insufficient', IND: 'Indeterminate',
  S: 'Susceptible', R: 'Resistant', MS: 'Mod. susceptible', VS: 'Very susceptible',
}

function interpretationBadges(o: any): { code: string; label: string; tone: Tone }[] {
  const interps = Array.isArray(o?.interpretation) ? o.interpretation : []
  const badges: { code: string; label: string; tone: Tone }[] = []
  for (const interp of interps) {
    const codings = Array.isArray(interp?.coding) ? interp.coding : []
    for (const coding of codings) {
      const code = typeof coding?.code === 'string' ? coding.code : ''
      const display = typeof coding?.display === 'string' ? coding.display : ''
      if (code || display) {
        badges.push({
          code,
          label: INTERP_LABELS[code] || display || code,
          tone: INTERP_TONES[code] || 'slate',
        })
      }
    }
    if (codings.length === 0) {
      const t = fhirStringish(interp)
      if (t) badges.push({ code: t, label: t, tone: 'slate' })
    }
  }
  return badges
}

// --- reference range -----------------------------------------------------

function referenceRangeDisplay(o: any): string[] {
  const ranges = Array.isArray(o?.referenceRange) ? o.referenceRange : []
  return ranges
    .map((rr: any) => {
      const lo = quantityText(rr?.low)
      const hi = quantityText(rr?.high)
      const txt = typeof rr?.text === 'string' ? rr.text.trim() : ''
      if (txt) return txt
      if (lo && hi) return `${lo} – ${hi}`
      if (lo) return `≥ ${lo}`
      if (hi) return `≤ ${hi}`
      return ''
    })
    .filter((s: string) => s)
}

// --- reference list helpers ----------------------------------------------

function refArray(o: any, field: string): any[] {
  const v = o?.[field]
  if (!v) return []
  return Array.isArray(v) ? v : [v]
}

function hasRef(ref: any): boolean {
  return !!(ref?.reference || ref?.display)
}

// --- code grouping for trends --------------------------------------------

/** Stable key for grouping observations by the same test/measurement. */
function codeKey(o: any): string {
  const codings = Array.isArray(o?.code?.coding) ? o.code.coding : []
  for (const c of codings) {
    if (typeof c?.system === 'string' && typeof c?.code === 'string') {
      return `${c.system}|${c.code}`
    }
  }
  const text = fhirStringish(o?.code)
  return text || 'unknown'
}

const TRENDABLE: Set<BucketKey> = new Set(['vital-signs', 'laboratory'])

// --- sections ------------------------------------------------------------

const SECTIONS: { key: BucketKey; title: string; subtitle: string; anchor: string }[] = [
  { key: 'vital-signs', title: 'Vital Signs', subtitle: 'Observations categorized as vital-signs.', anchor: 'observations-vital-signs' },
  { key: 'laboratory', title: 'Laboratory', subtitle: 'Observations categorized as laboratory.', anchor: 'observations-laboratory' },
  { key: 'procedure', title: 'Procedure', subtitle: 'Observations categorized as procedure.', anchor: 'observations-procedure' },
  { key: 'imaging', title: 'Imaging', subtitle: 'Observations categorized as imaging.', anchor: 'observations-imaging' },
  { key: 'social-history', title: 'Social History', subtitle: 'Observations categorized as social-history.', anchor: 'observations-social-history' },
  { key: 'other', title: 'Other', subtitle: 'Observations without a recognized category or with categories like survey, exam, therapy, or activity.', anchor: 'observations-other' },
]

// --- component row -------------------------------------------------------

function ComponentRow({ comp }: { comp: any }) {
  const code = fhirStringish(comp?.code) || '—'
  const val = valueText(comp)
  const interps = interpretationBadges(comp)
  const refs = referenceRangeDisplay(comp)
  return (
    <div className="flex items-baseline gap-3 text-sm">
      <span className="text-slate-600 min-w-[8rem] shrink-0 truncate">{code}</span>
      <span className="font-semibold text-slate-900 tabular-nums">{val}</span>
      {interps.map((b, i) => (
        <Badge key={i} tone={b.tone}>{b.label}</Badge>
      ))}
      {refs.length > 0 && (
        <span className="text-xs text-slate-500">ref: {refs.join('; ')}</span>
      )}
    </div>
  )
}

// --- reference row helper ------------------------------------------------

function RefRow({ label, refs }: { label: string; refs: any[] }) {
  if (refs.length === 0) return null
  return (
    <>
      {refs.map((ref, i) => (
        <span key={`${label}-${i}`} className="text-slate-500">
          {label}: <ResourceLink reference={ref} />
        </span>
      ))}
    </>
  )
}

// --- single observation card ---------------------------------------------

function ObservationCard({ o, onRaw, onTrend }: { o: any; onRaw: (r: any) => void; onTrend?: (o: any) => void }) {
  const val = valueText(o)
  const interps = interpretationBadges(o)
  const refs = referenceRangeDisplay(o)
  const components = Array.isArray(o?.component) ? o.component : []
  const notes = Array.isArray(o?.note) ? o.note : []
  const method = o?.method ? fhirStringish(o.method) : ''
  const bodySite = o?.bodySite ? fhirStringish(o.bodySite) : ''

  const encounter = o?.encounter
  const performers = refArray(o, 'performer').filter(hasRef)
  const specimens = refArray(o, 'specimen').filter(hasRef)
  const devices = refArray(o, 'device').filter(hasRef)
  const basedOn = refArray(o, 'basedOn').filter(hasRef)
  const partOf = refArray(o, 'partOf').filter(hasRef)
  const focus = refArray(o, 'focus').filter(hasRef)
  const derivedFrom = refArray(o, 'derivedFrom').filter(hasRef)
  const hasMembers = refArray(o, 'hasMember').filter(hasRef)

  const hasDetails =
    components.length > 0 ||
    notes.length > 0 ||
    method ||
    bodySite ||
    hasRef(encounter) ||
    performers.length > 0 ||
    specimens.length > 0 ||
    devices.length > 0 ||
    basedOn.length > 0 ||
    partOf.length > 0 ||
    focus.length > 0 ||
    derivedFrom.length > 0 ||
    hasMembers.length > 0

  return (
    <div
      id={o?.id ? `resource-Observation-${o.id}` : undefined}
      className="px-5 sm:px-8 py-4 transition-all duration-300"
    >
      {/* Primary row */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-sm font-semibold text-slate-900">
              <Highlight text={codeLabel(o)} />
            </span>
            {typeof o?.status === 'string' && (
              <Badge tone={o.status === 'final' ? 'emerald' : o.status === 'cancelled' || o.status === 'entered-in-error' ? 'red' : 'slate'}>
                {o.status}
              </Badge>
            )}
            {interps.map((b, i) => (
              <Badge key={i} tone={b.tone}>{b.label}</Badge>
            ))}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{whenText(o)}</div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-900 tabular-nums max-w-[14rem] truncate">
              {val}
            </div>
            {refs.length > 0 && (
              <div className="text-xs text-slate-500 mt-0.5">
                ref: {refs.join('; ')}
              </div>
            )}
          </div>
          {onTrend && (
            <button
              type="button"
              className="min-h-[2.75rem] px-4 py-2.5 bg-blue-50 border border-blue-200/90 rounded-xl text-[14px] font-medium text-blue-700 hover:bg-blue-100 shadow-sm"
              onClick={() => onTrend(o)}
            >
              Trend
            </button>
          )}
          <button
            type="button"
            className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
            onClick={() => onRaw(o)}
          >
            Raw
          </button>
        </div>
      </div>

      {/* Detail rows */}
      {hasDetails && (
        <div className="mt-3 space-y-2 pl-1 border-l-2 border-slate-100 ml-1">
          {components.length > 0 && (
            <div className="pl-3 space-y-1">
              {components.map((comp: any, i: number) => (
                <ComponentRow key={i} comp={comp} />
              ))}
            </div>
          )}

          {notes.map((n: any, i: number) => {
            const txt = typeof n?.text === 'string' ? n.text.trim() : ''
            return txt ? (
              <div key={i} className="pl-3 text-sm text-slate-700 italic">
                <Highlight text={txt} />
              </div>
            ) : null
          })}

          <div className="pl-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {hasRef(encounter) && (
              <span className="text-slate-500">
                Encounter: <ResourceLink reference={encounter} />
              </span>
            )}
            <RefRow label="Performer" refs={performers} />
            <RefRow label="Specimen" refs={specimens} />
            <RefRow label="Device" refs={devices} />
            <RefRow label="Based on" refs={basedOn} />
            <RefRow label="Part of" refs={partOf} />
            <RefRow label="Focus" refs={focus} />
            <RefRow label="Derived from" refs={derivedFrom} />
            <RefRow label="Member" refs={hasMembers} />
          </div>

          {(method || bodySite) && (
            <div className="pl-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
              {method && <span>Method: {method}</span>}
              {bodySite && <span>Body site: {bodySite}</span>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// --- main panel ----------------------------------------------------------

const ObservationsPanel: FC<Props> = ({ observations, onRaw }) => {
  const [expanded, setExpanded] = useState<Record<BucketKey, boolean>>({
    'vital-signs': false,
    'laboratory': false,
    'procedure': false,
    'imaging': false,
    'social-history': false,
    'other': false,
  })

  const [trendObs, setTrendObs] = useState<any[] | null>(null)
  const [trendTitle, setTrendTitle] = useState('')

  const buckets = useMemo(() => {
    const out: Record<BucketKey, any[]> = {
      'vital-signs': [], 'laboratory': [], 'procedure': [],
      'imaging': [], 'social-history': [], 'other': [],
    }
    for (const o of observations ?? []) out[categoryOf(o)].push(o)
    for (const k of Object.keys(out) as BucketKey[]) {
      out[k].sort((a, b) => asMillis(b?.effectiveDateTime || b?.issued) - asMillis(a?.effectiveDateTime || a?.issued))
    }
    return out
  }, [observations])

  const codeIndex = useMemo(() => {
    const idx = new Map<string, any[]>()
    for (const o of observations ?? []) {
      const cat = categoryOf(o)
      if (!TRENDABLE.has(cat)) continue
      const key = codeKey(o)
      let arr = idx.get(key)
      if (!arr) { arr = []; idx.set(key, arr) }
      arr.push(o)
    }
    return idx
  }, [observations])

  const openTrend = useCallback((o: any) => {
    const key = codeKey(o)
    const group = codeIndex.get(key) ?? [o]
    setTrendTitle(codeLabel(o))
    setTrendObs(group)
  }, [codeIndex])

  const { highlightedId } = useResourceNav()

  useEffect(() => {
    if (!highlightedId) return
    for (const s of SECTIONS) {
      const list = buckets[s.key]
      const idx = list.findIndex((o) => typeof o?.id === 'string' && o.id === highlightedId)
      if (idx >= 10 && !expanded[s.key]) {
        setExpanded((prev) => ({ ...prev, [s.key]: true }))
        break
      }
    }
  }, [highlightedId, buckets, expanded])

  const total = observations?.length ?? 0

  function scrollToAnchor(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 sm:px-10 py-6 border-b border-slate-200 bg-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h2 className="text-lg font-bold text-slate-900">Observations</h2>
                <span className="text-sm text-slate-500 tabular-nums">{total} total</span>
              </div>
              <p className="text-sm text-slate-600 mt-1.5">
                Split by FHIR observation category. Jump to a section below.
              </p>
            </div>
            <nav className="flex flex-wrap gap-2 shrink-0" aria-label="Observation sections">
              {SECTIONS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => scrollToAnchor(s.anchor)}
                  className="min-h-[2.5rem] px-3 py-2 rounded-xl text-[13px] font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200/80 transition-colors"
                >
                  {s.title}
                  <span className="ml-1.5 text-slate-500 tabular-nums font-medium">({buckets[s.key].length})</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {SECTIONS.map((s) => {
        const list = buckets[s.key]
        const isOpen = expanded[s.key]
        const isTrendable = TRENDABLE.has(s.key)
        return (
          <div key={s.key} id={s.anchor} className="scroll-mt-6">
            <ResourceTypeSection
              title={s.title}
              subtitle={s.subtitle}
              count={list.length}
              right={
                list.length > 10 ? (
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
                    className="min-h-[3rem] px-5 py-3 bg-white border border-slate-200/90 rounded-xl text-[15px] font-medium hover:bg-slate-50 transition-colors duration-200 inline-flex items-center gap-2.5 shadow-sm"
                  >
                    {isOpen ? 'Show less' : 'Show more'}
                  </button>
                ) : null
              }
            >
              {list.length === 0 ? (
                <p className="text-sm text-slate-600">No observations in this section for this bundle.</p>
              ) : (
                <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden bg-white">
                  {list.slice(0, isOpen ? 40 : 10).map((o, idx) => (
                    <ObservationCard
                      key={o?.id ?? `${s.key}-${idx}`}
                      o={o}
                      onRaw={onRaw}
                      onTrend={isTrendable ? openTrend : undefined}
                    />
                  ))}
                </div>
              )}
            </ResourceTypeSection>
          </div>
        )
      })}

      {trendObs && (
        <TrendModal
          title={trendTitle}
          observations={trendObs}
          onClose={() => setTrendObs(null)}
        />
      )}
    </div>
  )
}

export default ObservationsPanel
