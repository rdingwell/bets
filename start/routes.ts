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

    router.get('login', [controllers.Session, 'create']).as('session.create')
    router.post('login', [controllers.Session, 'store']).as('session.store')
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

    router.get('review/:id', [controllers.Review, 'show']).as('review.show')

    router
      .group(() => {
        router.post('chat', [controllers.Analysis, 'chat'])
        router.post('cql-translate', [controllers.Analysis, 'cqlTranslate'])
      })
      .prefix('api/analysis')

    router
      .group(() => {
        router.get('/', [controllers.AdminDashboard, 'index']).as('admin.dashboard')

        router
          .get('health-sites', [controllers.AdminHealthSites, 'index'])
          .as('admin.health_sites.index')
        router
          .get('health-sites/create', [controllers.AdminHealthSites, 'create'])
          .as('admin.health_sites.create')
        router
          .post('health-sites', [controllers.AdminHealthSites, 'store'])
          .as('admin.health_sites.store')
        router
          .get('health-sites/:id/edit', [controllers.AdminHealthSites, 'edit'])
          .as('admin.health_sites.edit')
        router
          .put('health-sites/:id', [controllers.AdminHealthSites, 'update'])
          .as('admin.health_sites.update')

        router.get('templates', [controllers.AdminTemplates, 'index']).as('admin.templates.index')
        router
          .get('templates/create', [controllers.AdminTemplates, 'create'])
          .as('admin.templates.create')
        router.post('templates', [controllers.AdminTemplates, 'store']).as('admin.templates.store')
        router
          .get('templates/:id/edit', [controllers.AdminTemplates, 'edit'])
          .as('admin.templates.edit')
        router
          .put('templates/:id', [controllers.AdminTemplates, 'update'])
          .as('admin.templates.update')
        router
          .delete('templates/:id', [controllers.AdminTemplates, 'destroy'])
          .as('admin.templates.destroy')

        router.get('users', [controllers.AdminUsers, 'index']).as('admin.users.index')
        router.get('users/:id/edit', [controllers.AdminUsers, 'edit']).as('admin.users.edit')
        router.put('users/:id', [controllers.AdminUsers, 'update']).as('admin.users.update')
      })
      .prefix('admin')
      .use(middleware.admin())
  })
  .use(middleware.auth())
