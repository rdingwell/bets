import { PatientDataRequestSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import DataRequestBatch from '#models/data_request_batch'
import HealthSite from '#models/health_site'
import User from '#models/user'

export default class PatientDataRequest extends PatientDataRequestSchema {
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => HealthSite, { foreignKey: 'healthSiteId' })
  declare healthSite: BelongsTo<typeof HealthSite>

  @belongsTo(() => DataRequestBatch, { foreignKey: 'batchId' })
  declare batch: BelongsTo<typeof DataRequestBatch>
}
