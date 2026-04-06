export function StatsCards(props: { requests: Array<{ status: string }> }) {
  const { requests } = props
  const total = requests.length
  const completed = requests.filter((r) => r.status === 'completed').length
  const processing = requests.filter((r) => r.status === 'running' || r.status === 'processing').length
  const failed = requests.filter((r) => r.status === 'failed').length

  const stats = [
    { label: 'Total Requests', value: total, color: 'from-blue-500 to-blue-600' },
    { label: 'Completed', value: completed, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Processing', value: processing, color: 'from-amber-500 to-amber-600' },
    { label: 'Failed', value: failed, color: 'from-red-500 to-red-600' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-2xl p-7 lg:p-8 min-h-[7.25rem] lg:min-h-[7.75rem] border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-center"
        >
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-4">
            {stat.label}
          </div>
          <div
            className={`text-4xl lg:text-[2.75rem] lg:leading-none font-bold tabular-nums bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}
          >
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  )
}

