import HealthSite from '#models/health_site'
import Template from '#models/template'
import { slugFromHealthSiteName, uniqueHealthSiteSlug } from '#lib/health_site_slug'
import { adminHealthSiteStoreValidator, adminHealthSiteUpdateValidator } from '#validators/admin'
import type { HttpContext } from '@adonisjs/core/http'

function parseConfigurationJson(raw: string): string | null {
  try {
    const parsed = JSON.parse(raw)
    return JSON.stringify(parsed)
  } catch {
    return null
  }
}

export default class AdminHealthSitesController {
  private async templateOptions() {
    const rows = await Template.query().orderBy('name', 'asc')
    return rows.map((t) => ({ id: t.id, name: t.name }))
  }

  async index({ inertia }: HttpContext) {
    const sites = await HealthSite.query().preload('template').orderBy('name', 'asc')
    return inertia.render('admin/health_sites/index', {
      sites: sites.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        templateName: s.template?.name ?? '—',
        isActive: s.isActive,
        createdAt: s.createdAt?.toISO() ?? null,
      })),
    })
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('admin/health_sites/form', {
      site: null,
      templates: await this.templateOptions(),
    })
  }

  async store({ request, response, session }: HttpContext) {
    const data = await request.validateUsing(adminHealthSiteStoreValidator)
    const normalized = parseConfigurationJson(data.configuration)
    if (normalized === null) {
      session.flash('error', 'Configuration must be valid JSON.')
      return response.redirect().back()
    }
    const tpl = await Template.find(data.templateId)
    if (!tpl) {
      session.flash('error', 'Choose a valid template.')
      return response.redirect().back()
    }
    const baseSlug = slugFromHealthSiteName(data.name)
    const slug = await uniqueHealthSiteSlug(baseSlug)
    await HealthSite.create({
      name: data.name,
      slug,
      templateId: data.templateId,
      configuration: normalized,
      isActive: data.isActive,
    })
    session.flash('success', 'Health site created.')
    return response.redirect().toRoute('admin.health_sites.index')
  }

  async edit({ inertia, params, response }: HttpContext) {
    const site = await HealthSite.find(params.id)
    if (!site) {
      return response.notFound()
    }
    return inertia.render('admin/health_sites/form', {
      site: {
        id: site.id,
        name: site.name,
        slug: site.slug,
        templateId: site.templateId ?? 0,
        configuration: site.configuration,
        isActive: site.isActive,
      },
      templates: await this.templateOptions(),
    })
  }

  async update({ request, params, response, session }: HttpContext) {
    const site = await HealthSite.find(params.id)
    if (!site) {
      return response.notFound()
    }
    const data = await request.validateUsing(adminHealthSiteUpdateValidator)
    const normalized = parseConfigurationJson(data.configuration)
    if (normalized === null) {
      session.flash('error', 'Configuration must be valid JSON.')
      return response.redirect().back()
    }
    const tpl = await Template.find(data.templateId)
    if (!tpl) {
      session.flash('error', 'Choose a valid template.')
      return response.redirect().back()
    }
    const baseSlug = slugFromHealthSiteName(data.name)
    const slug = await uniqueHealthSiteSlug(baseSlug, site.id)
    site.merge({
      name: data.name,
      slug,
      templateId: data.templateId,
      configuration: normalized,
      isActive: data.isActive,
    })
    await site.save()
    session.flash('success', 'Health site updated.')
    return response.redirect().toRoute('admin.health_sites.index')
  }
}
