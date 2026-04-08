import { type FC } from 'react'

type Tone = 'slate' | 'emerald' | 'amber' | 'red' | 'blue'

type Props = {
  tone?: Tone
  children: string
}

const toneClasses: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
}

const Badge: FC<Props> = ({ tone = 'slate', children }) => {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${toneClasses[tone]}`}>
      {children}
    </span>
  )
}

export default Badge

