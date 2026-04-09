import { type FC, useCallback, useEffect, useMemo, useState } from 'react'
import type { Extension } from '@codemirror/state'
import { useResourceNav } from '../lib/resource_index_context'

type Props = {
  bundle: any
}

const PRESETS: { label: string; expression: string }[] = [
  { label: 'All resource types', expression: "Bundle.entry.resource.resourceType.distinct()" },
  { label: 'Patient demographics', expression: "Bundle.entry.resource.where(resourceType='Patient')" },
  { label: 'Active conditions', expression: "Bundle.entry.resource.where(resourceType='Condition' and clinicalStatus.coding.code='active')" },
  { label: 'Observations with high interpretation', expression: "Bundle.entry.resource.where(resourceType='Observation' and interpretation.coding.code='H')" },
  { label: 'Medications', expression: "Bundle.entry.resource.where(resourceType='MedicationRequest').medicationCodeableConcept.text" },
  { label: 'Encounters by date', expression: "Bundle.entry.resource.where(resourceType='Encounter').period.start" },
  { label: 'Lab values > 100', expression: "Bundle.entry.resource.where(resourceType='Observation' and valueQuantity.value > 100)" },
  { label: 'All references', expression: "Bundle.entry.resource.descendants().where($this is Reference).reference.distinct()" },
]

const FhirPathConsole: FC<Props> = ({ bundle }) => {
  const [expression, setExpression] = useState("Bundle.entry.resource.resourceType.distinct()")
  const [results, setResults] = useState<any[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)

  const [Cm, setCm] = useState<(typeof import('@uiw/react-codemirror'))['default'] | null>(null)
  const [extensions, setExtensions] = useState<Extension[]>([])
  const [cmLoaded, setCmLoaded] = useState(false)

  const [fhirpathMod, setFhirpathMod] = useState<any>(null)
  const [fhirR4, setFhirR4] = useState<any>(null)

  const { navigateTo, index } = useResourceNav()

  useEffect(() => {
    let cancelled = false
    void Promise.all([
      import('@uiw/react-codemirror'),
      import('@codemirror/view'),
    ]).then(([cm, vw]) => {
      if (cancelled) return
      setCm(() => cm.default)
      setExtensions([vw.EditorView.lineWrapping])
      setCmLoaded(true)
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      import('fhirpath'),
      import('fhirpath/fhir-context/r4/index.js'),
    ]).then(([fp, r4]) => {
      if (cancelled) return
      setFhirpathMod(fp)
      setFhirR4(r4.default ?? r4)
    })
    return () => { cancelled = true }
  }, [])

  const runQuery = useCallback(() => {
    if (!fhirpathMod || !bundle) return
    setRunning(true)
    setError(null)
    setResults(null)

    const start = performance.now()
    try {
      const evaluate = fhirpathMod.default?.evaluate ?? fhirpathMod.evaluate
      const result = evaluate(bundle, expression, undefined, fhirR4)
      const elapsed = performance.now() - start
      setResults(Array.isArray(result) ? result : [result])
      setElapsedMs(Math.round(elapsed))
    } catch (e: any) {
      setError(e?.message ?? String(e))
      setElapsedMs(Math.round(performance.now() - start))
    } finally {
      setRunning(false)
    }
  }, [fhirpathMod, fhirR4, bundle, expression])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        runQuery()
      }
    },
    [runQuery]
  )

  const navigableResults = useMemo(() => {
    if (!results) return []
    return results.map((r, i) => {
      const isResource = r && typeof r === 'object' && typeof r.resourceType === 'string'
      return { value: r, index: i, isResource }
    })
  }, [results])

  return (
    <div className="space-y-4" onKeyDown={handleKeyDown}>
      <div className="flex items-center gap-3 flex-wrap">
        <label className="text-sm font-medium text-slate-700">Presets:</label>
        <div className="flex gap-2 flex-wrap">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setExpression(p.expression)}
              className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 border border-slate-200/80 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden">
        {cmLoaded && Cm ? (
          <Cm
            value={expression}
            onChange={setExpression}
            extensions={extensions}
            height="100px"
            basicSetup={{ lineNumbers: false, foldGutter: false }}
          />
        ) : (
          <textarea
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            className="w-full h-24 px-4 py-3 text-sm font-mono border-0 focus:outline-none resize-none"
            placeholder="Enter FHIRPath expression..."
          />
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={runQuery}
          disabled={running || !fhirpathMod}
          className="min-h-[2.75rem] px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
        >
          {running ? 'Running...' : !fhirpathMod ? 'Loading FHIRPath...' : 'Run (⌘+Enter)'}
        </button>
        {elapsedMs !== null && (
          <span className="text-xs text-slate-500">{elapsedMs}ms</span>
        )}
        {results !== null && (
          <span className="text-xs text-slate-500 tabular-nums">{results.length} result{results.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800 font-mono whitespace-pre-wrap">
          {error}
        </div>
      )}

      {results !== null && !error && (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
          <div className="max-h-[28rem] overflow-auto">
            {navigableResults.length === 0 ? (
              <div className="px-5 py-4 text-sm text-slate-500">No results.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {navigableResults.map((r) => (
                  <div key={r.index} className="px-5 py-3 flex items-start gap-3">
                    <span className="text-xs text-slate-400 tabular-nums shrink-0 pt-0.5 w-6 text-right">{r.index}</span>
                    <div className="min-w-0 flex-1">
                      {r.isResource ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigateTo(r.value)}
                            className="text-sm text-blue-700 hover:text-blue-900 hover:underline font-medium text-left"
                          >
                            {r.value.resourceType}/{r.value.id ?? '?'}
                          </button>
                          <span className="text-xs text-slate-500">
                            {typeof r.value.status === 'string' ? r.value.status : ''}
                          </span>
                        </div>
                      ) : typeof r.value === 'string' || typeof r.value === 'number' || typeof r.value === 'boolean' ? (
                        <span className="text-sm font-mono text-slate-800">{String(r.value)}</span>
                      ) : (
                        <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap break-words max-h-32 overflow-auto">
                          {JSON.stringify(r.value, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default FhirPathConsole
