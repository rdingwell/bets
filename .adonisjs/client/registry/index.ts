/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [{"old":"/","type":0,"val":"/","end":""}],
    types: placeholder as Registry['home']['types'],
  },
  'hc.preview': {
    methods: ["GET","HEAD"],
    pattern: '/hc-preview',
    tokens: [{"old":"/hc-preview","type":0,"val":"hc-preview","end":""}],
    types: placeholder as Registry['hc.preview']['types'],
  },
  'new_account.create': {
    methods: ["GET","HEAD"],
    pattern: '/signup',
    tokens: [{"old":"/signup","type":0,"val":"signup","end":""}],
    types: placeholder as Registry['new_account.create']['types'],
  },
  'new_account.store': {
    methods: ["POST"],
    pattern: '/signup',
    tokens: [{"old":"/signup","type":0,"val":"signup","end":""}],
    types: placeholder as Registry['new_account.store']['types'],
  },
  'session.create': {
    methods: ["GET","HEAD"],
    pattern: '/login',
    tokens: [{"old":"/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['session.create']['types'],
  },
  'session.store': {
    methods: ["POST"],
    pattern: '/login',
    tokens: [{"old":"/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['session.store']['types'],
  },
  'session.destroy': {
    methods: ["POST"],
    pattern: '/logout',
    tokens: [{"old":"/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['session.destroy']['types'],
  },
  'patient_data_requests.index': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/patient-requests',
    tokens: [{"old":"/dashboard/patient-requests","type":0,"val":"dashboard","end":""},{"old":"/dashboard/patient-requests","type":0,"val":"patient-requests","end":""}],
    types: placeholder as Registry['patient_data_requests.index']['types'],
  },
  'patient_data_requests.show': {
    methods: ["GET","HEAD"],
    pattern: '/dashboard/patient-requests/:id',
    tokens: [{"old":"/dashboard/patient-requests/:id","type":0,"val":"dashboard","end":""},{"old":"/dashboard/patient-requests/:id","type":0,"val":"patient-requests","end":""},{"old":"/dashboard/patient-requests/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['patient_data_requests.show']['types'],
  },
  'patient_data_requests.store': {
    methods: ["POST"],
    pattern: '/dashboard/patient-requests',
    tokens: [{"old":"/dashboard/patient-requests","type":0,"val":"dashboard","end":""},{"old":"/dashboard/patient-requests","type":0,"val":"patient-requests","end":""}],
    types: placeholder as Registry['patient_data_requests.store']['types'],
  },
  'patient_data_requests.requeue': {
    methods: ["POST"],
    pattern: '/dashboard/patient-requests/:id/requeue',
    tokens: [{"old":"/dashboard/patient-requests/:id/requeue","type":0,"val":"dashboard","end":""},{"old":"/dashboard/patient-requests/:id/requeue","type":0,"val":"patient-requests","end":""},{"old":"/dashboard/patient-requests/:id/requeue","type":1,"val":"id","end":""},{"old":"/dashboard/patient-requests/:id/requeue","type":0,"val":"requeue","end":""}],
    types: placeholder as Registry['patient_data_requests.requeue']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
