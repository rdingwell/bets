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
    countsByResourceType: { resourceType: string; count: number }[]
    downloadUrl?: string | null
  } | null
  error: {
    code: string
    message: string
    timestamp: string
    stack?: string
    retryable: boolean
  } | null
  /** Numeric DB id for router actions (not shown in UI). */
  _dbId: number
}

function buildCompletedDetails(
  req: ApiPatientRequestRow
): NonNullable<HcPatientRequestRow['details']> {
  const rj =
    req.resultJson !== null && typeof req.resultJson === 'object' && !Array.isArray(req.resultJson)
      ? (req.resultJson as { countsByResourceType?: Record<string, unknown> })
      : null

  const raw = rj?.countsByResourceType
  const counts: { resourceType: string; count: number }[] = []
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        counts.push({ resourceType: k, count: v })
      }
    }
  }

  // Required: alphabetical order by resourceType
  counts.sort((a, b) => a.resourceType.localeCompare(b.resourceType))

  return { countsByResourceType: counts, downloadUrl: req.resultReference }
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

  const rj =
    req.resultJson !== null && typeof req.resultJson === 'object' && !Array.isArray(req.resultJson)
      ? (req.resultJson as { totalCount?: unknown; error?: any })
      : null

  const totalCount = rj?.totalCount

  const details = status === 'completed' ? buildCompletedDetails(req) : null

  const structuredError = rj?.error && typeof rj.error === 'object' ? (rj.error as any) : null

  const error =
    status === 'failed'
      ? {
          code: typeof structuredError?.code === 'string' ? structuredError.code : 'FAILED',
          message:
            typeof structuredError?.message === 'string'
              ? structuredError.message
              : req.errorMessage || 'Unknown error',
          timestamp: typeof structuredError?.timestamp === 'string' ? structuredError.timestamp : '',
          stack: typeof structuredError?.stack === 'string' ? structuredError.stack : undefined,
          retryable: canRequeue,
        }
      : null

  const recordCount = status === 'completed' ? (typeof totalCount === 'number' ? totalCount : 0) : null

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
