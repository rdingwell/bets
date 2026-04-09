import { type FC, useState } from 'react'
import FhirPathConsole from './FhirPathConsole'
import LlmChat from './LlmChat'
import CqlConsole from './CqlConsole'

type Tab = 'fhirpath' | 'llm' | 'cql'

type Props = {
  bundle: any
  requestId: number
}

const TABS: { key: Tab; label: string }[] = [
  { key: 'fhirpath', label: 'FHIRPath' },
  { key: 'llm', label: 'Chat' },
  { key: 'cql', label: 'CQL' },
]

const AnalysisContainer: FC<Props> = ({ bundle, requestId }) => {
  const [activeTab, setActiveTab] = useState<Tab>('fhirpath')

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 sm:px-10 py-5 border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Analysis Tools</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Query, analyze, and reason about the FHIR data.
              </p>
            </div>
            <nav className="flex gap-1 bg-slate-100 rounded-xl p-1" aria-label="Analysis tabs">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={[
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    activeTab === t.key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900',
                  ].join(' ')}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === 'fhirpath' && <FhirPathConsole bundle={bundle} />}
          {activeTab === 'llm' && <LlmChat bundle={bundle} requestId={requestId} />}
          {activeTab === 'cql' && <CqlConsole bundle={bundle} />}
        </div>
      </div>
    </div>
  )
}

export default AnalysisContainer
