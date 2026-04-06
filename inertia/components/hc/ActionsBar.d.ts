import type { FC } from 'react'

export interface ActionsBarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: string
  onStatusFilterChange: (value: string) => void
  onNewRequest: () => void
  canCreate?: boolean
  onCsvFileSelected?: (file: File) => void | Promise<void>
}

declare const ActionsBar: FC<ActionsBarProps>
export default ActionsBar
