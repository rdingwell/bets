import HealthSite from '#models/health_site'
import Template from '#models/template'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    let tpl = await Template.query().where('name', 'Default').first()
    if (!tpl) {
      tpl = await Template.create({
        name: 'Default',
        liquid: '{% comment %} Default {% endcomment %}\n{{ "ok" }}',
      })
    }

    await HealthSite.updateOrCreate(
      { slug: 'demo-hospital' },
      {
        name: 'Demo Hospital',
        slug: 'demo-hospital',
        isActive: true,
        templateId: tpl.id,
        configuration: JSON.stringify(
          { description: 'Replace with site-specific settings' },
          null,
          2
        ),
      }
    )
  }
}
