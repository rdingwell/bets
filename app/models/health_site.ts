import Template from '#models/template'
import { HealthSiteSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class HealthSite extends HealthSiteSchema {
  @belongsTo(() => Template, { foreignKey: 'templateId' })
  declare template: BelongsTo<typeof Template>
}
