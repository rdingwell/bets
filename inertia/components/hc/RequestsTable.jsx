import React from 'react';
import SortableHeader from './SortableHeader';
import RequestRow from './RequestRow';

const RequestsTable = ({
  requests,
  expandedRows,
  onToggleRow,
  sortField,
  sortDirection,
  onSort,
  onDownloadData,
  onRetryRequest,
  canRequeue,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 sm:px-10 py-7 sm:py-8 border-b border-slate-200 bg-white">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-sans">Patient Data Requests</h2>
        <p className="text-sm sm:text-[15px] text-slate-600 mt-2.5 leading-relaxed max-w-3xl font-sans">Each row represents an individual patient request</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50/90 border-b border-slate-200">
            <tr>
              <th className="px-5 sm:px-8 py-5 text-left text-xs font-medium text-slate-600 uppercase tracking-wider w-12"></th>
              
              <SortableHeader
                field="id"
                label="Request ID"
                currentField={sortField}
                direction={sortDirection}
                onSort={onSort}
              />
              
              <SortableHeader
                field="site"
                label="Healthcare Site"
                currentField={sortField}
                direction={sortDirection}
                onSort={onSort}
              />
              
              <SortableHeader
                field="patientId"
                label="Patient ID"
                currentField={sortField}
                direction={sortDirection}
                onSort={onSort}
              />
              
              <th className="px-5 sm:px-8 py-5 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Date Range
              </th>
              
              <SortableHeader
                field="requestedBy"
                label="Requested By"
                currentField={sortField}
                direction={sortDirection}
                onSort={onSort}
              />
              
              <SortableHeader
                field="status"
                label="Status"
                currentField={sortField}
                direction={sortDirection}
                onSort={onSort}
              />
              
              <SortableHeader
                field="records"
                label="Records"
                currentField={sortField}
                direction={sortDirection}
                onSort={onSort}
                align="right"
              />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {requests.map((request) => (
              <RequestRow
                key={request.id}
                request={request}
                isExpanded={expandedRows.has(request.id)}
                onToggle={() => onToggleRow(request.id)}
                onDownloadData={onDownloadData}
                onRetryRequest={onRetryRequest}
                canRetry={canRequeue}
              />
            ))}
          </tbody>
        </table>
      </div>

      {requests.length === 0 && (
        <div className="px-6 py-12 text-center">
          <svg className="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-slate-600 font-medium">No requests found</p>
          <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default RequestsTable;
