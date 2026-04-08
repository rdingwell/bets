import { type FC, useMemo } from 'react'
import { fhirStringish } from '../lib/fhir_display'

type DataPoint = {
  date: Date
  value: number
  label: string
  unit: string
}

type Props = {
  title: string
  observations: any[]
  onClose: () => void
}

function extractNumericValue(o: any): { value: number; unit: string } | null {
  const vq = o?.valueQuantity
  if (vq && typeof vq.value === 'number') {
    return { value: vq.value, unit: vq.unit || vq.code || '' }
  }
  if (typeof o?.valueInteger === 'number') {
    return { value: o.valueInteger, unit: '' }
  }
  return null
}

function extractDate(o: any): Date | null {
  const raw =
    o?.effectiveDateTime ||
    o?.effectivePeriod?.start ||
    o?.effectiveInstant ||
    o?.issued
  if (typeof raw !== 'string') return null
  const d = new Date(raw)
  return Number.isFinite(d.getTime()) ? d : null
}

function formatDateShort(d: Date): string {
  const mo = d.toLocaleDateString('en-US', { month: 'short' })
  const day = d.getDate()
  const yr = d.getFullYear()
  return `${mo} ${day}, ${yr}`
}

const CHART_W = 640
const CHART_H = 280
const PAD = { top: 20, right: 24, bottom: 40, left: 56 }

const TrendModal: FC<Props> = ({ title, observations, onClose }) => {
  const points = useMemo<DataPoint[]>(() => {
    const pts: DataPoint[] = []
    for (const o of observations) {
      const d = extractDate(o)
      const v = extractNumericValue(o)
      if (!d || !v) continue
      pts.push({
        date: d,
        value: v.value,
        label: formatDateShort(d),
        unit: v.unit,
      })
    }
    pts.sort((a, b) => a.date.getTime() - b.date.getTime())
    return pts
  }, [observations])

  const unit = points[0]?.unit ?? ''

  const interpretation = useMemo(() => {
    const map: Map<number, string[]> = new Map()
    for (let i = 0; i < observations.length; i++) {
      const o = observations[i]
      const d = extractDate(o)
      const v = extractNumericValue(o)
      if (!d || !v) continue
      const interps = Array.isArray(o?.interpretation) ? o.interpretation : []
      const labels: string[] = []
      for (const interp of interps) {
        const t = fhirStringish(interp)
        if (t) labels.push(t)
      }
      if (labels.length > 0) map.set(d.getTime(), labels)
    }
    return map
  }, [observations])

  const refRanges = useMemo(() => {
    for (const o of observations) {
      const ranges = Array.isArray(o?.referenceRange) ? o.referenceRange : []
      for (const rr of ranges) {
        const lo = typeof rr?.low?.value === 'number' ? rr.low.value : null
        const hi = typeof rr?.high?.value === 'number' ? rr.high.value : null
        if (lo !== null || hi !== null) return { lo, hi }
      }
    }
    return null
  }, [observations])

  if (points.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
        <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
            <div className="text-sm font-semibold text-slate-900">{title}</div>
            <button type="button" className="min-h-[2.25rem] px-3 py-2 bg-white border border-slate-200 rounded-xl text-[13px] font-medium hover:bg-slate-50 shadow-sm" onClick={onClose}>Close</button>
          </div>
          <div className="p-8 text-center text-sm text-slate-500">
            No numeric data points with dates available for this observation.
          </div>
        </div>
      </div>
    )
  }

  const values = points.map((p) => p.value)
  let minVal = Math.min(...values)
  let maxVal = Math.max(...values)

  if (refRanges) {
    if (refRanges.lo !== null) minVal = Math.min(minVal, refRanges.lo)
    if (refRanges.hi !== null) maxVal = Math.max(maxVal, refRanges.hi)
  }

  const valPad = (maxVal - minVal) * 0.1 || 1
  minVal -= valPad
  maxVal += valPad

  const minTime = points[0].date.getTime()
  const maxTime = points[points.length - 1].date.getTime()
  const timePad = (maxTime - minTime) * 0.05 || 86400000
  const tMin = minTime - timePad
  const tMax = maxTime + timePad

  const plotW = CHART_W - PAD.left - PAD.right
  const plotH = CHART_H - PAD.top - PAD.bottom

  function x(t: number): number {
    return PAD.left + ((t - tMin) / (tMax - tMin)) * plotW
  }
  function y(v: number): number {
    return PAD.top + plotH - ((v - minVal) / (maxVal - minVal)) * plotH
  }

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.date.getTime()).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')

  // Y-axis ticks
  const yTickCount = 5
  const yTicks: number[] = []
  for (let i = 0; i <= yTickCount; i++) {
    yTicks.push(minVal + ((maxVal - minVal) * i) / yTickCount)
  }

  // X-axis ticks (up to 6 evenly spaced dates)
  const xTickCount = Math.min(points.length, 6)
  const xTicks: { t: number; label: string }[] = []
  for (let i = 0; i < xTickCount; i++) {
    const idx = Math.round((i / (xTickCount - 1 || 1)) * (points.length - 1))
    const pt = points[idx]
    xTicks.push({ t: pt.date.getTime(), label: pt.label })
  }

  const interpColor = (t: number): string => {
    const labels = interpretation.get(t)
    if (!labels) return '#334155'
    const joined = labels.join(' ').toLowerCase()
    if (/critical|hh|ll/i.test(joined)) return '#dc2626'
    if (/high|h\b/i.test(joined)) return '#ea580c'
    if (/low|l\b/i.test(joined)) return '#2563eb'
    if (/abnormal|a\b/i.test(joined)) return '#d97706'
    if (/normal|n\b/i.test(joined)) return '#16a34a'
    return '#334155'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <div className="text-sm font-semibold text-slate-900">{title}</div>
            <div className="text-xs text-slate-500 mt-0.5">
              {points.length} data point{points.length !== 1 ? 's' : ''}
              {unit ? ` · ${unit}` : ''}
            </div>
          </div>
          <button type="button" className="min-h-[2.25rem] px-3 py-2 bg-white border border-slate-200 rounded-xl text-[13px] font-medium hover:bg-slate-50 shadow-sm" onClick={onClose}>Close</button>
        </div>
        <div className="p-5 overflow-x-auto">
          <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="w-full h-auto" aria-label={`Trend chart for ${title}`}>
            {/* grid lines */}
            {yTicks.map((v, i) => (
              <g key={`y-${i}`}>
                <line x1={PAD.left} y1={y(v)} x2={CHART_W - PAD.right} y2={y(v)} stroke="#e2e8f0" strokeWidth={1} />
                <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="text-[11px] fill-slate-400">
                  {Number.isInteger(v) ? v : v.toFixed(1)}
                </text>
              </g>
            ))}

            {/* reference range band */}
            {refRanges && (
              <rect
                x={PAD.left}
                y={y(refRanges.hi ?? maxVal)}
                width={plotW}
                height={y(refRanges.lo ?? minVal) - y(refRanges.hi ?? maxVal)}
                fill="#dcfce7"
                opacity={0.5}
              />
            )}

            {/* x-axis ticks */}
            {xTicks.map((tick, i) => (
              <text key={`x-${i}`} x={x(tick.t)} y={CHART_H - 8} textAnchor="middle" className="text-[10px] fill-slate-400">
                {tick.label}
              </text>
            ))}

            {/* line */}
            <path d={pathD} fill="none" stroke="#3b82f6" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

            {/* dots */}
            {points.map((p, i) => {
              const cx = x(p.date.getTime())
              const cy = y(p.value)
              const color = interpColor(p.date.getTime())
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={4} fill={color} stroke="white" strokeWidth={2} />
                  <title>{`${p.label}: ${p.value}${p.unit ? ` ${p.unit}` : ''}`}</title>
                </g>
              )
            })}
          </svg>

          {/* legend */}
          {refRanges && (
            <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded bg-green-100 border border-green-300" />
                Reference range
                {refRanges.lo !== null && refRanges.hi !== null
                  ? `: ${refRanges.lo} – ${refRanges.hi}`
                  : refRanges.lo !== null
                    ? `: ≥ ${refRanges.lo}`
                    : `: ≤ ${refRanges.hi}`}
              </span>
            </div>
          )}

          {/* data table */}
          <div className="mt-4 max-h-48 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200">
                  <th className="py-1.5 pr-4 font-medium">Date</th>
                  <th className="py-1.5 pr-4 font-medium text-right">Value</th>
                  <th className="py-1.5 font-medium">Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {points.map((p, i) => {
                  const labels = interpretation.get(p.date.getTime())
                  return (
                    <tr key={i}>
                      <td className="py-1.5 pr-4 text-slate-700">{p.label}</td>
                      <td className="py-1.5 pr-4 text-right font-semibold tabular-nums text-slate-900">
                        {p.value}{p.unit ? ` ${p.unit}` : ''}
                      </td>
                      <td className="py-1.5 text-slate-500">{labels?.join(', ') ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrendModal
