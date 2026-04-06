import React from 'react';

const ActionsBar = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onNewRequest,
  canCreate = true,
  onCsvFileSelected,
}) => {
  return (
    <div className="flex flex-col gap-7 xl:flex-row xl:items-stretch xl:justify-between xl:gap-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:flex-1 min-w-0 sm:gap-5">
        <div className="relative flex-1 min-w-0 sm:min-w-[min(100%,22rem)] lg:min-w-[26rem]">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-[1.125rem] h-[1.125rem] text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by request ID, site, or patient ID..."
            className="w-full min-h-[3rem] pl-12 pr-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] leading-normal text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
          />
        </div>
        
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="w-full sm:w-auto min-h-[3rem] min-w-[12rem] px-4 py-3.5 bg-white border border-slate-200/90 rounded-xl text-[15px] text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 appearance-none pr-10 cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="queued">Queued</option>
          <option value="processing">Processing</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {canCreate && (
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          {typeof onCsvFileSelected === 'function' && (
            <label className="min-h-[3rem] px-5 py-3 bg-white border border-slate-200/90 rounded-xl text-[15px] font-medium hover:bg-slate-50 cursor-pointer transition-colors duration-200 inline-flex items-center gap-2.5 shadow-sm">
              <svg className="w-[1.125rem] h-[1.125rem] text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onCsvFileSelected(file);
                  e.currentTarget.value = '';
                }}
              />
            </label>
          )}

          <button
            type="button"
            onClick={onNewRequest}
            className="min-h-[3rem] px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-[15px] font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/30 inline-flex items-center justify-center gap-2.5"
          >
            <svg className="w-[1.125rem] h-[1.125rem]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            New Request
          </button>
        </div>
      )}
    </div>
  );
};

export default ActionsBar;
