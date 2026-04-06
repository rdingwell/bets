import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'patient_data_requests'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('batch_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('data_request_batches')
        .onDelete('CASCADE')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .integer('health_site_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('health_sites')
        .onDelete('RESTRICT')
      table.string('patient_id_at_site', 255).notNullable()
      table.date('period_start').notNullable()
      table.date('period_end').notNullable()
      table.string('status', 32).notNullable().defaultTo('pending')
      table.text('error_message').nullable()
      table.text('result_reference').nullable()
      table.string('bullmq_job_id', 128).nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['user_id', 'status'])
      table.index(['user_id', 'created_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
