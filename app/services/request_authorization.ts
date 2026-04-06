import type User from '#models/user'
import type PatientDataRequest from '#models/patient_data_request'

export function canCreateHealthDataRequest(user: User): boolean {
  return user.role === 'admin' || user.role === 'requester'
}

export function canViewPatientDataRequest(user: User, request: PatientDataRequest): boolean {
  if (user.role === 'admin') return true
  return request.userId === user.id
}

export function canRequeuePatientDataRequest(user: User, request: PatientDataRequest): boolean {
  if (!canViewPatientDataRequest(user, request)) return false
  return user.role === 'admin' || user.role === 'requester'
}
