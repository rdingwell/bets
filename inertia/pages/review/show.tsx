import { Link, router, usePage } from '@inertiajs/react'
import { useMemo, useState, type FC } from 'react'
import AppHeader from '~/components/hc/AppHeader'
import PatientBanner from '~/pages/review/components/PatientBanner'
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
import { displayForResource } from '~/pages/review/lib/display_for_resource'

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

function extractResourcesFromBundle(bundle: any): any[] {
  const entries = Array.isArray(bundle?.entry) ? bundle.entry : []
  const resources: any[] = []
  for (const e of entries) {
    const r = e?.resource
    if (r && typeof r === 'object') resources.push(r)
  }
  return resources
}

function sortAlpha(a: string, b: string) {
  return a.localeCompare(b)
}

type ViewMode = 'dashboard' | 'types'

function humanName(p: any): string {
  const names = Array.isArray(p?.name) ? p.name : []
  const n = names[0]
  if (!n) return '—'
  const text = typeof n.text === 'string' ? n.text : ''
  if (text) return text
  const given = Array.isArray(n.given) ? n.given.filter((g: any) => typeof g === 'string') : []
  const family = typeof n.family === 'string' ? n.family : ''
  const full = `${given.join(' ')} ${family}`.trim()
  return full || '—'
}

function formatDate(value: any): string {
  if (typeof value !== 'string') return '—'
  // keep simple; many FHIR fields are date or dateTime strings
  return value
}

const ReviewShow: FC<Props> = ({ requestId, bundles, selectedBundle, bundle, bundleError }) => {
  const page = usePage()
  const user = page.props.user as
    | { role?: string; fullName?: string; email?: string; initials?: string }
    | undefined

  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard')
  const [activeType, setActiveType] = useState<string>('All')
  const [rawOpen, setRawOpen] = useState(false)
  const [rawResource, setRawResource] = useState<any>(null)

  const resources = useMemo(() => extractResourcesFromBundle(bundle), [bundle])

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

  const conditions = useMemo(() => (byType.get('Condition') ?? []).map((r) => r.resource), [byType])
  const medicationRequests = useMemo(
    () => (byType.get('MedicationRequest') ?? []).map((r) => r.resource),
    [byType]
  )
  const medicationAdministrations = useMemo(
    () => (byType.get('MedicationAdministration') ?? []).map((r) => r.resource),
    [byType]
  )
  const observations = useMemo(() => (byType.get('Observation') ?? []).map((r) => r.resource), [byType])
  const carePlans = useMemo(() => (byType.get('CarePlan') ?? []).map((r) => r.resource), [byType])
  const encounters = useMemo(() => (byType.get('Encounter') ?? []).map((r) => r.resource), [byType])
  const procedures = useMemo(() => (byType.get('Procedure') ?? []).map((r) => r.resource), [byType])
  const immunizations = useMemo(() => (byType.get('Immunization') ?? []).map((r) => r.resource), [byType])
  const diagnosticReports = useMemo(
    () => (byType.get('DiagnosticReport') ?? []).map((r) => r.resource),
    [byType]
  )
  const documentReferences = useMemo(
    () => (byType.get('DocumentReference') ?? []).map((r) => r.resource),
    [byType]
  )

  // counts and high-level summaries are handled inside section components

  const types = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of rows) counts.set(r.resourceType, (counts.get(r.resourceType) ?? 0) + 1)
    const list = Array.from(counts.entries())
      .sort(([a], [b]) => sortAlpha(a, b))
      .map(([resourceType, count]) => ({ resourceType, count }))
    return [{ resourceType: 'All', count: rows.length }, ...list]
  }, [rows])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((r) => {
      if (activeType !== 'All' && r.resourceType !== activeType) return false
      if (!q) return true
      const hay = `${r.resourceType} ${r.id ?? ''} ${r.display} ${JSON.stringify(r.resource)}`
        .toLowerCase()
      return hay.includes(q)
    })
  }, [rows, activeType, search])

  /** Resource types view: Observation rows after type + search filter (for vitals/labs/imaging sections). */
  const filteredObservationResources = useMemo(
    () => (activeType === 'Observation' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredCarePlanResources = useMemo(
    () => (activeType === 'CarePlan' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredEncounterResources = useMemo(
    () => (activeType === 'Encounter' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredConditionResources = useMemo(
    () => (activeType === 'Condition' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredProcedureResources = useMemo(
    () => (activeType === 'Procedure' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredImmunizationResources = useMemo(
    () => (activeType === 'Immunization' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredMedicationRequestResources = useMemo(
    () => (activeType === 'MedicationRequest' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredMedicationAdministrationResources = useMemo(
    () => (activeType === 'MedicationAdministration' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredPatientResources = useMemo(
    () => (activeType === 'Patient' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredDiagnosticReportResources = useMemo(
    () => (activeType === 'DiagnosticReport' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  const filteredDocumentReferenceResources = useMemo(
    () => (activeType === 'DocumentReference' ? filtered.map((r) => r.resource) : []),
    [filtered, activeType]
  )

  function onBundleChange(name: string) {
    router.get(
      `/review/${requestId}`,
      { bundle: name },
      { replace: true, preserveState: true, preserveScroll: true }
    )
  }

  return (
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
            onRawPatient={() => {
              setRawResource(patient)
              setRawOpen(true)
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('dashboard')}
                  className={[
                    'px-4 py-2.5 text-sm font-semibold',
                    viewMode === 'dashboard' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50',
                  ].join(' ')}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('types')}
                  className={[
                    'px-4 py-2.5 text-sm font-semibold',
                    viewMode === 'types' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50',
                  ].join(' ')}
                >
                  Resource types
                </button>
              </div>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resources (type, id, code, text, etc.)…"
                className="w-full sm:w-[30rem] min-h-[3rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] leading-normal text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
              />
            </div>
          </div>

          {viewMode === 'dashboard' ? (
            <div className="space-y-6">
              {types
                .filter((t) => t.resourceType !== 'All')
                .map((t) => {
                  const rt = t.resourceType
                  const resourcesForType = (byType.get(rt) ?? []).map((r) => r.resource)
                  const onRaw = (r: any) => {
                    setRawResource(r)
                    setRawOpen(true)
                  }

                  if (rt === 'Observation') {
                    return <ObservationsPanel key={rt} observations={observations} onRaw={onRaw} />
                  }
                  if (rt === 'Condition') {
                    return <ConditionsPanel key={rt} conditions={conditions} onRaw={onRaw} />
                  }
                  if (rt === 'MedicationRequest') {
                    return <MedicationRequestPanel key={rt} medicationRequests={medicationRequests} onRaw={onRaw} />
                  }
                  if (rt === 'MedicationAdministration') {
                    return (
                      <MedicationAdministrationPanel
                        key={rt}
                        medicationAdministrations={medicationAdministrations}
                        onRaw={onRaw}
                      />
                    )
                  }
                  if (rt === 'Procedure') {
                    return <ProcedurePanel key={rt} procedures={procedures} onRaw={onRaw} />
                  }
                  if (rt === 'Immunization') {
                    return <ImmunizationPanel key={rt} immunizations={immunizations} onRaw={onRaw} />
                  }
                  if (rt === 'Patient') {
                    return <PatientPanel key={rt} patients={patients} onRaw={onRaw} />
                  }
                  if (rt === 'DiagnosticReport') {
                    return (
                      <DiagnosticReportPanel key={rt} diagnosticReports={diagnosticReports} onRaw={onRaw} />
                    )
                  }
                  if (rt === 'DocumentReference') {
                    return (
                      <DocumentReferencePanel key={rt} documentReferences={documentReferences} onRaw={onRaw} />
                    )
                  }
                  if (rt === 'CarePlan') {
                    return <CarePlanPanel key={rt} carePlans={carePlans} onRaw={onRaw} />
                  }
                  if (rt === 'Encounter') {
                    return (
                      <EncounterPanel
                        key={rt}
                        encounters={encounters}
                        bundle={bundle}
                        bundleResources={resources}
                        onRaw={onRaw}
                      />
                    )
                  }

                  return (
                    <GenericResourceTypePanel
                      key={rt}
                      resourceType={rt}
                      resources={resourcesForType}
                      onRaw={onRaw}
                    />
                  )
                })}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4">
                <div className="text-sm font-semibold text-slate-900 px-2 py-2">Resource types</div>
                <div className="mt-2 flex flex-col">
                  {types.map((t) => (
                    <button
                      key={t.resourceType}
                      type="button"
                      onClick={() => setActiveType(t.resourceType)}
                      className={[
                        'flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left',
                        activeType === t.resourceType ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-50 text-slate-700',
                      ].join(' ')}
                    >
                      <span className="font-medium">{t.resourceType}</span>
                      <span className="text-xs text-slate-500 tabular-nums">{t.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {activeType === 'Observation' ? (
                <div className="min-w-0">
                  <ObservationsPanel
                    observations={filteredObservationResources}
                    onRaw={(r) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'CarePlan' ? (
                <div className="min-w-0">
                  <CarePlanPanel
                    carePlans={filteredCarePlanResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'Condition' ? (
                <div className="min-w-0">
                  <ConditionsPanel
                    conditions={filteredConditionResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'Encounter' ? (
                <div className="min-w-0">
                  <EncounterPanel
                    encounters={filteredEncounterResources}
                    bundle={bundle}
                    bundleResources={resources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'Procedure' ? (
                <div className="min-w-0">
                  <ProcedurePanel
                    procedures={filteredProcedureResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'Immunization' ? (
                <div className="min-w-0">
                  <ImmunizationPanel
                    immunizations={filteredImmunizationResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'MedicationRequest' ? (
                <div className="min-w-0">
                  <MedicationRequestPanel
                    medicationRequests={filteredMedicationRequestResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'MedicationAdministration' ? (
                <div className="min-w-0">
                  <MedicationAdministrationPanel
                    medicationAdministrations={filteredMedicationAdministrationResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'Patient' ? (
                <div className="min-w-0">
                  <PatientPanel
                    patients={filteredPatientResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'DiagnosticReport' ? (
                <div className="min-w-0">
                  <DiagnosticReportPanel
                    diagnosticReports={filteredDiagnosticReportResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : activeType === 'DocumentReference' ? (
                <div className="min-w-0">
                  <DocumentReferencePanel
                    documentReferences={filteredDocumentReferenceResources}
                    onRaw={(r: any) => {
                      setRawResource(r)
                      setRawOpen(true)
                    }}
                  />
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 sm:px-10 py-6 border-b border-slate-200 bg-white">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-lg font-bold text-slate-900">{activeType === 'All' ? 'All resources' : activeType}</div>
                        <div className="text-sm text-slate-600 mt-1.5">
                          Showing {filtered.length} of {rows.length}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 text-slate-700">
                        <tr>
                          <th className="text-left font-semibold px-5 py-4">Type</th>
                          <th className="text-left font-semibold px-5 py-4">Id</th>
                          <th className="text-left font-semibold px-5 py-4">Display</th>
                          <th className="text-left font-semibold px-5 py-4 w-1" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filtered.map((r) => (
                          <tr key={r.key} className="text-slate-800">
                            <td className="px-5 py-4 whitespace-nowrap">{r.resourceType}</td>
                            <td className="px-5 py-4 whitespace-nowrap font-mono text-[13px] text-slate-700">
                              {r.id ?? '—'}
                            </td>
                            <td className="px-5 py-4">{r.display}</td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <button
                                type="button"
                                className="min-h-[2.25rem] px-3 py-2 bg-white border border-slate-200 rounded-xl text-[13px] font-medium hover:bg-slate-50 shadow-sm"
                                onClick={() => {
                                  setRawResource(r.resource)
                                  setRawOpen(true)
                                }}
                              >
                                Raw FHIR
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filtered.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-5 py-6 text-slate-500">
                              No resources match your filters.
                            </td>
                          </tr>
                        ) : null}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {rawOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <div className="text-sm font-semibold text-slate-900">Raw FHIR JSON</div>
              <button
                type="button"
                className="min-h-[2.25rem] px-3 py-2 bg-white border border-slate-200 rounded-xl text-[13px] font-medium hover:bg-slate-50 shadow-sm"
                onClick={() => setRawOpen(false)}
              >
                Close
              </button>
            </div>
            <pre className="p-5 text-xs overflow-auto max-h-[75vh]">
              {rawResource ? JSON.stringify(rawResource, null, 2) : 'null'}
            </pre>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default ReviewShow

