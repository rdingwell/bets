import React from 'react';

const SortableHeader = ({ field, label, currentField, direction, onSort, align = 'left' }) => {
  const isActive = currentField === field;
  const isRight = align === 'right';

  const getSortIcon = () => {
    if (!isActive) {
      return (
        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    
    if (direction === 'asc') {
      return (
        <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
        </svg>
      );
    }
    
    return (
      <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  return (
    <th 
      className={`px-5 sm:px-8 py-5 text-xs font-medium text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100/90 transition-colors ${isRight ? 'text-right' : 'text-left'}`}
      onClick={() => onSort(field)}
    >
      <div className={`flex items-center gap-2.5 ${isRight ? 'justify-end' : ''}`}>
        {label}
        {getSortIcon()}
      </div>
    </th>
  );
};

export default SortableHeader;
