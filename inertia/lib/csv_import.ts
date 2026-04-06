import Papa from 'papaparse'

export type CsvImportError = { row: number; message: string }

export type CsvPatientRow = {
  healthSiteSlug: string
  patientIdAtSite: string
  periodStart: string
  periodEnd: string
}

export type BulkCreatePayload = {
  healthSiteId: number
  patients: Array<{ patientIdAtSite: string; periodStart: string; periodEnd: string }>
}

function normalizeHeader(cell: unknown) {
  return String(cell ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
}

const EXPECTED_HEADER = [
  'health_site_slug',
  'patient_id_at_site',
  'period_start',
  'period_end',
] as const

const dateRe = /^\d{4}-\d{2}-\d{2}$/

export function parseRequestsCsv(
  csvText: string
): { ok: true; rows: CsvPatientRow[] } | { ok: false; errors: CsvImportError[] } {
  const parsed = Papa.parse(csvText, {
    skipEmptyLines: true,
  })

  if (parsed.errors.length) {
    return {
      ok: false,
      errors: parsed.errors.map((e: Papa.ParseError) => ({
        row: typeof e.row === 'number' ? e.row + 1 : 0,
        message: e.message,
      })),
    }
  }

  const data = parsed.data as unknown[]
  if (!Array.isArray(data) || data.length === 0) {
    return { ok: false, errors: [{ row: 0, message: 'CSV is empty' }] }
  }

  const headerRow = (data[0] as unknown[]).map(normalizeHeader)
  for (const [i, element] of EXPECTED_HEADER.entries()) {
    if (headerRow[i] !== element) {
      return {
        ok: false,
        errors: [
          {
            row: 1,
            message: `Expected column "${element}" at position ${i + 1}, got "${headerRow[i] ?? ''}"`,
          },
        ],
      }
    }
  }

  const rows: CsvPatientRow[] = []
  const errors: CsvImportError[] = []

  for (const [idx, raw] of data.slice(1).entries()) {
    const rowNum = idx + 2
    const row = raw as unknown[]

    const healthSiteSlug = String(row?.[0] ?? '').trim()
    const patientIdAtSite = String(row?.[1] ?? '').trim()
    const periodStart = String(row?.[2] ?? '').trim()
    const periodEnd = String(row?.[3] ?? '').trim()

    if (!healthSiteSlug) errors.push({ row: rowNum, message: 'health_site_slug is required' })
    if (!patientIdAtSite) errors.push({ row: rowNum, message: 'patient_id_at_site is required' })
    if (!periodStart) errors.push({ row: rowNum, message: 'period_start is required' })
    else if (!dateRe.test(periodStart))
      errors.push({ row: rowNum, message: 'period_start must be YYYY-MM-DD' })
    if (!periodEnd) errors.push({ row: rowNum, message: 'period_end is required' })
    else if (!dateRe.test(periodEnd))
      errors.push({ row: rowNum, message: 'period_end must be YYYY-MM-DD' })

    if (healthSiteSlug && patientIdAtSite && dateRe.test(periodStart) && dateRe.test(periodEnd)) {
      if (periodStart > periodEnd) {
        errors.push({ row: rowNum, message: 'period_start must be <= period_end' })
      } else {
        rows.push({ healthSiteSlug, patientIdAtSite, periodStart, periodEnd })
      }
    }
  }

  if (errors.length) return { ok: false, errors }
  return { ok: true, rows }
}

export function buildBatches(
  rows: CsvPatientRow[],
  healthSites: Array<{ id: number; slug: string }>
): { ok: true; batches: BulkCreatePayload[] } | { ok: false; errors: CsvImportError[] } {
  const bySlug = new Map(healthSites.map((s) => [s.slug, s.id]))
  const errors: CsvImportError[] = []

  for (const slug of new Set(rows.map((r) => r.healthSiteSlug))) {
    if (!bySlug.has(slug)) {
      errors.push({ row: 0, message: `Unknown or inactive site slug: ${slug}` })
    }
  }
  if (errors.length) return { ok: false, errors }

  const grouped = new Map<number, BulkCreatePayload>()
  for (const row of rows) {
    const healthSiteId = bySlug.get(row.healthSiteSlug)!
    const existing = grouped.get(healthSiteId)
    const patient = {
      patientIdAtSite: row.patientIdAtSite,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
    }
    if (existing) existing.patients.push(patient)
    else grouped.set(healthSiteId, { healthSiteId, patients: [patient] })
  }

  return { ok: true, batches: [...grouped.values()] }
}
