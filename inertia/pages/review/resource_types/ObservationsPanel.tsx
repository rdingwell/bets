import { type FC, useMemo, useState } from 'react'
import { fhirStringish } from '../lib/fhir_display'
import ResourceTypeSection from './ResourceTypeSection'

type Props = {
  observations: any[]
  onRaw: (r: any) => void
}

type BucketKey = 'vitals' | 'labs' | 'imaging' | 'other'

/** LOINC codes commonly used for vital signs (when Observation.category is missing). */
const VITAL_LOINC_CODES = new Set([
  '85354-9',
  '8480-6',
  '8462-4',
  '8867-4',
  '8310-5',
  '8302-2',
  '29463-7',
  '39156-5',
  '59576-9',
  '8289-1',
  '9843-4',
  '2708-6',
  '59408-5',
  '9279-1',
  '72514-3',
])

function firstCodings(o: any): { system?: string; code?: string }[] {
  const code = o?.code
  if (!code || typeof code !== 'object') return []
  const codings = Array.isArray(code.coding) ? code.coding : []
  return codings.map((c: any) => ({
    system: typeof c?.system === 'string' ? c.system : undefined,
    code: typeof c?.code === 'string' ? c.code : undefined,
  }))
}

function categoryOf(o: any): BucketKey {
  const cats = Array.isArray(o?.category) ? o.category : []
  for (const c of cats) {
    const codings = Array.isArray(c?.coding) ? c.coding : []
    for (const coding of codings) {
      const code = typeof coding?.code === 'string' ? coding.code : ''
      if (code === 'vital-signs') return 'vitals'
      if (code === 'laboratory') return 'labs'
      if (code === 'imaging') return 'imaging'
    }
  }

  // Fallback when category is absent: infer from observation code (LOINC, etc.)
  const codings = firstCodings(o)
  for (const { system, code } of codings) {
    const sys = (system ?? '').toLowerCase()
    if (sys.includes('loinc') && code && VITAL_LOINC_CODES.has(code)) return 'vitals'
    if (sys.includes('loinc') && code) return 'labs'
  }

  const label = (fhirStringish(o?.code) + ' ' + JSON.stringify(o?.code ?? '')).toLowerCase()
  if (/\b(ct|mri|xr|x-ray|ultrasound|echo|mammogram|imaging|radiology)\b/.test(label)) {
    return 'imaging'
  }

  return 'other'
}

function asMillis(s: any): number {
  if (typeof s !== 'string') return 0
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : 0
}

function whenText(o: any): string {
  const v = o?.effectiveDateTime || o?.issued
  return typeof v === 'string' && v ? v : '—'
}

function codeLabel(o: any): string {
  return fhirStringish(o?.code) || '—'
}

function valueText(o: any): string {
  if (o?.valueQuantity) {
    const v = o.valueQuantity.value
    const u = o.valueQuantity.unit || o.valueQuantity.code || ''
    if (typeof v === 'number' || typeof v === 'string') return `${v}${u ? ` ${u}` : ''}`
  }
  if (typeof o?.valueString === 'string') return o.valueString
  if (o?.valueCodeableConcept) return fhirStringish(o.valueCodeableConcept) || '—'
  return '—'
}

const SECTIONS: { key: BucketKey; title: string; subtitle: string; anchor: string }[] = [
  {
    key: 'vitals',
    title: 'Vital signs',
    subtitle: 'Category vital-signs, or common LOINC vital codes when category is missing.',
    anchor: 'observations-vitals',
  },
  {
    key: 'labs',
    title: 'Laboratory',
    subtitle: 'Category laboratory, or other LOINC observations not classified as vitals.',
    anchor: 'observations-labs',
  },
  {
    key: 'imaging',
    title: 'Imaging',
    subtitle: 'Category imaging, or observations whose code suggests imaging.',
    anchor: 'observations-imaging',
  },
  {
    key: 'other',
    title: 'Other observations',
    subtitle: 'Observations that did not match vitals, labs, or imaging.',
    anchor: 'observations-other',
  },
]

const ObservationsPanel: FC<Props> = ({ observations, onRaw }) => {
  const [expanded, setExpanded] = useState<Record<BucketKey, boolean>>({
    vitals: false,
    labs: false,
    imaging: false,
    other: false,
  })

  const buckets = useMemo(() => {
    const out: Record<BucketKey, any[]> = { vitals: [], labs: [], imaging: [], other: [] }
    for (const o of observations ?? []) out[categoryOf(o)].push(o)
    for (const k of Object.keys(out) as BucketKey[]) {
      out[k].sort((a, b) => asMillis(b?.effectiveDateTime || b?.issued) - asMillis(a?.effectiveDateTime || a?.issued))
    }
    return out
  }, [observations])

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
                Split into vitals, laboratory, imaging, and other. Jump to a section below.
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
        return (
          <div key={s.key} id={s.anchor} className="scroll-mt-6">
            <ResourceTypeSection
              title={s.title}
              subtitle={s.subtitle}
              count={list.length}
              right={
                list.length > 0 ? (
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
                    <div key={o?.id ?? `${s.key}-${idx}`} className="px-5 sm:px-8 py-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">{codeLabel(o)}</div>
                        <div className="text-sm text-slate-600 mt-1">{whenText(o)}</div>
                        {typeof o?.status === 'string' ? (
                          <div className="text-xs text-slate-500 mt-1">Status: {o.status}</div>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-sm font-semibold text-slate-900 tabular-nums text-right max-w-[12rem] truncate">
                          {valueText(o)}
                        </div>
                        <button
                          type="button"
                          className="min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-[14px] font-medium hover:bg-slate-50 shadow-sm"
                          onClick={() => onRaw(o)}
                        >
                          Raw
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ResourceTypeSection>
          </div>
        )
      })}
    </div>
  )
}

export default ObservationsPanel
