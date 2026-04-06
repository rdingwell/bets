import type { FC } from 'react'
import type { HcPatientRequestRow } from '~/lib/map_patient_request_to_hc'

export interface RequestsTableProps {
  requests: HcPatientRequestRow[]
  expandedRows: Set<string>
  onToggleRow: (id: string) => void
  sortField: string
  sortDirection: 'asc' | 'desc'
  onSort: (field: string) => void
  onDownloadData?: (request: HcPatientRequestRow) => void
  onRetryRequest?: (request: HcPatientRequestRow) => void
  canRequeue?: boolean
}

declare const RequestsTable: FC<RequestsTableProps>
export default RequestsTable
