/**
 * Shape stored in `patient_data_requests.result_json` (not full FHIR resources).
 * Extend with domain-specific keys as needed; unknown keys are allowed.
 */
export type PatientDataRequestResultJson = {
  stub?: boolean
  /** Your internal / site-specific patient identifier (not necessarily the FHIR id). */
  patientIdAtSite?: string
  fhirPathBirthDate?: unknown
  period?: { start?: string; end?: string }
  resourceCounts?: {
    encounters?: number | null
    observations?: number | null
    medications?: number | null
    procedures?: number | null
  }
  error?: { message?: string; code?: string }
}
