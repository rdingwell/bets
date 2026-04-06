import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'patient_data_requests'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.json('result_json').nullable()
      table.string('fhir_patient_resource_id', 128).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('result_json')
      table.dropColumn('fhir_patient_resource_id')
    })
  }
}
