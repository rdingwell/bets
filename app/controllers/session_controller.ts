import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'

export default class SessionController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/login', {})
  }

  async store({ request, auth, response, session }: HttpContext) {
    const email = String(request.input('email') ?? '')
      .trim()
      .toLowerCase()
    const password = String(request.input('password') ?? '')

    try {
      logger.debug({ email }, 'Login attempt')
      const user = await User.verifyCredentials(email, password)
      logger.info({ userId: user.id, email: user.email }, 'Login success')
      await auth.use('web').login(user)
      response.redirect().toRoute('patient_data_requests.index')
    } catch (error) {
      if (app.inDev) {
        try {
          const existing = await User.findForAuth(['email'], email)
          const passwordOk = existing ? await existing.verifyPassword(password) : null
          logger.debug(
            { email, userFound: Boolean(existing), passwordOk, userId: existing?.id },
            'Login debug'
          )
        } catch (debugError) {
          logger.debug(
            {
              email,
              debugError:
                debugError instanceof Error
                  ? { name: debugError.name, message: debugError.message }
                  : { value: String(debugError) },
            },
            'Login debug failed'
          )
        }
      }

      logger.warn(
        {
          email,
          error: error instanceof Error ? { name: error.name, message: error.message } : { value: String(error) },
        },
        'Login failed'
      )
      session.flash('error', 'Invalid credentials')
      response.redirect().toRoute('session.create')
    }
  }

  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    response.redirect().toRoute('session.create')
  }
}
