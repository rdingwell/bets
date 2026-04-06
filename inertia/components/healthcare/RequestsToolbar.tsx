import { Plus, Search, Upload } from 'lucide-react'

export function RequestsToolbar(props: {
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: string
  onStatusChange: (value: string) => void
  canCreate: boolean
  onNewRequest: () => void
  onCsvFileSelected: (file: File) => void
}) {
  const {
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    canCreate,
    onNewRequest,
    onCsvFileSelected,
  } = props

  return (
    <div className="flex flex-col gap-7 xl:flex-row xl:items-stretch xl:justify-between xl:gap-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:flex-1 min-w-0 sm:gap-5">
        <div className="relative flex-1 min-w-0 sm:min-w-[min(100%,22rem)] lg:min-w-[26rem]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[1.125rem] h-[1.125rem] text-slate-400" />
          <input
            type="text"
            placeholder="Search by request ID, site, or patient ID..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full min-h-[3rem] pl-12 pr-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] leading-normal text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="w-full sm:w-auto min-h-[3rem] min-w-[12rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 appearance-none pr-10 cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="queued">Queued</option>
          <option value="running">Processing</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {canCreate && (
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <label className="min-h-[3rem] px-5 py-3 bg-white border border-slate-200/90 rounded-xl text-[15px] font-medium hover:bg-slate-50 cursor-pointer transition-colors duration-200 inline-flex items-center gap-2.5 shadow-sm">
            <Upload className="w-[1.125rem] h-[1.125rem] text-slate-500" />
            Upload CSV
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onCsvFileSelected(file)
                e.currentTarget.value = ''
              }}
            />
          </label>

          <button
            type="button"
            onClick={onNewRequest}
            className="min-h-[3rem] px-7 py-3.5 bg-blue-600 text-white rounded-xl text-[15px] font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-md shadow-blue-600/25 inline-flex items-center justify-center gap-2.5"
          >
            <Plus className="w-[1.125rem] h-[1.125rem]" />
            New Request
          </button>
        </div>
      )}
    </div>
  )
}

