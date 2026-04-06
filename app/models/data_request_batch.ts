import { DataRequestBatchSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import HealthSite from '#models/health_site'
import PatientDataRequest from '#models/patient_data_request'
import User from '#models/user'

export default class DataRequestBatch extends DataRequestBatchSchema {
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => HealthSite, { foreignKey: 'healthSiteId' })
  declare healthSite: BelongsTo<typeof HealthSite>

  @hasMany(() => PatientDataRequest, { foreignKey: 'batchId' })
  declare patientDataRequests: HasMany<typeof PatientDataRequest>
}
