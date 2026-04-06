import { test } from '@japa/runner'
import hash from '@adonisjs/core/services/hash'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import HealthSite from '#models/health_site'
import PatientDataRequest from '#models/patient_data_request'
import DataRequestBatch from '#models/data_request_batch'
import FetchPatientHealthData from '#jobs/fetch_patient_health_data'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { DateTime } from 'luxon'

const projectRoot = fileURLToPath(new URL('../..', import.meta.url))

async function createUser(attrs: { email: string; fullName: string; role: string }) {
  const password = await hash.make('secret-secret')
  const now = new Date().toISOString()
  await db.insertQuery().table('users').insert({
    email: attrs.email,
    password,
    full_name: attrs.fullName,
    role: attrs.role,
    created_at: now,
    updated_at: now,
  })
  return User.findByOrFail('email', attrs.email)
}

test.group('Patient data requests (integration)', (group) => {
  group.setup(() => {
    execSync('node ace migration:fresh --force', {
      cwd: projectRoot,
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' },
    })
  })

  group.each.setup(async () => {
    await PatientDataRequest.query().delete()
    await DataRequestBatch.query().delete()
    await User.query().delete()
    await HealthSite.query().delete()
  })

  test('fetch job marks request completed with FHIRPath result', async ({ assert }) => {
    const user = await createUser({
      email: 'job@test.dev',
      fullName: 'Job',
      role: 'requester',
    })
    const site = await HealthSite.create({
      name: 'Demo Hospital',
      slug: 'demo-hospital',
      isActive: true,
      systemId: 'http://test.example.org/sid/patient',
      systemIdValue: 'demo-hospital',
      mrnSystemId: 'http://test.example.org/sid/mrn',
      template: '{}',
    })
    const batch = await DataRequestBatch.create({
      userId: user.id,
      healthSiteId: site.id,
      source: 'ui',
    })
    const pr = await PatientDataRequest.create({
      batchId: batch.id,
      userId: user.id,
      healthSiteId: site.id,
      patientIdAtSite: 'PID-1',
      periodStart: DateTime.fromISO('2024-01-01'),
      periodEnd: DateTime.fromISO('2024-01-31'),
      status: 'queued',
    })

    await FetchPatientHealthData.dispatchSync({ patientDataRequestId: pr.id })

    await pr.refresh()
    assert.equal(pr.status, 'completed')
    assert.isNotNull(pr.resultJson)
    assert.property(pr.resultJson, 'fhirPathBirthDate')
    assert.equal(pr.fhirPatientResourceId, 'PID-1')
  })
})
