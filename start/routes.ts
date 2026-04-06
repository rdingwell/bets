/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

router.get('/', [controllers.Home, 'index']).as('home')
router.on('/hc-preview').renderInertia('hc/preview', {}).as('hc.preview')

router
  .group(() => {
    router.get('signup', [controllers.NewAccount, 'create'])
    router.post('signup', [controllers.NewAccount, 'store'])

    router.get('login', [controllers.Session, 'create'])
    router.post('login', [controllers.Session, 'store'])
  })
  .use(middleware.guest())

router
  .group(() => {
    router.post('logout', [controllers.Session, 'destroy'])

    router
      .get('dashboard/patient-requests', [controllers.PatientDataRequests, 'index'])
      .as('patient_data_requests.index')
    router
      .get('dashboard/patient-requests/:id', [controllers.PatientDataRequests, 'show'])
      .as('patient_data_requests.show')
    router
      .post('dashboard/patient-requests', [controllers.PatientDataRequests, 'store'])
      .as('patient_data_requests.store')
    router
      .post('dashboard/patient-requests/:id/requeue', [controllers.PatientDataRequests, 'requeue'])
      .as('patient_data_requests.requeue')
  })
  .use(middleware.auth())
