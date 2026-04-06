import { router, usePage } from '@inertiajs/react'
import { useMemo, useState, type FC } from 'react'
import AppHeader from '~/components/hc/AppHeader'
import ActionsBar from '~/components/hc/ActionsBar'
import StatsCards from '~/components/hc/StatsCards'
import RequestsTable from '~/components/hc/RequestsTable'
import NewRequestModal, { type NewRequestModalSubmitPayload } from '~/components/hc/NewRequestModal'
import { mapApiPatientRequestToHc, type ApiPatientRequestRow } from '~/lib/map_patient_request_to_hc'
import { buildBatches, parseRequestsCsv } from '~/lib/csv_import'
import { toast } from 'sonner'

type HealthSiteOption = { id: number; name: string; slug: string }

type SortField = 'id' | 'site' | 'patientId' | 'requestedBy' | 'status' | 'requestedAt' | 'records'

type DashboardProps = {
  requests: ApiPatientRequestRow[]
  healthSites: HealthSiteOption[]
  filters: { status: string; sort: string; direction: string }
}

const PatientRequestsDashboard: FC<DashboardProps> = (props) => {
  const { requests, healthSites } = props
  const page = usePage()
  const user = page.props.user as
    | { role?: string; fullName?: string; email?: string; initials?: string }
    | undefined
  const canCreate = user?.role === 'admin' || user?.role === 'requester'
  const canRequeue = canCreate

  const [showNewRequest, setShowNewRequest] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [sortField, setSortField] = useState<SortField>('requestedAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const requestedBy = user?.fullName || user?.email || 'Unknown user'

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const status = statusFilter

    const filtered = requests.filter((req) => {
      const matchesSearch =
        !q ||
        String(req.id).includes(q) ||
        req.healthSite.name.toLowerCase().includes(q) ||
        req.healthSite.slug.toLowerCase().includes(q) ||
        req.patientIdAtSite.toLowerCase().includes(q)
      const matchesStatus = status === 'all' || req.status === status
      return matchesSearch && matchesStatus
    })

    const sorted = [...filtered].sort((a, b) => {
      let aValue: string | number = ''
      let bValue: string | number = ''

      switch (sortField) {
        case 'id':
          aValue = a.id
          bValue = b.id
          break
        case 'site':
          aValue = a.healthSite.name
          bValue = b.healthSite.name
          break
        case 'patientId':
          aValue = a.patientIdAtSite
          bValue = b.patientIdAtSite
          break
        case 'requestedBy':
          aValue = requestedBy
          bValue = requestedBy
          break
        case 'status':
          aValue = a.status
          bValue = b.status
          break
        case 'requestedAt':
          aValue = a.createdAt ? new Date(a.createdAt).getTime() : 0
          bValue = b.createdAt ? new Date(b.createdAt).getTime() : 0
          break
        case 'records':
          aValue = a.status === 'completed' ? 1 : -1
          bValue = b.status === 'completed' ? 1 : -1
          break
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    return sorted
  }, [requests, searchQuery, sortField, sortDirection, statusFilter, requestedBy])

  const hcRows = useMemo(
    () => filteredRequests.map((r) => mapApiPatientRequestToHc(r, requestedBy, canRequeue)),
    [filteredRequests, requestedBy, canRequeue]
  )

  function toggleRowExpansion(requestId: string) {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(requestId)) next.delete(requestId)
      else next.add(requestId)
      return next
    })
  }

  function handleSort(field: string) {
    const f = field as SortField
    if (sortField === f) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(f)
      setSortDirection('desc')
    }
  }

  async function onCsvFileSelected(file: File) {
    const text = await file.text()
    const parsed = parseRequestsCsv(text)
    if (!parsed.ok) {
      toast.error(parsed.errors.map((e) => `Row ${e.row}: ${e.message}`).join('; '))
      return
    }

    const batches = buildBatches(parsed.rows, healthSites)
    if (!batches.ok) {
      toast.error(batches.errors.map((e) => e.message).join('; '))
      return
    }

    for (const batch of batches.batches) {
      await new Promise<void>((resolve) => {
        router.post('/dashboard/patient-requests', batch, {
          onFinish: () => resolve(),
        })
      })
    }
  }

  function submitNewRequest(payload: NewRequestModalSubmitPayload) {
    if (!('healthSiteId' in payload)) return
    router.post('/dashboard/patient-requests', payload)
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">
      <AppHeader
        userName={user?.fullName || user?.email || 'User'}
        userSubtitle={user?.role ? `${user.role} • Local Auth` : undefined}
        initials={user?.initials}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 lg:py-16 space-y-12 lg:space-y-14">
        <ActionsBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onNewRequest={() => setShowNewRequest(true)}
          canCreate={canCreate}
          onCsvFileSelected={canCreate ? onCsvFileSelected : undefined}
        />

        <StatsCards requests={hcRows} />

        <RequestsTable
          requests={hcRows}
          expandedRows={expandedRows}
          onToggleRow={toggleRowExpansion}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          onDownloadData={(request) => router.visit(`/dashboard/patient-requests/${request._dbId}`)}
          onRetryRequest={(request) => router.post(`/dashboard/patient-requests/${request._dbId}/requeue`, {})}
          canRequeue={canRequeue}
        />
      </div>

      {showNewRequest && (
        <NewRequestModal
          onClose={() => setShowNewRequest(false)}
          onSubmit={submitNewRequest}
          healthSites={healthSites.map((s) => ({ id: s.id, name: s.name }))}
        />
      )}
    </div>
  )
}

export default PatientRequestsDashboard
