import { Link, router, usePage } from '@inertiajs/react'
import { type ReactNode, useMemo, useState, useCallback, useEffect, type FC } from 'react'
import AppHeader from '~/components/hc/AppHeader'
import PatientBanner from '~/pages/review/components/PatientBanner'
import RawFhirModal from '~/pages/review/components/RawFhirModal'
import ObservationsPanel from '~/pages/review/resource_types/ObservationsPanel'
import ConditionsPanel from '~/pages/review/resource_types/ConditionsPanel'
import MedicationRequestPanel from '~/pages/review/resource_types/MedicationRequestPanel'
import MedicationAdministrationPanel from '~/pages/review/resource_types/MedicationAdministrationPanel'
import GenericResourceTypePanel from '~/pages/review/resource_types/GenericResourceTypePanel'
import CarePlanPanel from '~/pages/review/resource_types/CarePlanPanel'
import EncounterPanel from '~/pages/review/resource_types/EncounterPanel'
import ProcedurePanel from '~/pages/review/resource_types/ProcedurePanel'
import ImmunizationPanel from '~/pages/review/resource_types/ImmunizationPanel'
import PatientPanel from '~/pages/review/resource_types/PatientPanel'
import DiagnosticReportPanel from '~/pages/review/resource_types/DiagnosticReportPanel'
import DocumentReferencePanel from '~/pages/review/resource_types/DocumentReferencePanel'
import TimelinePanel from '~/pages/review/resource_types/TimelinePanel'
import AnalysisContainer from '~/pages/review/analysis/AnalysisContainer'
import { displayForResource } from '~/pages/review/lib/display_for_resource'
import { humanName, formatDate } from '~/pages/review/lib/fhir_resource_helpers'
import { buildResourceIndex } from '~/pages/review/lib/bundle_resource_index'
import { ResourceIndexContext } from '~/pages/review/lib/resource_index_context'
import { SearchContext } from '~/pages/review/lib/search_context'

type Props = {
  requestId: number
  bundles: string[]
  selectedBundle: string | null
  bundle: any | null
  bundleError: string | null
}

type ResourceRow = {
  key: string
  resourceType: string
  id: string | null
  display: string
  resource: any
}

type PanelRenderCtx = {
  items: any[]
  onRaw: (r: any) => void
  bundle: any
  allResources: any[]
}

type PanelEntry = {
  prop: string
  render: (ctx: PanelRenderCtx) => ReactNode
}

const PANEL_REGISTRY: Record<string, PanelEntry> = {
  Observation: {
    prop: 'observations',
    render: ({ items, onRaw }) => <ObservationsPanel observations={items} onRaw={onRaw} />,
  },
  Condition: {
    prop: 'conditions',
    render: ({ items, onRaw }) => <ConditionsPanel conditions={items} onRaw={onRaw} />,
  },
  MedicationRequest: {
    prop: 'medicationRequests',
    render: ({ items, onRaw }) => <MedicationRequestPanel medicationRequests={items} onRaw={onRaw} />,
  },
  MedicationAdministration: {
    prop: 'medicationAdministrations',
    render: ({ items, onRaw }) => (
      <MedicationAdministrationPanel medicationAdministrations={items} onRaw={onRaw} />
    ),
  },
  Procedure: {
    prop: 'procedures',
    render: ({ items, onRaw }) => <ProcedurePanel procedures={items} onRaw={onRaw} />,
  },
  Immunization: {
    prop: 'immunizations',
    render: ({ items, onRaw }) => <ImmunizationPanel immunizations={items} onRaw={onRaw} />,
  },
  Patient: {
    prop: 'patients',
    render: ({ items, onRaw }) => <PatientPanel patients={items} onRaw={onRaw} />,
  },
  DiagnosticReport: {
    prop: 'diagnosticReports',
    render: ({ items, onRaw }) => <DiagnosticReportPanel diagnosticReports={items} onRaw={onRaw} />,
  },
  DocumentReference: {
    prop: 'documentReferences',
    render: ({ items, onRaw }) => <DocumentReferencePanel documentReferences={items} onRaw={onRaw} />,
  },
  CarePlan: {
    prop: 'carePlans',
    render: ({ items, onRaw }) => <CarePlanPanel carePlans={items} onRaw={onRaw} />,
  },
  Encounter: {
    prop: 'encounters',
    render: ({ items, onRaw, bundle, allResources }) => (
      <EncounterPanel encounters={items} bundle={bundle} bundleResources={allResources} onRaw={onRaw} />
    ),
  },
}

function extractResourcesFromBundle(bundle: any): any[] {
  const entries = Array.isArray(bundle?.entry) ? bundle.entry : []
  const resources: any[] = []
  for (const e of entries) {
    const r = e?.resource
    if (r && typeof r === 'object') resources.push(r)
  }
  return resources
}

const STORAGE_KEY = 'review-collapsed-sections'

function loadCollapsed(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw))
  } catch {}
  return new Set()
}

function saveCollapsed(set: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
  } catch {}
}

const ReviewShow: FC<Props> = ({ requestId, bundles, selectedBundle, bundle, bundleError }) => {
  const page = usePage()
  const user = page.props.user as
    | { role?: string; fullName?: string; email?: string; initials?: string }
    | undefined

  const [search, setSearch] = useState('')
  const [activeType, setActiveType] = useState<string>('All')
  const [rawOpen, setRawOpen] = useState(false)
  const [rawResource, setRawResource] = useState<any>(null)
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(loadCollapsed)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  useEffect(() => {
    saveCollapsed(collapsedSections)
  }, [collapsedSections])

  const openRaw = useCallback((r: any) => {
    setRawResource(r)
    setRawOpen(true)
  }, [])

  const resources = useMemo(() => extractResourcesFromBundle(bundle), [bundle])

  const resourceIndex = useMemo(() => buildResourceIndex(bundle), [bundle])

  const navigateTo = useCallback(
    (resource: any) => {
      const rt = typeof resource?.resourceType === 'string' ? resource.resourceType : null
      if (!rt) {
        openRaw(resource)
        return
      }
      const id = typeof resource?.id === 'string' ? resource.id : null

      setActiveType(rt)
      setCollapsedSections((prev) => {
        if (!prev.has(rt)) return prev
        const next = new Set(prev)
        next.delete(rt)
        return next
      })

      if (id) {
        setHighlightedId(id)
        const scrollToTarget = (attempt: number) => {
          const el = document.getElementById(`resource-${rt}-${id}`)
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' })
            el.classList.add('ring-2', 'ring-blue-400', 'ring-offset-2')
            setTimeout(() => el.classList.remove('ring-2', 'ring-blue-400', 'ring-offset-2'), 2000)
            setTimeout(() => setHighlightedId(null), 3000)
          } else if (attempt < 3) {
            setTimeout(() => scrollToTarget(attempt + 1), 150)
          } else {
            setHighlightedId(null)
          }
        }
        setTimeout(() => scrollToTarget(0), 100)
      }
    },
    [openRaw]
  )

  const resourceNavCtx = useMemo(
    () => ({ index: resourceIndex, navigateTo, highlightedId }),
    [resourceIndex, navigateTo, highlightedId]
  )

  const rows = useMemo(() => {
    const out: ResourceRow[] = []
    for (const r of resources) {
      const rt = typeof r.resourceType === 'string' ? r.resourceType : 'Unknown'
      const id = typeof r.id === 'string' ? r.id : null
      out.push({
        key: `${rt}/${id ?? crypto.randomUUID()}`,
        resourceType: rt,
        id,
        display: displayForResource(r),
        resource: r,
      })
    }
    return out
  }, [resources])

  const byType = useMemo(() => {
    const map = new Map<string, ResourceRow[]>()
    for (const r of rows) {
      const list = map.get(r.resourceType) ?? []
      list.push(r)
      map.set(r.resourceType, list)
    }
    return map
  }, [rows])

  const patients = useMemo(() => (byType.get('Patient') ?? []).map((r) => r.resource), [byType])
  const patient = useMemo(() => patients[0] ?? null, [patients])

  const types = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of rows) counts.set(r.resourceType, (counts.get(r.resourceType) ?? 0) + 1)
    const list = Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([resourceType, count]) => ({ resourceType, count }))
    return list
  }, [rows])

  const filteredByType = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return byType

    const map = new Map<string, ResourceRow[]>()
    for (const r of rows) {
      const hay = `${r.resourceType} ${r.id ?? ''} ${r.display} ${JSON.stringify(r.resource)}`.toLowerCase()
      if (!hay.includes(q)) continue
      const list = map.get(r.resourceType) ?? []
      list.push(r)
      map.set(r.resourceType, list)
    }
    return map
  }, [rows, byType, search])

  const filteredResourcesForActiveType = useMemo(() => {
    if (activeType === 'All' || activeType === 'Timeline' || activeType === 'Analysis') return []
    return (filteredByType.get(activeType) ?? []).map((r) => r.resource)
  }, [filteredByType, activeType])

  const allFilteredResources = useMemo(() => {
    const out: any[] = []
    for (const [, list] of filteredByType) {
      for (const r of list) out.push(r.resource)
    }
    return out
  }, [filteredByType])

  function onBundleChange(name: string) {
    router.get(
      `/review/${requestId}`,
      { bundle: name },
      { replace: true, preserveState: true, preserveScroll: true }
    )
  }

  function renderPanel(rt: string, items: any[]): ReactNode {
    const entry = PANEL_REGISTRY[rt]
    if (entry) {
      return entry.render({ items, onRaw: openRaw, bundle, allResources: resources })
    }
    return <GenericResourceTypePanel resourceType={rt} resources={items} onRaw={openRaw} />
  }

  function toggleCollapse(rt: string) {
    setCollapsedSections((prev) => {
      const next = new Set(prev)
      if (next.has(rt)) next.delete(rt)
      else next.add(rt)
      return next
    })
  }

  const allCollapsed = types.length > 0 && types.every((t) => collapsedSections.has(t.resourceType))

  function toggleAll() {
    if (allCollapsed) {
      setCollapsedSections(new Set())
    } else {
      setCollapsedSections(new Set(types.map((t) => t.resourceType)))
    }
  }

  const sidebarEntries = useMemo(() => {
    const specials: { resourceType: string; count: number }[] = [
      { resourceType: 'All', count: rows.length },
      { resourceType: 'Timeline', count: rows.length },
      { resourceType: 'Analysis', count: -1 },
    ]
    return [...specials, ...types]
  }, [types, rows.length])

  return (
    <SearchContext.Provider value={search.trim().toLowerCase()}>
      <ResourceIndexContext.Provider value={resourceNavCtx}>
        <div className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">
          <AppHeader
            title="Patient review"
            subtitle="Review completed patient data requests with clinician-friendly sections, search, and raw FHIR inspection."
            userName={user?.fullName || user?.email || 'Signed in'}
            userSubtitle={user?.role ? `${user.role} • Local Auth` : undefined}
            initials={user?.initials || 'U'}
          />

          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 lg:py-16 space-y-12 lg:space-y-14">
            <div className="flex flex-col gap-7 xl:flex-row xl:items-stretch xl:justify-between xl:gap-10">
              <div className="text-sm text-slate-600">
                <Link href="/dashboard/patient-requests" className="underline">
                  ← Back to requests
                </Link>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:flex-1 min-w-0 sm:gap-5 justify-end">
                <div className="flex items-center gap-3 flex-wrap justify-end">
                  <div className="text-sm text-slate-600">Bundle</div>
                  <select
                    value={selectedBundle ?? ''}
                    onChange={(e) => onBundleChange(e.target.value)}
                    className="w-full sm:w-auto min-h-[3rem] min-w-[16rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 appearance-none pr-10 cursor-pointer"
                  >
                    {bundles.length === 0 ? <option value="">No bundles found</option> : null}
                    {bundles.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {bundleError ? (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-800">
                {bundleError}
              </div>
            ) : null}

            <div className="space-y-6">
              <PatientBanner
                name={patient ? humanName(patient) : 'Patient not found'}
                dob={patient?.birthDate ? formatDate(patient.birthDate) : '—'}
                gender={patient?.gender ?? '—'}
                hasPatient={Boolean(patient)}
                onRawPatient={() => openRaw(patient)}
              />

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <div className="flex items-center gap-3">
                    {activeType === 'All' ? (
                      <button
                        type="button"
                        onClick={toggleAll}
                        className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        {allCollapsed ? 'Expand all' : 'Collapse all'}
                      </button>
                    ) : null}
                  </div>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search resources (type, id, code, text, etc.)…"
                    className="w-full sm:w-[30rem] min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] leading-normal text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 self-start lg:sticky lg:top-6">
                  <div className="text-sm font-semibold text-slate-900 px-2 py-2">Views</div>
                  <div className="mt-2 flex flex-col">
                    {sidebarEntries.map((t) => {
                      const isSpecial = t.resourceType === 'All' || t.resourceType === 'Timeline' || t.resourceType === 'Analysis'
                      const filteredCount = isSpecial
                        ? t.count
                        : (filteredByType.get(t.resourceType) ?? []).length
                      return (
                        <button
                          key={t.resourceType}
                          type="button"
                          onClick={() => setActiveType(t.resourceType)}
                          className={[
                            'flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left',
                            activeType === t.resourceType
                              ? 'bg-slate-100 text-slate-900'
                              : 'hover:bg-slate-50 text-slate-700',
                            isSpecial ? 'font-semibold' : '',
                            t.resourceType === 'Analysis' ? 'mb-2 border-b border-slate-100 pb-2' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <span className="font-medium">{t.resourceType}</span>
                          {t.count >= 0 && (
                            <span className="text-xs text-slate-500 tabular-nums">{filteredCount}</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="min-w-0">
                  {activeType === 'Analysis' ? (
                    <AnalysisContainer bundle={bundle} requestId={requestId} />
                  ) : activeType === 'Timeline' ? (
                    <TimelinePanel
                      resources={allFilteredResources}
                      onRaw={openRaw}
                      onNavigate={navigateTo}
                    />
                  ) : activeType === 'All' ? (
                    <div className="space-y-6">
                      {types.map((t) => {
                        const rt = t.resourceType
                        const items = (filteredByType.get(rt) ?? []).map((r) => r.resource)
                        if (items.length === 0 && search.trim()) return null
                        const isCollapsed = collapsedSections.has(rt)
                        return (
                          <div key={rt} id={`section-${rt}`}>
                            {isCollapsed ? (
                              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                                <div className="px-6 sm:px-10 py-4 bg-white">
                                  <button
                                    type="button"
                                    onClick={() => toggleCollapse(rt)}
                                    className="flex items-center gap-2 hover:text-blue-700 transition-colors group w-full"
                                  >
                                    <svg className="w-4 h-4 text-slate-400 -rotate-90" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-lg font-bold text-slate-900 group-hover:text-blue-700">{rt}</span>
                                    <span className="text-sm text-slate-500 tabular-nums">{items.length}</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => toggleCollapse(rt)}
                                  className="mb-1 flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                  <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                                  </svg>
                                  Collapse
                                </button>
                                {renderPanel(rt, items)}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div>{renderPanel(activeType, filteredResourcesForActiveType)}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {rawOpen ? <RawFhirModal resource={rawResource} onClose={() => setRawOpen(false)} /> : null}
        </div>
      </ResourceIndexContext.Provider>
    </SearchContext.Provider>
  )
}

export default ReviewShow
