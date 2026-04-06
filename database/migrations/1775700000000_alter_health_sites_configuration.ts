import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * SQLite: native ALTER COLUMN (no table rebuild) so FKs from batches/requests stay valid.
 * Uses `defer` so SQL runs immediately (Knex `this.schema.*` calls are deferred until after `up()`).
 */
export default class extends BaseSchema {
  protected tableName = 'health_sites'

  async up() {
    this.defer(async (db) => {
      try {
        await db.rawQuery(`ALTER TABLE ${this.tableName} DROP COLUMN base_url`)
      } catch {
        /* Column already removed (partial migration) */
      }

      const addStatements = [
        `ALTER TABLE ${this.tableName} ADD COLUMN system_id varchar(512) NOT NULL DEFAULT ''`,
        `ALTER TABLE ${this.tableName} ADD COLUMN system_id_value varchar(512) NOT NULL DEFAULT ''`,
        `ALTER TABLE ${this.tableName} ADD COLUMN mrn_system_id varchar(512) NOT NULL DEFAULT ''`,
        `ALTER TABLE ${this.tableName} ADD COLUMN template text NOT NULL DEFAULT ''`,
      ] as const

      for (const sql of addStatements) {
        try {
          await db.rawQuery(sql)
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : String(e)
          if (!msg.includes('duplicate column name')) {
            throw e
          }
        }
      }
    })
  }

  async down() {
    this.defer(async (db) => {
      const dropCols = ['system_id', 'system_id_value', 'mrn_system_id', 'template'] as const
      for (const col of dropCols) {
        try {
          await db.rawQuery(`ALTER TABLE ${this.tableName} DROP COLUMN ${col}`)
        } catch {
          /* Column may already be gone */
        }
      }
      try {
        await db.rawQuery(`ALTER TABLE ${this.tableName} ADD COLUMN base_url varchar(512)`)
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e)
        if (!msg.includes('duplicate column name')) {
          throw e
        }
      }
    })
  }
}
