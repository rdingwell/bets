import type { FC } from 'react'

type Props = {
  resource: any
  onClose: () => void
}

const RawFhirModal: FC<Props> = ({ resource, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
        <div className="text-sm font-semibold text-slate-900">Raw FHIR JSON</div>
        <button
          type="button"
          className="min-h-[2.25rem] px-3 py-2 bg-white border border-slate-200 rounded-xl text-[13px] font-medium hover:bg-slate-50 shadow-sm"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <pre className="p-5 text-xs overflow-auto max-h-[75vh]">
        {resource ? JSON.stringify(resource, null, 2) : 'null'}
      </pre>
    </div>
  </div>
)

export default RawFhirModal
