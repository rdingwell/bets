import React from 'react';
import StatusBadge from './StatusBadge';
import RequestDetails from './RequestDetails';

function formatRequestedAt(value) {
  if (!value) return '';
  const t = Date.parse(value);
  if (!Number.isNaN(t)) {
    return new Date(t).toLocaleString(undefined, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return value;
}

const RequestRow = ({ request, isExpanded, onToggle, onDownloadData, onRetryRequest, canRetry }) => {
  return (
    <>
      {/* Main Row */}
      <tr 
        className="hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
        onClick={onToggle}
      >
        <td className="px-5 sm:px-8 py-6 align-top">
          <button
            type="button"
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 -m-1 rounded-md hover:bg-slate-100/80"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
          >
            {isExpanded ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            )}
          </button>
        </td>
        
        <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div>
              <div className="text-sm font-mono font-medium text-slate-900">{request.id}</div>
              <div className="text-xs text-slate-500 font-mono">{request.batchId}</div>
            </div>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{formatRequestedAt(request.requestedAt)}</div>
        </td>
        
        <td className="px-5 sm:px-8 py-6 align-top">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="text-sm text-slate-900 leading-snug">{request.site}</span>
          </div>
        </td>
        
        <td className="px-5 sm:px-8 py-6 align-top">
          <span className="inline-flex items-center px-4 py-1.5 rounded-lg text-sm font-mono bg-blue-50 text-blue-700 border border-blue-200/90">
            {request.patientId}
          </span>
        </td>
        
        <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
          <div className="flex items-center gap-1 text-sm text-slate-700">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">{request.startDate}</span>
            <span className="text-slate-400">→</span>
            <span className="text-xs">{request.endDate}</span>
          </div>
        </td>
        
        <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-sm text-slate-700">{request.requestedBy}</span>
          </div>
        </td>
        
        <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top">
          <StatusBadge status={request.status} />
        </td>
        
        <td className="px-5 sm:px-8 py-6 whitespace-nowrap align-top text-right">
          {request.recordCount !== null ? (
            <span className="text-sm font-medium text-slate-900 tabular-nums">{request.recordCount} records</span>
          ) : (
            <span className="text-sm text-slate-400 tabular-nums">—</span>
          )}
        </td>
      </tr>

      {/* Expanded Detail Row */}
      {isExpanded && (
        <tr className="bg-slate-50/90">
          <td colSpan="8" className="px-6 sm:px-10 py-10 sm:py-12">
            <div className="ml-0 sm:ml-4 max-w-5xl">
              <RequestDetails
                request={request}
                onDownloadData={onDownloadData}
                onRetryRequest={onRetryRequest}
                canRetry={canRetry}
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

export default RequestRow;
