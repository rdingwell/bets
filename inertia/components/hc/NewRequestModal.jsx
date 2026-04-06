import React, { useState, useRef } from 'react';

const NewRequestModal = ({ onClose, onSubmit, healthSites }) => {
  const isLive = Array.isArray(healthSites) && healthSites.length > 0;
  const [selectedSite, setSelectedSite] = useState('');
  const [patients, setPatients] = useState([{ id: '', tempId: Date.now() }]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const fileInputRef = useRef(null);

  const healthcareSites = [
    'Memorial Hospital',
    'City Medical Center',
    'County General',
    'Regional Health Network',
    'University Medical',
    'St. Mary\'s Healthcare'
  ];

  const addPatient = () => {
    setPatients([...patients, { id: '', tempId: Date.now() + Math.random() }]);
  };

  const removePatient = (tempId) => {
    if (patients.length > 1) {
      setPatients(patients.filter(p => p.tempId !== tempId));
    }
  };

  const updatePatient = (tempId, value) => {
    setPatients(patients.map(p => p.tempId === tempId ? { ...p, id: value } : p));
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        const patientIds = lines.slice(1).map(line => {
          const cols = line.split(',');
          return cols[0]?.trim();
        }).filter(id => id);
        
        if (patientIds.length > 0) {
          setPatients(patientIds.map(id => ({ id, tempId: Date.now() + Math.random() })));
        }
      };
      reader.readAsText(file);
    }
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    const validPatients = patients.filter(p => p.id.trim());
    if (!selectedSite || validPatients.length === 0 || !startDate || !endDate) {
      alert('Please fill in all required fields');
      return;
    }

    if (isLive) {
      onSubmit({
        healthSiteId: Number(selectedSite),
        patients: validPatients.map((p) => ({
          patientIdAtSite: p.id.trim(),
          periodStart: startDate,
          periodEnd: endDate,
        })),
      });
      onClose();
      return;
    }

    onSubmit({
      site: selectedSite,
      patientIds: validPatients.map((p) => p.id.trim()),
      startDate,
      endDate,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[min(92vh,880px)] overflow-hidden flex flex-col font-sans text-slate-800 antialiased">
        {/* Modal Header */}
        <div className="px-8 sm:px-10 py-7 sm:py-8 border-b border-slate-200 flex items-start gap-4 justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">New Data Request</h2>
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
            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-8 sm:px-10 py-8 sm:py-10 space-y-8 sm:space-y-10">
          {/* Healthcare Site */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">
              Healthcare Site *
            </label>
            <select
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
            >
              <option value="">Select a healthcare site...</option>
              {isLive
                ? healthSites.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.name}
                    </option>
                  ))
                : healthcareSites.map((site) => (
                    <option key={site} value={site}>
                      {site}
                    </option>
                  ))}
            </select>
          </div>

          {/* Patient IDs */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
              <label className="block text-sm font-semibold text-slate-800">
                Patient IDs *
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 cursor-pointer transition-colors duration-200 inline-flex items-center gap-2">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload CSV
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleCSVUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={addPatient}
                  className="px-3.5 py-2 bg-blue-100 text-blue-800 rounded-xl text-sm font-medium hover:bg-blue-200 transition-colors duration-200 inline-flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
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
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-500 mt-3 leading-relaxed">
              CSV format: first column should contain patient IDs (header row optional).
            </p>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2.5">
                Start Date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2.5">
                End Date *
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-400"
              />
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200/90 rounded-xl p-5 sm:p-6">
            <div className="flex gap-4">
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm sm:text-base text-blue-950 min-w-0">
                <p className="font-semibold mb-2">Request processing</p>
                <p className="text-blue-800/95 leading-relaxed">
                  Your request will be submitted to the selected healthcare site. Processing time varies by provider and may take several minutes to hours. You&apos;ll be notified when data is available.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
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
            onClick={handleSubmit}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewRequestModal;
