import { BaseSchema } from '@adonisjs/lucid/schema'

const DEFAULT_LIQUID = `{% comment %} Default Liquid template {% endcomment %}
{{ "configure per health site" }}`

/**
 * Adds `templates` (name + liquid), links `health_sites.template_id`, adds JSON `configuration`,
 * removes legacy identifier + inline template text columns.
 */
export default class extends BaseSchema {
  async up() {
    this.defer(async (db) => {
      await db.rawQuery(`
        CREATE TABLE IF NOT EXISTS templates (
          id integer not null primary key autoincrement,
          name varchar(255) not null,
          liquid text not null,
          created_at datetime not null,
          updated_at datetime
        )
      `)

      await db.rawQuery(
        `INSERT OR IGNORE INTO templates (id, name, liquid, created_at, updated_at) VALUES (1, ?, ?, datetime('now'), datetime('now'))`,
        ['Default', DEFAULT_LIQUID]
      )

      const addCol = async (sql: string) => {
        try {
          await db.rawQuery(sql)
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : String(e)
          if (!msg.includes('duplicate column name')) {
            throw e
          }
        }
      }

      await addCol(`ALTER TABLE health_sites ADD COLUMN template_id integer`)
      await addCol(`ALTER TABLE health_sites ADD COLUMN configuration text not null default '{}'`)

      await db.rawQuery(`UPDATE health_sites SET template_id = 1 WHERE template_id IS NULL`)

      try {
        await db.rawQuery(
          `UPDATE health_sites SET configuration = CASE WHEN trim(coalesce(template, '')) = '' THEN '{}' ELSE template END`
        )
      } catch {
        /* no legacy template column */
      }

      for (const col of ['system_id', 'system_id_value', 'mrn_system_id', 'template'] as const) {
        try {
          await db.rawQuery(`ALTER TABLE health_sites DROP COLUMN ${col}`)
        } catch {
          /* already dropped */
        }
      }
    })
  }

  async down() {
    this.defer(async (db) => {
      const addCol = async (sql: string) => {
        try {
          await db.rawQuery(sql)
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : String(e)
          if (!msg.includes('duplicate column name')) {
            throw e
          }
        }
      }

      for (const col of ['template_id', 'configuration'] as const) {
        try {
          await db.rawQuery(`ALTER TABLE health_sites DROP COLUMN ${col}`)
        } catch {
          /* */
        }
      }

      await addCol(`ALTER TABLE health_sites ADD COLUMN system_id varchar(512) not null default ''`)
      await addCol(
        `ALTER TABLE health_sites ADD COLUMN system_id_value varchar(512) not null default ''`
      )
      await addCol(
        `ALTER TABLE health_sites ADD COLUMN mrn_system_id varchar(512) not null default ''`
      )
      await addCol(`ALTER TABLE health_sites ADD COLUMN template text not null default ''`)

      try {
        await db.rawQuery(`DROP TABLE templates`)
      } catch {
        /* */
      }
    })
  }
}
