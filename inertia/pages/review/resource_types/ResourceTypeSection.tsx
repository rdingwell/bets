import { type FC, type ReactNode } from 'react'

type Props = {
  title: string
  subtitle?: string
  count: number
  right?: ReactNode
  collapsible?: boolean
  collapsed?: boolean
  onToggleCollapse?: () => void
  children: ReactNode
}

const ChevronIcon: FC<{ open: boolean }> = ({ open }) => (
  <svg
    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${open ? 'rotate-0' : '-rotate-90'}`}
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
      clipRule="evenodd"
    />
  </svg>
)

const ResourceTypeSection: FC<Props> = ({
  title,
  subtitle,
  count,
  right,
  collapsible,
  collapsed,
  onToggleCollapse,
  children,
}) => {
  const isOpen = !collapsed

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 sm:px-10 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              {collapsible ? (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="flex items-baseline gap-2 hover:text-blue-700 transition-colors group"
                >
                  <ChevronIcon open={isOpen} />
                  <span className="text-lg font-bold text-slate-900 group-hover:text-blue-700">{title}</span>
                </button>
              ) : (
                <div className="text-lg font-bold text-slate-900">{title}</div>
              )}
              <div className="text-sm text-slate-500 tabular-nums">{count}</div>
            </div>
            {subtitle && isOpen ? <div className="text-sm text-slate-600 mt-1.5">{subtitle}</div> : null}
          </div>
          {right && isOpen ? <div className="shrink-0">{right}</div> : null}
        </div>
      </div>
      {isOpen ? <div className="p-6 sm:p-10">{children}</div> : null}
    </div>
  )
}

export default ResourceTypeSection
