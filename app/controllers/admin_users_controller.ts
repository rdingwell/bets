import User from '#models/user'
import { adminUserUpdateValidator } from '#validators/admin'
import type { HttpContext } from '@adonisjs/core/http'

export default class AdminUsersController {
  async index({ inertia }: HttpContext) {
    const users = await User.query().orderBy('email', 'asc')
    return inertia.render('admin/users/index', {
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        createdAt: u.createdAt?.toISO() ?? null,
      })),
    })
  }

  async edit({ inertia, params, response }: HttpContext) {
    const user = await User.find(params.id)
    if (!user) {
      return response.notFound()
    }
    return inertia.render('admin/users/edit', {
      editUser: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    })
  }

  async update({ request, auth, params, response, session }: HttpContext) {
    const user = await User.find(params.id)
    if (!user) {
      return response.notFound()
    }
    const data = await request.validateUsing(adminUserUpdateValidator)
    const current = auth.user!

    if (user.id === current.id && data.role !== 'admin') {
      session.flash('error', 'You cannot remove your own admin role.')
      return response.redirect().back()
    }

    if (user.role === 'admin' && data.role === 'requester') {
      const counted = await User.query().where('role', 'admin').count('* as total')
      const adminCount = Number(counted[0].$extras.total)
      if (adminCount <= 1) {
        session.flash('error', 'Cannot demote the only admin account.')
        return response.redirect().back()
      }
    }

    user.merge({
      fullName: data.fullName ?? null,
      role: data.role,
    })
    await user.save()
    session.flash('success', 'User updated.')
    return response.redirect().toRoute('admin.users.index')
  }
}
