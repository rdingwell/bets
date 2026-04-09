import { type FC, useCallback, useEffect, useState } from 'react'
import type { Extension } from '@codemirror/state'

function getXsrfToken(): string {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

type Props = {
  bundle: any
}

type ResultEntry = {
  name: string
  value: any
}

const SAMPLE_CQL = `library ReviewAnalysis version '1.0'

using FHIR version '4.0.1'

context Patient

define "All Conditions":
  [Condition]

define "Active Conditions":
  [Condition] C
    where C.clinicalStatus.coding.code contains 'active'

define "All Observations":
  [Observation]

define "Abnormal Labs":
  [Observation] O
    where O.interpretation.coding.code contains 'H'
      or O.interpretation.coding.code contains 'L'
      or O.interpretation.coding.code contains 'A'

define "Encounter Count":
  Count([Encounter])
`

const CqlConsole: FC<Props> = ({ bundle }) => {
  const [cqlText, setCqlText] = useState(SAMPLE_CQL)
  const [results, setResults] = useState<ResultEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)

  const [Cm, setCm] = useState<(typeof import('@uiw/react-codemirror'))['default'] | null>(null)
  const [extensions, setExtensions] = useState<Extension[]>([])
  const [cmLoaded, setCmLoaded] = useState(false)

  const [cqlEngine, setCqlEngine] = useState<any>(null)
  const [cqlFhir, setCqlFhir] = useState<any>(null)
  const [engineReady, setEngineReady] = useState(false)
  const [engineError, setEngineError] = useState<string | null>(null)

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
      import('cql-execution'),
      import('cql-exec-fhir'),
    ]).then(([engine, fhir]) => {
      if (cancelled) return
      setCqlEngine(engine)
      setCqlFhir(fhir)
      setEngineReady(true)
    }).catch((e: any) => {
      if (!cancelled) {
        setEngineError(`Failed to load CQL engine: ${e?.message ?? String(e)}`)
      }
    })
    return () => { cancelled = true }
  }, [])

  const runCql = useCallback(async () => {
    if (!cqlEngine || !cqlFhir || !bundle) return
    setRunning(true)
    setError(null)
    setWarning(null)
    setResults(null)

    const start = performance.now()
    try {
      const resp = await fetch('/api/analysis/cql-translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': getXsrfToken(),
        },
        body: JSON.stringify({ cql: cqlText }),
      })

      if (!resp.ok) {
        const errBody = await resp.text()
        let msg: string
        try {
          msg = JSON.parse(errBody)?.error ?? errBody
        } catch {
          msg = errBody
        }
        throw new Error(msg)
      }

      const data = await resp.json()
      const elm = data.elm
      const translationErrors: string[] = Array.isArray(data.errors) ? data.errors : []
      if (translationErrors.length > 0) {
        setWarning(`CQL translation warnings:\n${translationErrors.join('\n')}`)
      }

      const lib = new cqlEngine.Library(elm)
      const executor = new cqlEngine.Executor(lib)

      const entries = Array.isArray(bundle?.entry) ? bundle.entry : []
      const patientSource = cqlFhir.PatientSource?.FHIRv401
        ? cqlFhir.PatientSource.FHIRv401()
        : new (cqlFhir.default?.PatientSource?.FHIRv401 ?? cqlFhir.PatientSource)()

      const patients = entries
        .map((e: any) => e?.resource)
        .filter((r: any) => r?.resourceType === 'Patient')

      const bundles = patients.map(() => ({
        resourceType: 'Bundle',
        type: 'collection',
        entry: entries.filter((e: any) => e?.resource),
      }))

      patientSource.loadBundles(bundles)

      const executionResults = await executor.exec(patientSource)

      const resultEntries: ResultEntry[] = []
      const patientIds = Object.keys(executionResults.patientResults)
      const pid = patientIds[0]
      if (pid) {
        const pr = executionResults.patientResults[pid]
        for (const [name, value] of Object.entries(pr)) {
          if (name.startsWith('__')) continue
          resultEntries.push({ name, value })
        }
      }

      setResults(resultEntries)
      setElapsedMs(Math.round(performance.now() - start))
    } catch (e: any) {
      setError(e?.message ?? String(e))
      setElapsedMs(Math.round(performance.now() - start))
    } finally {
      setRunning(false)
    }
  }, [cqlEngine, cqlFhir, bundle, cqlText])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        runCql()
      }
    },
    [runCql]
  )

  function formatValue(v: any): string {
    if (v === null || v === undefined) return 'null'
    if (typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string') return String(v)
    if (Array.isArray(v)) return `[${v.length} items]`
    return JSON.stringify(v, null, 2)
  }

  if (engineError) {
    return (
      <div className="space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-amber-900">CQL Engine Not Available</h3>
          <p className="text-sm text-amber-800 mt-2">{engineError}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4" onKeyDown={handleKeyDown}>
      <p className="text-sm text-slate-600">
        Write CQL logic to evaluate against the loaded FHIR bundle.
        The CQL is compiled to ELM on the server and executed client-side against the bundle data.
      </p>

      <div className="rounded-xl border border-slate-200 overflow-hidden">
        {cmLoaded && Cm ? (
          <Cm
            value={cqlText}
            onChange={setCqlText}
            extensions={extensions}
            height="260px"
            basicSetup={{ lineNumbers: true, foldGutter: false }}
          />
        ) : (
          <textarea
            value={cqlText}
            onChange={(e) => setCqlText(e.target.value)}
            className="w-full h-64 px-4 py-3 text-sm font-mono border-0 focus:outline-none resize-none"
            placeholder="Enter CQL..."
          />
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={runCql}
          disabled={running || !engineReady}
          className="min-h-[2.75rem] px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
        >
          {running ? 'Running...' : !engineReady ? 'Loading CQL engine...' : 'Compile & Run (⌘+Enter)'}
        </button>
        {elapsedMs !== null && (
          <span className="text-xs text-slate-500">{elapsedMs}ms</span>
        )}
      </div>

      {warning && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 font-mono whitespace-pre-wrap">
          {warning}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800 font-mono whitespace-pre-wrap">
          {error}
        </div>
      )}

      {results !== null && !error && (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-200 bg-slate-50">
                <th className="px-5 py-2.5 font-medium">Define</th>
                <th className="px-5 py-2.5 font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((r) => (
                <tr key={r.name}>
                  <td className="px-5 py-3 font-medium text-slate-900 align-top">{r.name}</td>
                  <td className="px-5 py-3 text-slate-700 align-top">
                    {Array.isArray(r.value) ? (
                      <div>
                        <span className="text-xs text-slate-500 mb-1 block">{r.value.length} items</span>
                        {r.value.length > 0 && r.value.length <= 20 && (
                          <pre className="text-xs font-mono whitespace-pre-wrap break-words max-h-40 overflow-auto bg-slate-50 rounded-lg p-2 mt-1">
                            {JSON.stringify(r.value, null, 2)}
                          </pre>
                        )}
                        {r.value.length > 20 && (
                          <pre className="text-xs font-mono whitespace-pre-wrap break-words max-h-40 overflow-auto bg-slate-50 rounded-lg p-2 mt-1">
                            {JSON.stringify(r.value.slice(0, 10), null, 2)}
                            {`\n... and ${r.value.length - 10} more`}
                          </pre>
                        )}
                      </div>
                    ) : (
                      <span className="font-mono">{formatValue(r.value)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default CqlConsole
