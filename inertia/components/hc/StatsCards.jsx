import React, { useMemo } from 'react';

const StatsCards = ({ requests }) => {
  const stats = useMemo(() => [
    { 
      label: 'Total Requests', 
      value: requests.length, 
      color: 'from-blue-500 to-blue-600' 
    },
    { 
      label: 'Completed', 
      value: requests.filter(r => r.status === 'completed').length, 
      color: 'from-emerald-500 to-emerald-600' 
    },
    { 
      label: 'Processing', 
      value: requests.filter(r => r.status === 'processing').length, 
      color: 'from-amber-500 to-amber-600' 
    },
    { 
      label: 'Failed', 
      value: requests.filter(r => r.status === 'failed').length, 
      color: 'from-red-500 to-red-600' 
    }
  ], [requests]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
      {stats.map((stat, idx) => (
        <div 
          key={idx} 
          className="bg-white rounded-2xl p-7 lg:p-8 min-h-[7.25rem] lg:min-h-[7.75rem] border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-center"
        >
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-4">{stat.label}</div>
          <div className={`text-4xl lg:text-[2.75rem] lg:leading-none font-bold tabular-nums bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
