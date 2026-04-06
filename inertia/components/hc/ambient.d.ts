import type { HcPatientRequestRow } from '~/lib/map_patient_request_to_hc'

declare module '~/components/hc/AppHeader' {
  import type { FC } from 'react'
  const AppHeader: FC<{
    title?: string
    subtitle?: string
    userName?: string
    userSubtitle?: string
    initials?: string
  }>
  export default AppHeader
}

declare module '~/components/hc/ActionsBar' {
  import type { FC } from 'react'
  const ActionsBar: FC<{
    searchQuery: string
    onSearchChange: (value: string) => void
    statusFilter: string
    onStatusFilterChange: (value: string) => void
    onNewRequest: () => void
    canCreate?: boolean
    onCsvFileSelected?: (file: File) => void | Promise<void>
  }>
  export default ActionsBar
}

declare module '~/components/hc/StatsCards' {
  import type { FC } from 'react'
  const StatsCards: FC<{ requests: Array<{ status: string }> }>
  export default StatsCards
}

declare module '~/components/hc/RequestsTable' {
  import type { FC } from 'react'
  const RequestsTable: FC<{
    requests: HcPatientRequestRow[]
    expandedRows: Set<string>
    onToggleRow: (id: string) => void
    sortField: string
    sortDirection: 'asc' | 'desc'
    onSort: (field: string) => void
    onDownloadData?: (request: HcPatientRequestRow) => void
    onRetryRequest?: (request: HcPatientRequestRow) => void
    canRequeue?: boolean
  }>
  export default RequestsTable
}

declare module '~/components/hc/NewRequestModal' {
  import type { FC } from 'react'
  const NewRequestModal: FC<{
    onClose: () => void
    onSubmit: (payload: unknown) => void
    healthSites?: Array<{ id: number; name: string }>
  }>
  export default NewRequestModal
}
