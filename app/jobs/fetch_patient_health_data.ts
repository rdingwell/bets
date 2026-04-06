import { Job } from 'adonisjs-jobs'
import PatientDataRequest from '#models/patient_data_request'
import HealthDataFetchService from '#services/health_data_fetch_service'

export type FetchPatientHealthDataPayload = {
  patientDataRequestId: number
}

export default class FetchPatientHealthData extends Job {
  async handle(payload: FetchPatientHealthDataPayload) {
    const request = await PatientDataRequest.find(payload.patientDataRequestId)
    if (!request) {
      this.logger.warn({ id: payload.patientDataRequestId }, 'PatientDataRequest not found')
      return
    }

    request.status = 'running'
    request.errorMessage = null
    request.resultJson = null
    request.fhirPatientResourceId = null
    request.resultReference = null
    await request.save()

    try {
      const service = new HealthDataFetchService()
      const { resultJson, fhirPatientResourceId } = await service.process(request)
      request.status = 'completed'
      request.resultJson = resultJson
      request.fhirPatientResourceId = fhirPatientResourceId
      await request.save()
    } catch (error) {
      request.status = 'failed'
      request.errorMessage = error instanceof Error ? error.message : 'Unknown error'
      request.resultJson = {
        error: { message: request.errorMessage },
      }
      await request.save()
      throw error
    }
  }
}
