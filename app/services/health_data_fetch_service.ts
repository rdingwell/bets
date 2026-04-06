import fhirpath from 'fhirpath'
// Subpath typings are not published; runtime resolves via package "fhir-context".
import fhirR4 from 'fhirpath/fhir-context/r4/index.js'
import type PatientDataRequest from '#models/patient_data_request'

/**
 * Placeholder fetch + FHIRPath validation. Replace with real health-site + FHIR server integration.
 */
export default class HealthDataFetchService {
  /**
   * Minimal Patient resource for exercising FHIRPath in the worker.
   */
  static buildStubBundle(request: PatientDataRequest) {
    return {
      resourceType: 'Bundle',
      type: 'collection',
      entry: [
        {
          resource: {
            resourceType: 'Patient',
            id: request.patientIdAtSite,
            birthDate: '1990-04-01',
          },
        },
      ],
    }
  }

  async process(request: PatientDataRequest): Promise<{ resultReference: string }> {
    const bundle = HealthDataFetchService.buildStubBundle(request)
    const patient = (bundle as { entry: { resource: unknown }[] }).entry[0]!.resource
    const birthDates = fhirpath.evaluate(patient, 'birthDate', undefined, fhirR4) as unknown[]
    const first = birthDates[0]
    const ref = {
      stub: true,
      patientIdAtSite: request.patientIdAtSite,
      period: {
        start: request.periodStart.toISODate(),
        end: request.periodEnd.toISODate(),
      },
      fhirPathBirthDate: first ?? null,
    }
    return { resultReference: JSON.stringify(ref) }
  }
}
