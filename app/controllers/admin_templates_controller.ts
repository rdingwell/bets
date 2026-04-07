import HealthSite from '#models/health_site'
import Template from '#models/template'
import { adminTemplateStoreValidator, adminTemplateUpdateValidator } from '#validators/admin'
import type { HttpContext } from '@adonisjs/core/http'

export default class AdminTemplatesController {
  async index({ inertia }: HttpContext) {
    const templates = await Template.query().orderBy('name', 'asc')
    return inertia.render('admin/templates/index', {
      templates: templates.map((t) => ({
        id: t.id,
        name: t.name,
        createdAt: t.createdAt?.toISO() ?? null,
      })),
    })
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('admin/templates/form', {
      template: null,
    })
  }

  async store({ request, response, session }: HttpContext) {
    const data = await request.validateUsing(adminTemplateStoreValidator)
    await Template.create({ name: data.name, liquid: data.liquid })
    session.flash('success', 'Template created.')
    return response.redirect().toRoute('admin.templates.index')
  }

  async edit({ inertia, params, response }: HttpContext) {
    const template = await Template.find(params.id)
    if (!template) {
      return response.notFound()
    }
    return inertia.render('admin/templates/form', {
      template: {
        id: template.id,
        name: template.name,
        liquid: template.liquid,
      },
    })
  }

  async update({ request, params, response, session }: HttpContext) {
    const template = await Template.find(params.id)
    if (!template) {
      return response.notFound()
    }
    const data = await request.validateUsing(adminTemplateUpdateValidator)
    const nameTaken = await Template.query()
      .where('name', data.name)
      .whereNot('id', template.id)
      .first()
    if (nameTaken) {
      session.flash('error', 'A template with that name already exists.')
      return response.redirect().back()
    }
    template.merge({ name: data.name, liquid: data.liquid })
    await template.save()
    session.flash('success', 'Template updated.')
    return response.redirect().toRoute('admin.templates.index')
  }

  async destroy({ params, response, session }: HttpContext) {
    const template = await Template.find(params.id)
    if (!template) {
      return response.notFound()
    }
    const inUse = await HealthSite.query().where('templateId', template.id).first()
    if (inUse) {
      session.flash('error', 'Cannot delete a template that is assigned to a health site.')
      return response.redirect().back()
    }
    await template.delete()
    session.flash('success', 'Template deleted.')
    return response.redirect().toRoute('admin.templates.index')
  }
}
