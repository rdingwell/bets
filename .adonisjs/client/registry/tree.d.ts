/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  home: typeof routes['home']
  hc: {
    preview: typeof routes['hc.preview']
  }
  newAccount: {
    create: typeof routes['new_account.create']
    store: typeof routes['new_account.store']
  }
  session: {
    create: typeof routes['session.create']
    store: typeof routes['session.store']
    destroy: typeof routes['session.destroy']
  }
  patientDataRequests: {
    index: typeof routes['patient_data_requests.index']
    show: typeof routes['patient_data_requests.show']
    store: typeof routes['patient_data_requests.store']
    requeue: typeof routes['patient_data_requests.requeue']
  }
  review: {
    show: typeof routes['review.show']
  }
  analysis: {
    chat: typeof routes['analysis.chat']
    cqlTranslate: typeof routes['analysis.cql_translate']
  }
  admin: {
    dashboard: typeof routes['admin.dashboard']
    healthSites: {
      index: typeof routes['admin.health_sites.index']
      create: typeof routes['admin.health_sites.create']
      store: typeof routes['admin.health_sites.store']
      edit: typeof routes['admin.health_sites.edit']
      update: typeof routes['admin.health_sites.update']
    }
    templates: {
      index: typeof routes['admin.templates.index']
      create: typeof routes['admin.templates.create']
      store: typeof routes['admin.templates.store']
      edit: typeof routes['admin.templates.edit']
      update: typeof routes['admin.templates.update']
      destroy: typeof routes['admin.templates.destroy']
    }
    users: {
      index: typeof routes['admin.users.index']
      edit: typeof routes['admin.users.edit']
      update: typeof routes['admin.users.update']
    }
  }
}
