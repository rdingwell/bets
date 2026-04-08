import { type FC } from 'react'

type Props = {
  name: string
  dob?: string
  gender?: string
  onRawPatient?: () => void
  hasPatient?: boolean
}

const PatientBanner: FC<Props> = ({ name, dob, gender, onRawPatient, hasPatient }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 sm:px-10 py-7 sm:py-8 border-b border-slate-200 bg-white">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-sans">Patient</h2>
        <p className="text-sm sm:text-[15px] text-slate-600 mt-2.5 leading-relaxed max-w-3xl font-sans">
          Snapshot and clinician-friendly review.
        </p>
      </div>
      <div className="p-6 sm:p-10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="text-base font-semibold text-slate-900 truncate">{name}</div>
            <div className="text-sm text-slate-600 mt-2">
              DOB: {dob ?? '—'} · Gender: {gender ?? '—'}
            </div>
          </div>
          <button
            type="button"
            className="min-h-[3rem] px-5 py-3 bg-white border border-slate-200/90 rounded-xl text-[15px] font-medium hover:bg-slate-50 transition-colors duration-200 inline-flex items-center gap-2.5 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={onRawPatient}
            disabled={!hasPatient}
          >
            Raw Patient
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatientBanner

