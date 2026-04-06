import React from 'react';
import { useStatusUtils } from './useRequestSorting';

const StatusBadge = ({ status }) => {
  const { getStatusColor, getStatusIcon } = useStatusUtils();

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium ${getStatusColor(status)}`}>
      {getStatusIcon(status)}
      <span className="capitalize">{status}</span>
    </div>
  );
};

export default StatusBadge;
