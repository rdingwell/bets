import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Requires an authenticated user with role `admin`.
 */
export default class AdminMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const user = ctx.auth.user
    if (!user || user.role !== 'admin') {
      ctx.session.flash('error', 'You do not have access to the admin area.')
      return ctx.response.redirect().toRoute('patient_data_requests.index')
    }
    return next()
  }
}
