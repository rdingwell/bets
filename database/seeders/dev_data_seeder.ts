import DataRequestBatch from '#models/data_request_batch'
import HealthSite from '#models/health_site'
import PatientDataRequest from '#models/patient_data_request'
import User from '#models/user'
import type { PatientDataRequestResultJson } from '#types/patient_data_request_result'
import hash from '@adonisjs/core/services/hash'
import logger from '@adonisjs/core/services/logger'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { DateTime } from 'luxon'

const DEV_SOURCE = 'dev_seed'
const DEV_EMAIL = 'dev@example.com'
const DEV_PASSWORD = 'password'

/**
 * Local-only sample data: health sites, canonical dev user, and patient requests for **every**
 * `requester` (so the dashboard is not empty when you log in as a non-dev account).
 *
 * Admins see all requests; requesters only see `user_id = theirs`, so we seed each requester.
 *
 * Run: `NODE_ENV=development node ace db:seed --files database/seeders/dev_data_seeder`
 * (Seeder is skipped when `NODE_ENV` is not `development`.)
 */
export default class extends BaseSeeder {
  static environment = ['development']

  async run() {
    const site = await HealthSite.updateOrCreate(
      { slug: 'demo-hospital' },
      { name: 'Demo Hospital', slug: 'demo-hospital', baseUrl: null, isActive: true }
    )

    await HealthSite.updateOrCreate(
      { slug: 'city-medical' },
      { name: 'City Medical Center', slug: 'city-medical', baseUrl: null, isActive: true }
    )

    const password = await hash.make(DEV_PASSWORD)
    const devUser = await User.updateOrCreate(
      { email: DEV_EMAIL },
      { fullName: 'Dev Requester', password, role: 'requester' }
    )

    const requesters = await User.query().where('role', 'requester')
    const targets = requesters.length > 0 ? requesters : [devUser]

    const periodStart = DateTime.fromISO('2024-01-01')
    const periodEnd = DateTime.fromISO('2024-03-31')

    const completedJson: PatientDataRequestResultJson = {
      stub: true,
      patientIdAtSite: 'PT-DEV-001',
      period: {
        start: periodStart.toISODate() ?? undefined,
        end: periodEnd.toISODate() ?? undefined,
      },
      resourceCounts: {
        encounters: 12,
        observations: 45,
        medications: 15,
        procedures: 6,
      },
    }

    for (const user of targets) {
      await this.clearPreviousDevSeed(user.id)

      const batch = await DataRequestBatch.create({
        userId: user.id,
        healthSiteId: site.id,
        source: DEV_SOURCE,
      })

      await PatientDataRequest.createMany([
        {
          batchId: batch.id,
          userId: user.id,
          healthSiteId: site.id,
          patientIdAtSite: 'PT-DEV-001',
          periodStart,
          periodEnd,
          status: 'queued',
          errorMessage: null,
          resultJson: null,
          fhirPatientResourceId: null,
          resultReference: null,
          bullmqJobId: null,
        },
        {
          batchId: batch.id,
          userId: user.id,
          healthSiteId: site.id,
          patientIdAtSite: 'PT-DEV-002',
          periodStart,
          periodEnd,
          status: 'running',
          errorMessage: null,
          resultJson: null,
          fhirPatientResourceId: 'fhir-patient-pt-002',
          resultReference: null,
          bullmqJobId: null,
        },
        {
          batchId: batch.id,
          userId: user.id,
          healthSiteId: site.id,
          patientIdAtSite: 'PT-DEV-001',
          periodStart,
          periodEnd,
          status: 'completed',
          errorMessage: null,
          resultJson: completedJson,
          fhirPatientResourceId: 'fhir-patient-pt-001',
          resultReference: null,
          bullmqJobId: null,
        },
        {
          batchId: batch.id,
          userId: user.id,
          healthSiteId: site.id,
          patientIdAtSite: 'PT-DEV-003',
          periodStart,
          periodEnd,
          status: 'failed',
          errorMessage: 'Simulated failure for dev seed',
          resultJson: { error: { message: 'Simulated failure for dev seed', code: 'DEV_FAIL' } },
          fhirPatientResourceId: null,
          resultReference: null,
          bullmqJobId: null,
        },
      ])
    }

    const emails = targets.map((u) => u.email).join(', ')
    logger.info(
      `Dev seed OK — ${targets.length} requester(s): ${emails}. Example login: ${DEV_EMAIL} / ${DEV_PASSWORD}`
    )
  }

  async clearPreviousDevSeed(userId: number) {
    const oldBatches = await DataRequestBatch.query()
      .where('userId', userId)
      .where('source', DEV_SOURCE)
    for (const b of oldBatches) {
      await PatientDataRequest.query().where('batchId', b.id).delete()
      await b.delete()
    }
  }
}
