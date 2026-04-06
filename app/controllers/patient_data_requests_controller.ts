import PatientDataRequest from '#models/patient_data_request'
import DataRequestBatch from '#models/data_request_batch'
import HealthSite from '#models/health_site'
import FetchPatientHealthData from '#jobs/fetch_patient_health_data'
import {
  canCreateHealthDataRequest,
  canRequeuePatientDataRequest,
  canViewPatientDataRequest,
} from '#services/request_authorization'
import { createPatientDataRequestValidator } from '#validators/patient_data_request'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type { JsonValue } from '#types/json_value'

/** SQLite / drivers may return JSON columns as strings; Inertia needs plain JSON. */
function jsonValueForInertia(value: unknown): JsonValue | null {
  if (value === null || value === undefined) {
    return null
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown
      return parsed as JsonValue
    } catch {
      return null
    }
  }
  if (typeof value === 'object') {
    return value as JsonValue
  }
  return null
}

function healthSitePayload(r: PatientDataRequest) {
  const site = r.healthSite
  if (site) {
    return { id: site.id, name: site.name, slug: site.slug }
  }
  return { id: r.healthSiteId, name: 'Unknown site', slug: 'unknown' }
}

function dispatchFetchJob(patientDataRequestId: number) {
  if (app.getEnvironment() === 'test') {
    return FetchPatientHealthData.dispatchSync({ patientDataRequestId })
  }
  return FetchPatientHealthData.dispatch({ patientDataRequestId })
}

export default class PatientDataRequestsController {
  async index({ inertia, auth, request }: HttpContext) {
    const user = auth.user!
    const status = request.input('status', '') as string
    const sort = (request.input('sort', 'created_at') as string) || 'created_at'
    const direction = (request.input('direction', 'desc') as string) === 'asc' ? 'asc' : 'desc'

    const q = PatientDataRequest.query()
      .preload('healthSite')
      .orderBy(
        sort === 'patient_id' ? 'patient_id_at_site' : sort === 'status' ? 'status' : 'created_at',
        direction
      )

    if (user.role !== 'admin') {
      q.where('user_id', user.id)
    }
    if (status) {
      q.where('status', status)
    }

    const requests = await q.limit(200)
    const healthSites = await HealthSite.query().where('is_active', true).orderBy('name', 'asc')

    return inertia.render('patient_data_requests/dashboard', {
      healthSites: healthSites.map((s) => ({ id: s.id, name: s.name, slug: s.slug })),
      requests: requests.map((r) => ({
        id: r.id,
        status: r.status,
        patientIdAtSite: r.patientIdAtSite,
        periodStart: r.periodStart.toISODate(),
        periodEnd: r.periodEnd.toISODate(),
        errorMessage: r.errorMessage,
        resultReference: r.resultReference,
        resultJson: jsonValueForInertia(r.resultJson),
        fhirPatientResourceId: r.fhirPatientResourceId,
        createdAt: r.createdAt?.toISO() ?? '',
        healthSite: healthSitePayload(r),
      })),
      filters: { status, sort, direction },
    })
  }

  async show({ inertia, auth, params, response }: HttpContext) {
    const user = auth.user!
    const patientRequest = await PatientDataRequest.query()
      .where('id', params.id)
      .preload('healthSite')
      .preload('batch')
      .first()

    if (!patientRequest || !canViewPatientDataRequest(user, patientRequest)) {
      return response.notFound()
    }

    return inertia.render('patient_data_requests/show', {
      request: {
        id: patientRequest.id,
        status: patientRequest.status,
        patientIdAtSite: patientRequest.patientIdAtSite,
        periodStart: patientRequest.periodStart.toISODate(),
        periodEnd: patientRequest.periodEnd.toISODate(),
        errorMessage: patientRequest.errorMessage,
        resultReference: patientRequest.resultReference,
        resultJson: jsonValueForInertia(patientRequest.resultJson),
        fhirPatientResourceId: patientRequest.fhirPatientResourceId,
        bullmqJobId: patientRequest.bullmqJobId,
        createdAt: patientRequest.createdAt?.toISO() ?? '',
        healthSite: healthSitePayload(patientRequest),
        batch: { id: patientRequest.batch.id, source: patientRequest.batch.source },
      },
    })
  }

  async store({ request, auth, response, session }: HttpContext) {
    const user = auth.user!
    if (!canCreateHealthDataRequest(user)) {
      session.flash('error', 'You do not have permission to create data requests.')
      return response.redirect().toRoute('patient_data_requests.index')
    }

    const data = await request.validateUsing(createPatientDataRequestValidator)
    const site = await HealthSite.find(data.healthSiteId)
    if (!site || !site.isActive) {
      session.flash('error', 'Invalid or inactive health site.')
      return response.redirect().back()
    }

    const createdIds: number[] = []

    await db.transaction(async (trx) => {
      const batch = await DataRequestBatch.create(
        {
          userId: user.id,
          healthSiteId: site.id,
          source: 'ui',
        },
        { client: trx }
      )

      for (const row of data.patients) {
        const pr = await PatientDataRequest.create(
          {
            batchId: batch.id,
            userId: user.id,
            healthSiteId: site.id,
            patientIdAtSite: row.patientIdAtSite,
            periodStart: DateTime.fromISO(row.periodStart),
            periodEnd: DateTime.fromISO(row.periodEnd),
            status: 'queued',
          },
          { client: trx }
        )
        createdIds.push(pr.id)
      }
    })

    for (const id of createdIds) {
      await dispatchFetchJob(id)
    }

    return response.redirect().toRoute('patient_data_requests.index')
  }

  async requeue({ auth, params, response }: HttpContext) {
    const user = auth.user!
    const patientRequest = await PatientDataRequest.find(params.id)
    if (!patientRequest || !canRequeuePatientDataRequest(user, patientRequest)) {
      return response.notFound()
    }

    patientRequest.status = 'queued'
    patientRequest.errorMessage = null
    patientRequest.resultJson = null
    patientRequest.fhirPatientResourceId = null
    patientRequest.resultReference = null
    await patientRequest.save()
    await dispatchFetchJob(patientRequest.id)

    return response.redirect().back()
  }
}
