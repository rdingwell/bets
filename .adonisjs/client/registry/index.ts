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
  'review.show': {
    methods: ["GET","HEAD"],
    pattern: '/review/:id',
    tokens: [{"old":"/review/:id","type":0,"val":"review","end":""},{"old":"/review/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['review.show']['types'],
  },
  'analysis.chat': {
    methods: ["POST"],
    pattern: '/api/analysis/chat',
    tokens: [{"old":"/api/analysis/chat","type":0,"val":"api","end":""},{"old":"/api/analysis/chat","type":0,"val":"analysis","end":""},{"old":"/api/analysis/chat","type":0,"val":"chat","end":""}],
    types: placeholder as Registry['analysis.chat']['types'],
  },
  'analysis.cql_translate': {
    methods: ["POST"],
    pattern: '/api/analysis/cql-translate',
    tokens: [{"old":"/api/analysis/cql-translate","type":0,"val":"api","end":""},{"old":"/api/analysis/cql-translate","type":0,"val":"analysis","end":""},{"old":"/api/analysis/cql-translate","type":0,"val":"cql-translate","end":""}],
    types: placeholder as Registry['analysis.cql_translate']['types'],
  },
  'admin.dashboard': {
    methods: ["GET","HEAD"],
    pattern: '/admin',
    tokens: [{"old":"/admin","type":0,"val":"admin","end":""}],
    types: placeholder as Registry['admin.dashboard']['types'],
  },
  'admin.health_sites.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/health-sites',
    tokens: [{"old":"/admin/health-sites","type":0,"val":"admin","end":""},{"old":"/admin/health-sites","type":0,"val":"health-sites","end":""}],
    types: placeholder as Registry['admin.health_sites.index']['types'],
  },
  'admin.health_sites.create': {
    methods: ["GET","HEAD"],
    pattern: '/admin/health-sites/create',
    tokens: [{"old":"/admin/health-sites/create","type":0,"val":"admin","end":""},{"old":"/admin/health-sites/create","type":0,"val":"health-sites","end":""},{"old":"/admin/health-sites/create","type":0,"val":"create","end":""}],
    types: placeholder as Registry['admin.health_sites.create']['types'],
  },
  'admin.health_sites.store': {
    methods: ["POST"],
    pattern: '/admin/health-sites',
    tokens: [{"old":"/admin/health-sites","type":0,"val":"admin","end":""},{"old":"/admin/health-sites","type":0,"val":"health-sites","end":""}],
    types: placeholder as Registry['admin.health_sites.store']['types'],
  },
  'admin.health_sites.edit': {
    methods: ["GET","HEAD"],
    pattern: '/admin/health-sites/:id/edit',
    tokens: [{"old":"/admin/health-sites/:id/edit","type":0,"val":"admin","end":""},{"old":"/admin/health-sites/:id/edit","type":0,"val":"health-sites","end":""},{"old":"/admin/health-sites/:id/edit","type":1,"val":"id","end":""},{"old":"/admin/health-sites/:id/edit","type":0,"val":"edit","end":""}],
    types: placeholder as Registry['admin.health_sites.edit']['types'],
  },
  'admin.health_sites.update': {
    methods: ["PUT"],
    pattern: '/admin/health-sites/:id',
    tokens: [{"old":"/admin/health-sites/:id","type":0,"val":"admin","end":""},{"old":"/admin/health-sites/:id","type":0,"val":"health-sites","end":""},{"old":"/admin/health-sites/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.health_sites.update']['types'],
  },
  'admin.templates.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/templates',
    tokens: [{"old":"/admin/templates","type":0,"val":"admin","end":""},{"old":"/admin/templates","type":0,"val":"templates","end":""}],
    types: placeholder as Registry['admin.templates.index']['types'],
  },
  'admin.templates.create': {
    methods: ["GET","HEAD"],
    pattern: '/admin/templates/create',
    tokens: [{"old":"/admin/templates/create","type":0,"val":"admin","end":""},{"old":"/admin/templates/create","type":0,"val":"templates","end":""},{"old":"/admin/templates/create","type":0,"val":"create","end":""}],
    types: placeholder as Registry['admin.templates.create']['types'],
  },
  'admin.templates.store': {
    methods: ["POST"],
    pattern: '/admin/templates',
    tokens: [{"old":"/admin/templates","type":0,"val":"admin","end":""},{"old":"/admin/templates","type":0,"val":"templates","end":""}],
    types: placeholder as Registry['admin.templates.store']['types'],
  },
  'admin.templates.edit': {
    methods: ["GET","HEAD"],
    pattern: '/admin/templates/:id/edit',
    tokens: [{"old":"/admin/templates/:id/edit","type":0,"val":"admin","end":""},{"old":"/admin/templates/:id/edit","type":0,"val":"templates","end":""},{"old":"/admin/templates/:id/edit","type":1,"val":"id","end":""},{"old":"/admin/templates/:id/edit","type":0,"val":"edit","end":""}],
    types: placeholder as Registry['admin.templates.edit']['types'],
  },
  'admin.templates.update': {
    methods: ["PUT"],
    pattern: '/admin/templates/:id',
    tokens: [{"old":"/admin/templates/:id","type":0,"val":"admin","end":""},{"old":"/admin/templates/:id","type":0,"val":"templates","end":""},{"old":"/admin/templates/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.templates.update']['types'],
  },
  'admin.templates.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/templates/:id',
    tokens: [{"old":"/admin/templates/:id","type":0,"val":"admin","end":""},{"old":"/admin/templates/:id","type":0,"val":"templates","end":""},{"old":"/admin/templates/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.templates.destroy']['types'],
  },
  'admin.users.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/users',
    tokens: [{"old":"/admin/users","type":0,"val":"admin","end":""},{"old":"/admin/users","type":0,"val":"users","end":""}],
    types: placeholder as Registry['admin.users.index']['types'],
  },
  'admin.users.edit': {
    methods: ["GET","HEAD"],
    pattern: '/admin/users/:id/edit',
    tokens: [{"old":"/admin/users/:id/edit","type":0,"val":"admin","end":""},{"old":"/admin/users/:id/edit","type":0,"val":"users","end":""},{"old":"/admin/users/:id/edit","type":1,"val":"id","end":""},{"old":"/admin/users/:id/edit","type":0,"val":"edit","end":""}],
    types: placeholder as Registry['admin.users.edit']['types'],
  },
  'admin.users.update': {
    methods: ["PUT"],
    pattern: '/admin/users/:id',
    tokens: [{"old":"/admin/users/:id","type":0,"val":"admin","end":""},{"old":"/admin/users/:id","type":0,"val":"users","end":""},{"old":"/admin/users/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.users.update']['types'],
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
