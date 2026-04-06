import { useMemo, useState } from 'react'
import { AlertCircle, Plus, Upload, X } from 'lucide-react'
import Papa from 'papaparse'

type Patient = { id: string; tempId: number }

export function NewRequestModal(props: {
  open: boolean
  onClose: () => void
  healthSites: Array<{ id: number; name: string }>
  onSubmit: (payload: {
    healthSiteId: number
    patients: Array<{ patientIdAtSite: string; periodStart: string; periodEnd: string }>
  }) => void
}) {
  const { open, onClose, healthSites, onSubmit } = props

  const [selectedSiteId, setSelectedSiteId] = useState<number | ''>('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [patients, setPatients] = useState<Patient[]>([{ id: '', tempId: Date.now() }])

  const canSubmit = useMemo(() => {
    const validPatients = patients.filter((p) => p.id.trim())
    return Boolean(selectedSiteId) && Boolean(startDate) && Boolean(endDate) && validPatients.length > 0
  }, [patients, selectedSiteId, startDate, endDate])

  function addPatient() {
    setPatients((prev) => [...prev, { id: '', tempId: Date.now() + Math.random() }])
  }

  function removePatient(tempId: number) {
    setPatients((prev) => (prev.length > 1 ? prev.filter((p) => p.tempId !== tempId) : prev))
  }

  function updatePatient(tempId: number, value: string) {
    setPatients((prev) => prev.map((p) => (p.tempId === tempId ? { ...p, id: value } : p)))
  }

  function handleCSVUpload(file: File) {
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = String(event.target?.result ?? '')
      const parsed = Papa.parse(text, { skipEmptyLines: true })
      const data = parsed.data as unknown[]
      if (!Array.isArray(data) || data.length === 0) return

      const lines = data
        .slice(1)
        .map((row) => (Array.isArray(row) ? String(row[0] ?? '').trim() : ''))
        .filter(Boolean)

      if (lines.length > 0) {
        setPatients(lines.map((id) => ({ id, tempId: Date.now() + Math.random() })))
      }
    }
    reader.readAsText(file)
  }

  function submit() {
    if (!canSubmit || !selectedSiteId) return
    const validPatients = patients.filter((p) => p.id.trim()).map((p) => p.id.trim())
    onSubmit({
      healthSiteId: Number(selectedSiteId),
      patients: validPatients.map((pid) => ({
        patientIdAtSite: pid,
        periodStart: startDate,
        periodEnd: endDate,
      })),
    })
    onClose()
    setSelectedSiteId('')
    setStartDate('')
    setEndDate('')
    setPatients([{ id: '', tempId: Date.now() }])
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[min(92vh,880px)] overflow-hidden flex flex-col font-sans text-slate-800 antialiased">
        <div className="px-8 sm:px-10 py-7 sm:py-8 border-b border-slate-200 flex items-start gap-4 justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              New Data Request
            </h2>
            <p className="text-base text-slate-600 mt-2 leading-relaxed max-w-xl">
              Request patient data from healthcare providers
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors duration-200 shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-8 sm:px-10 py-8 sm:py-10 space-y-8 sm:space-y-10">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">Healthcare Site *</label>
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
            >
              <option value="">Select a healthcare site...</option>
              {healthSites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
              <label className="block text-sm font-semibold text-slate-800">Patient IDs *</label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 cursor-pointer transition-colors duration-200 inline-flex items-center gap-2">
                  <Upload className="w-3.5 h-3.5" />
                  Upload CSV
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleCSVUpload(file)
                      e.currentTarget.value = ''
                    }}
                  />
                </label>
                <button
                  onClick={addPatient}
                  type="button"
                  className="px-3.5 py-2 bg-blue-100 text-blue-800 rounded-xl text-sm font-medium hover:bg-blue-200 transition-colors duration-200 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Patient
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-60 sm:max-h-72 overflow-y-auto rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 sm:p-4">
              {patients.map((patient, index) => (
                <div key={patient.tempId} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={patient.id}
                    onChange={(e) => updatePatient(patient.tempId, e.target.value)}
                    placeholder={`Patient ID ${index + 1}`}
                    className="flex-1 min-w-0 px-4 py-3 bg-white border border-slate-300 rounded-xl text-base text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
                  />
                  {patients.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePatient(patient.tempId)}
                      className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200 shrink-0"
                      aria-label="Remove patient"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-500 mt-3 leading-relaxed">
              CSV format (modal): first column should contain patient IDs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2.5">Start Date *</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2.5">End Date *</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
              />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200/90 rounded-xl p-5 sm:p-6">
            <div className="flex gap-4">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm sm:text-base text-blue-950 min-w-0">
                <p className="font-semibold mb-2">Request processing</p>
                <p className="text-blue-800/95 leading-relaxed">
                  Your request will be submitted to the selected healthcare site. Processing time varies by provider.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 sm:px-10 py-6 sm:py-7 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 shrink-0 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 text-slate-700 hover:bg-slate-200/70 rounded-xl text-sm font-medium transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-lg shadow-blue-600/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  )
}

