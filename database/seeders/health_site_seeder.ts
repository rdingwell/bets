import HealthSite from '#models/health_site'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    await HealthSite.updateOrCreate(
      { slug: 'demo-hospital' },
      { name: 'Demo Hospital', slug: 'demo-hospital', baseUrl: null, isActive: true }
    )
  }
}
