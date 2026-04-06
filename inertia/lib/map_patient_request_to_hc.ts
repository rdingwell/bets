/** Maps API patient request rows to the shape expected by `hc/*` table + details. */

import type { JsonValue } from '~/types/json_value'

export type ApiPatientRequestRow = {
  id: number
  status: string
  patientIdAtSite: string
  periodStart: string | null
  periodEnd: string | null
  errorMessage: string | null
  resultReference: string | null
  /** Structured summary (counts, stub metadata, errors, etc.) — not raw FHIR. */
  resultJson: JsonValue | null
  fhirPatientResourceId: string | null
  createdAt: string
  healthSite: { id: number; name: string; slug: string }
}

export type HcPatientRequestRow = {
  id: string
  batchId: string
  site: string
  patientId: string
  startDate: string | null
  endDate: string | null
  requestedBy: string
  requestedAt: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  recordCount: number | null
  details: {
    encounters: string | number
    observations: string | number
    medications: string | number
    procedures: string | number
    downloadUrl?: string | null
  } | null
  error: {
    code: string
    message: string
    timestamp: string
    retryable: boolean
  } | null
  /** Numeric DB id for router actions (not shown in UI). */
  _dbId: number
}

function formatResourceCount(value: unknown): string | number {
  if (typeof value === 'number') return value
  return '—'
}

function buildCompletedDetails(
  req: ApiPatientRequestRow
): NonNullable<HcPatientRequestRow['details']> {
  const rj =
    req.resultJson !== null && typeof req.resultJson === 'object' && !Array.isArray(req.resultJson)
      ? (req.resultJson as { resourceCounts?: Record<string, unknown> })
      : null
  const rc = rj?.resourceCounts
  if (rc) {
    return {
      encounters: formatResourceCount(rc.encounters),
      observations: formatResourceCount(rc.observations),
      medications: formatResourceCount(rc.medications),
      procedures: formatResourceCount(rc.procedures),
      downloadUrl: req.resultReference,
    }
  }
  return {
    encounters: '—',
    observations: '—',
    medications: '—',
    procedures: '—',
    downloadUrl: req.resultReference,
  }
}

function mapStatus(s: string): HcPatientRequestRow['status'] {
  if (s === 'completed' || s === 'failed') return s
  if (s === 'running' || s === 'processing') return 'processing'
  return 'pending'
}

export function mapApiPatientRequestToHc(
  req: ApiPatientRequestRow,
  requestedBy: string,
  canRequeue: boolean
): HcPatientRequestRow {
  const status = mapStatus(req.status)
  /** ISO string so `useRequestSorting` / `Date` sorting is reliable; RequestRow formats for display. */
  const requestedAt = req.createdAt || ''

  const details = status === 'completed' ? buildCompletedDetails(req) : null

  const error =
    status === 'failed'
      ? {
          code: 'FAILED',
          message: req.errorMessage || 'Unknown error',
          timestamp: '',
          retryable: canRequeue,
        }
      : null

  const recordCount = status === 'completed' ? 1 : null

  return {
    id: `REQ-${String(req.id).padStart(6, '0')}`,
    batchId: `SITE-${req.healthSite.slug}`,
    site: req.healthSite.name,
    patientId: req.patientIdAtSite,
    startDate: req.periodStart,
    endDate: req.periodEnd,
    requestedBy,
    requestedAt,
    status,
    recordCount,
    details,
    error,
    _dbId: req.id,
  }
}
