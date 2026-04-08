import React from 'react';
import { Link } from '@inertiajs/react'

const RequestDetails = ({ request, onDownloadData, onRetryRequest, canRetry }) => {
  const showRetry = request.error?.retryable && canRetry !== false;
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Completed Request Details */}
      {request.status === 'completed' && request.details && (
        <>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-4">Retrieved Data Summary</h3>
              {Array.isArray(request.details.countsByResourceType) && request.details.countsByResourceType.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                  {request.details.countsByResourceType.map((row) => (
                    <div
                      key={row.resourceType}
                      className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200"
                    >
                      <div className="text-xs font-medium text-slate-600 mb-1">{row.resourceType}</div>
                      <div className="text-2xl font-bold text-slate-900">{row.count}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-slate-600">No resource counts available.</div>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href={`/review/${request._dbId}`}
                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
                onClick={(e) => e.stopPropagation?.()}
              >
                Review
              </Link>
              <button
                type="button"
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
                onClick={() => onDownloadData?.(request)}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Data
              </button>
            </div>
          </div>
          
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-emerald-900">Request Completed Successfully</p>
                <p className="text-sm text-emerald-700 mt-1">
                  Total of {request.recordCount} FHIR resources retrieved and ready for download.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Failed Request Details */}
      {request.status === 'failed' && request.error && (
        <>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Error Details</h3>
          
          <div className="bg-red-50 border border-red-200 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-red-900">Request Failed</p>
                  <span className="text-xs font-mono text-red-700 bg-red-100 px-2 py-1 rounded">
                    {request.error.code}
                  </span>
                </div>
                <p className="text-sm text-red-800 mb-2">{request.error.message}</p>
                <p className="text-xs text-red-600">Failed at: {request.error.timestamp}</p>
                {request.error.stack ? (
                  <details className="mt-3">
                    <summary className="text-xs text-red-700 underline cursor-pointer">Stacktrace</summary>
                    <pre className="mt-2 text-xs whitespace-pre-wrap text-red-900 bg-red-100/60 border border-red-200 rounded-lg p-3 overflow-x-auto">
                      {request.error.stack}
                    </pre>
                  </details>
                ) : null}
              </div>
            </div>
          </div>

          {showRetry && (
            <div className="flex gap-2">
              <button
                type="button"
                className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
                onClick={() => onRetryRequest?.(request)}
              >
                Retry Request
              </button>
              <button type="button" className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors">
                Update Credentials
              </button>
            </div>
          )}
        </>
      )}

      {/* Processing Request */}
      {request.status === 'processing' && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-900">Processing Request</p>
              <p className="text-sm text-blue-700 mt-1">
                Your request is being processed by {request.site}. This may take several minutes depending on the amount of data.
              </p>
              <div className="mt-3">
                <div className="flex items-center gap-2 text-xs text-blue-600">
                  <div className="flex-1 bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '45%' }}></div>
                  </div>
                  <span className="font-medium">Retrieving data...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pending Request */}
      {request.status === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-amber-900">Request Queued</p>
              <p className="text-sm text-amber-700 mt-1">
                Your request is in the queue and will be processed shortly.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestDetails;
