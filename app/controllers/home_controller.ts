import type { HttpContext } from '@adonisjs/core/http'

export default class HomeController {
  /**
   * Public landing for guests; authenticated users go straight to the patient-requests dashboard.
   */
  async index({ auth, inertia, response }: HttpContext) {
    if (await auth.use('web').check()) {
      return response.redirect().toRoute('patient_data_requests.index')
    }
    return inertia.render('home', {})
  }
}
