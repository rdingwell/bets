import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'home': { paramsTuple?: []; params?: {} }
    'hc.preview': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'patient_data_requests.index': { paramsTuple?: []; params?: {} }
    'patient_data_requests.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'patient_data_requests.store': { paramsTuple?: []; params?: {} }
    'patient_data_requests.requeue': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'review.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.chat': { paramsTuple?: []; params?: {} }
    'analysis.cql_translate': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.health_sites.index': { paramsTuple?: []; params?: {} }
    'admin.health_sites.create': { paramsTuple?: []; params?: {} }
    'admin.health_sites.store': { paramsTuple?: []; params?: {} }
    'admin.health_sites.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.health_sites.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.templates.index': { paramsTuple?: []; params?: {} }
    'admin.templates.create': { paramsTuple?: []; params?: {} }
    'admin.templates.store': { paramsTuple?: []; params?: {} }
    'admin.templates.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.templates.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.templates.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'home': { paramsTuple?: []; params?: {} }
    'hc.preview': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'patient_data_requests.index': { paramsTuple?: []; params?: {} }
    'patient_data_requests.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'review.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.health_sites.index': { paramsTuple?: []; params?: {} }
    'admin.health_sites.create': { paramsTuple?: []; params?: {} }
    'admin.health_sites.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.templates.index': { paramsTuple?: []; params?: {} }
    'admin.templates.create': { paramsTuple?: []; params?: {} }
    'admin.templates.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'home': { paramsTuple?: []; params?: {} }
    'hc.preview': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'patient_data_requests.index': { paramsTuple?: []; params?: {} }
    'patient_data_requests.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'review.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.health_sites.index': { paramsTuple?: []; params?: {} }
    'admin.health_sites.create': { paramsTuple?: []; params?: {} }
    'admin.health_sites.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.templates.index': { paramsTuple?: []; params?: {} }
    'admin.templates.create': { paramsTuple?: []; params?: {} }
    'admin.templates.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'patient_data_requests.store': { paramsTuple?: []; params?: {} }
    'patient_data_requests.requeue': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.chat': { paramsTuple?: []; params?: {} }
    'analysis.cql_translate': { paramsTuple?: []; params?: {} }
    'admin.health_sites.store': { paramsTuple?: []; params?: {} }
    'admin.templates.store': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'admin.health_sites.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.templates.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'admin.templates.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}