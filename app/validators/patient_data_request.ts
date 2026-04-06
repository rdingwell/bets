import vine from '@vinejs/vine'

export const createPatientDataRequestValidator = vine.compile(
  vine.object({
    healthSiteId: vine.number(),
    patients: vine
      .array(
        vine.object({
          patientIdAtSite: vine.string().trim().minLength(1).maxLength(255),
          periodStart: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          periodEnd: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        })
      )
      .minLength(1)
      .maxLength(500),
  })
)

export const listPatientDataRequestQueryValidator = vine.compile(
  vine.object({
    status: vine.string().optional(),
    sort: vine.enum(['created_at', 'status', 'patient_id']).optional(),
    direction: vine.enum(['asc', 'desc']).optional(),
    page: vine.number().optional(),
  })
)
