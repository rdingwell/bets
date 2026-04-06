import {
  canCreateHealthDataRequest,
  canRequeuePatientDataRequest,
  canViewPatientDataRequest,
} from '#services/request_authorization'
import { test } from '@japa/runner'

function user(partial: { id: number; role: string }) {
  return partial as import('#models/user').default
}

function request(partial: { id: number; userId: number }) {
  return partial as import('#models/patient_data_request').default
}

test.group('request authorization', () => {
  test('admin can view any request', ({ assert }) => {
    const u = user({ id: 1, role: 'admin' })
    const r = request({ id: 10, userId: 99 })
    assert.isTrue(canViewPatientDataRequest(u, r))
  })

  test('requester can only view own', ({ assert }) => {
    const u = user({ id: 2, role: 'requester' })
    assert.isTrue(canViewPatientDataRequest(u, request({ id: 1, userId: 2 })))
    assert.isFalse(canViewPatientDataRequest(u, request({ id: 1, userId: 3 })))
  })

  test('viewer cannot create', ({ assert }) => {
    assert.isFalse(canCreateHealthDataRequest(user({ id: 1, role: 'viewer' })))
    assert.isTrue(canCreateHealthDataRequest(user({ id: 1, role: 'requester' })))
  })

  test('requeue requires view + requester or admin', ({ assert }) => {
    const viewer = user({ id: 1, role: 'viewer' })
    const req = request({ id: 1, userId: 1 })
    assert.isFalse(canRequeuePatientDataRequest(viewer, req))

    const requester = user({ id: 1, role: 'requester' })
    assert.isTrue(canRequeuePatientDataRequest(requester, req))
  })
})
