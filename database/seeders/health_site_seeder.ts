import HealthSite from '#models/health_site'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    await HealthSite.updateOrCreate(
      { slug: 'demo-hospital' },
      {
        name: 'Demo Hospital',
        slug: 'demo-hospital',
        isActive: true,
        systemId: 'http://demo-hospital.example.org/fhir/sid/patient-id',
        systemIdValue: 'demo-hospital',
        mrnSystemId: 'http://demo-hospital.example.org/fhir/sid/mrn',
        template: JSON.stringify({ description: 'Replace with site-specific template' }, null, 2),
      }
    )
  }
}
