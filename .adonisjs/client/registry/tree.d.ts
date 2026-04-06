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
}
