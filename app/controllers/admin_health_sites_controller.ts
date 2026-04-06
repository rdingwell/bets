import HealthSite from '#models/health_site'
import { slugFromHealthSiteName, uniqueHealthSiteSlug } from '#lib/health_site_slug'
import { adminHealthSiteStoreValidator, adminHealthSiteUpdateValidator } from '#validators/admin'
import type { HttpContext } from '@adonisjs/core/http'

export default class AdminHealthSitesController {
  async index({ inertia }: HttpContext) {
    const sites = await HealthSite.query().orderBy('name', 'asc')
    return inertia.render('admin/health_sites/index', {
      sites: sites.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        systemId: s.systemId,
        mrnSystemId: s.mrnSystemId,
        isActive: s.isActive,
        createdAt: s.createdAt?.toISO() ?? null,
      })),
    })
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('admin/health_sites/form', {
      site: null,
    })
  }

  async store({ request, response, session }: HttpContext) {
    const data = await request.validateUsing(adminHealthSiteStoreValidator)
    const baseSlug = slugFromHealthSiteName(data.name)
    const slug = await uniqueHealthSiteSlug(baseSlug)
    await HealthSite.create({
      name: data.name,
      slug,
      systemId: data.systemId,
      systemIdValue: data.systemIdValue,
      mrnSystemId: data.mrnSystemId,
      template: data.template,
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
        systemId: site.systemId,
        systemIdValue: site.systemIdValue,
        mrnSystemId: site.mrnSystemId,
        template: site.template,
        isActive: site.isActive,
      },
    })
  }

  async update({ request, params, response, session }: HttpContext) {
    const site = await HealthSite.find(params.id)
    if (!site) {
      return response.notFound()
    }
    const data = await request.validateUsing(adminHealthSiteUpdateValidator)
    const baseSlug = slugFromHealthSiteName(data.name)
    const slug = await uniqueHealthSiteSlug(baseSlug, site.id)
    site.merge({
      name: data.name,
      slug,
      systemId: data.systemId,
      systemIdValue: data.systemIdValue,
      mrnSystemId: data.mrnSystemId,
      template: data.template,
      isActive: data.isActive,
    })
    await site.save()
    session.flash('success', 'Health site updated.')
    return response.redirect().toRoute('admin.health_sites.index')
  }
}
