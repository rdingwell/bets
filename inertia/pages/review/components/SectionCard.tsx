import { type FC, type ReactNode } from 'react'

type Props = {
  title: string
  subtitle?: string
  count?: number
  right?: ReactNode
  children: ReactNode
}

const SectionCard: FC<Props> = ({ title, subtitle, count, right, children }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 sm:px-10 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <div className="text-lg font-bold text-slate-900">{title}</div>
              {typeof count === 'number' ? (
                <div className="text-sm text-slate-500 tabular-nums">{count}</div>
              ) : null}
            </div>
            {subtitle ? <div className="text-sm text-slate-600 mt-1.5">{subtitle}</div> : null}
          </div>
          {right ? <div className="shrink-0">{right}</div> : null}
        </div>
      </div>

      <div className="p-6 sm:p-10">{children}</div>
    </div>
  )
}

export default SectionCard

