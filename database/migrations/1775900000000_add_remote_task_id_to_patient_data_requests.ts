import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'patient_data_requests'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('remote_task_id', 128).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('remote_task_id')
    })
  }
}

