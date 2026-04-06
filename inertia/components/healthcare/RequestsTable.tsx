import React from 'react'
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  FileText,
  User as UserIcon,
  Download,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react'
import { SortableHeaderCell } from './SortableHeaderCell'
import { StatusPill } from './StatusPill'

type RequestRow = {
  id: number
  status: string
  patientIdAtSite: string
  periodStart: string | null
  periodEnd: string | null
  errorMessage: string | null
  resultReference: string | null
  createdAt: string
  healthSite: { id: number; name: string; slug: string }
}

export function RequestsTable(props: {
  requests: RequestRow[]
  sortField: string
  sortDirection: 'asc' | 'desc'
  onSort: (field: string) => void
  expandedIds: Set<number>
  toggleExpanded: (id: number) => void
  requestedBy: string
  onOpen: (id: number) => void
  onRequeue: (id: number) => void
  canRequeue: boolean
}) {
  const {
    requests,
    sortField,
    sortDirection,
    onSort,
    expandedIds,
    toggleExpanded,
    requestedBy,
    onOpen,
    onRequeue,
    canRequeue,
  } = props

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 sm:px-10 py-7 sm:py-8 border-b border-slate-200 bg-white">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Patient Data Requests
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-600 mt-2.5 leading-relaxed max-w-3xl">
          Each row represents an individual patient request
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50/90 border-b border-slate-200">
            <tr>
              <th className="px-5 sm:px-8 py-5 text-left text-xs font-medium text-slate-600 uppercase tracking-wider w-12"></th>
              <SortableHeaderCell
                label="Request ID"
                field="id"
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSort}
              />
              <SortableHeaderCell
                label="Healthcare Site"
                field="site"
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSort}
              />
              <SortableHeaderCell
                label="Patient ID"
                field="patientId"
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSort}
              />
              <th className="px-5 sm:px-8 py-5 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Date Range
              </th>
              <SortableHeaderCell
                label="Requested By"
                field="requestedBy"
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSort}
              />
              <SortableHeaderCell
                label="Status"
                field="status"
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSort}
              />
              <SortableHeaderCell
                label="Records"
                field="records"
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSort}
                align="right"
              />
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {requests.map((request) => {
              const expanded = expandedIds.has(request.id)
              const requestedAt = request.createdAt ? new Date(request.createdAt).toLocaleString() : ''
              const recordCount = request.status === 'completed' ? 1 : null

              return (
                <React.Fragment key={request.id}>
                  <tr
                    className="hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
                    onClick={() => toggleExpanded(request.id)}
                  >
                    <td className="px-5 sm:px-8 py-6 align-top">
                      <button
                        className="text-slate-400 hover:text-slate-600 transition-colors p-1 -m-1 rounded-md hover:bg-slate-100/80"
                        type="button"
                      >
                        {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </td>

                    <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <div>
                          <div className="text-sm font-mono font-medium text-slate-900">
                            REQ-{String(request.id).padStart(6, '0')}
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            SITE-{request.healthSite.slug}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{requestedAt}</div>
                    </td>

                    <td className="px-5 sm:px-8 py-6 align-top">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm text-slate-900">{request.healthSite.name}</span>
                      </div>
                    </td>

                    <td className="px-5 sm:px-8 py-6 align-top">
                      <span className="inline-flex items-center px-4 py-1.5 rounded-lg text-sm font-mono bg-blue-50 text-blue-700 border border-blue-200/90">
                        {request.patientIdAtSite}
                      </span>
                    </td>

                    <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
                      <div className="flex items-center gap-1 text-sm text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-xs">{request.periodStart}</span>
                        <span className="text-slate-400">→</span>
                        <span className="text-xs">{request.periodEnd}</span>
                      </div>
                    </td>

                    <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-700">{requestedBy}</span>
                      </div>
                    </td>

                    <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
                      <StatusPill status={request.status} />
                    </td>

                    <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top text-right">
                      {recordCount !== null ? (
                        <span className="text-sm font-medium text-slate-900 tabular-nums">
                          {recordCount} records
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400 tabular-nums">—</span>
                      )}
                    </td>
                  </tr>

                  {expanded && (
                    <tr className="bg-slate-50/90">
                      <td colSpan={8} className="px-6 sm:px-10 py-10 sm:py-12">
                        <div className="ml-0 sm:ml-4 max-w-5xl space-y-4">
                          {request.status === 'completed' && (
                            <div className="space-y-4">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                                    Retrieved Data Summary
                                  </h3>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {[
                                      { label: 'Encounters', value: '—' },
                                      { label: 'Observations', value: '—' },
                                      { label: 'Medications', value: '—' },
                                      { label: 'Procedures', value: '—' },
                                    ].map((m) => (
                                      <div key={m.label} className="bg-white rounded-lg p-4 border border-slate-200">
                                        <div className="text-xs font-medium text-slate-600 mb-1">{m.label}</div>
                                        <div className="text-2xl font-bold text-slate-900">{m.value}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                                  onClick={() => onOpen(request.id)}
                                >
                                  <Download className="w-4 h-4" />
                                  Open
                                </button>
                              </div>

                              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                                  <div>
                                    <p className="text-sm font-medium text-emerald-900">
                                      Request Completed Successfully
                                    </p>
                                    <p className="text-sm text-emerald-700 mt-1">
                                      Data retrieved and stored. Open request to view details.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {request.status === 'failed' && (
                            <div className="space-y-4">
                              <h3 className="text-sm font-semibold text-slate-900 mb-3">Error Details</h3>
                              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                      <p className="text-sm font-semibold text-red-900">Request Failed</p>
                                      <span className="text-xs font-mono text-red-700 bg-red-100 px-2 py-1 rounded">
                                        FAILED
                                      </span>
                                    </div>
                                    <p className="text-sm text-red-800 mb-2">
                                      {request.errorMessage || 'Unknown error'}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {canRequeue && (
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onRequeue(request.id)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                                  >
                                    Retry Request
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {(request.status === 'running' || request.status === 'processing') && (
                            <div className="space-y-4">
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                  <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 animate-pulse" />
                                  <div>
                                    <p className="text-sm font-medium text-blue-900">Processing Request</p>
                                    <p className="text-sm text-blue-700 mt-1">
                                      Your request is being processed. This may take several minutes depending on the amount of data.
                                    </p>
                                    <div className="mt-3">
                                      <div className="flex items-center gap-2 text-xs text-blue-600">
                                        <div className="flex-1 bg-blue-200 rounded-full h-2">
                                          <div
                                            className="bg-blue-600 h-2 rounded-full animate-pulse"
                                            style={{ width: '45%' }}
                                          ></div>
                                        </div>
                                        <span className="font-medium">Retrieving data...</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {(request.status === 'queued' || request.status === 'pending') && (
                            <div className="space-y-4">
                              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                  <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                  <div>
                                    <p className="text-sm font-medium text-amber-900">Request Queued</p>
                                    <p className="text-sm text-amber-700 mt-1">
                                      Your request is in the queue and will be processed shortly.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>

      {requests.length === 0 && (
        <div className="px-6 py-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No requests found</p>
          <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  )
}

