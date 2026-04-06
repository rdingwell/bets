import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

export function SortableHeaderCell(props: {
  label: string
  field: string
  sortField: string
  sortDirection: 'asc' | 'desc'
  onSort: (field: string) => void
  className?: string
  align?: 'left' | 'right'
}) {
  const { label, field, sortField, sortDirection, onSort, className, align = 'left' } = props
  const active = sortField === field
  const isRight = align === 'right'

  return (
    <th
      className={[
        'px-5 sm:px-8 py-5 text-xs font-medium text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100/90 transition-colors',
        isRight ? 'text-right' : 'text-left',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onSort(field)}
    >
      <div className={`flex items-center gap-2.5 ${isRight ? 'justify-end' : ''}`}>
        {label}
        {!active ? (
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
        ) : sortDirection === 'asc' ? (
          <ArrowUp className="w-3.5 h-3.5 text-blue-600" />
        ) : (
          <ArrowDown className="w-3.5 h-3.5 text-blue-600" />
        )}
      </div>
    </th>
  )
}

