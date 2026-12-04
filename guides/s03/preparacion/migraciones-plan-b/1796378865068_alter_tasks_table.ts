import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  /**
   * `CREATE INDEX CONCURRENTLY` no admite ir dentro de una transacción.
   */
  static disableTransactions = true

  protected indexName = 'tasks_open_assignee_due_date_idx'

  async up() {
    // Sin `IF NOT EXISTS`: una creación concurrente que falla deja un índice
    // INVALID con este nombre, y saltárselo daría la migración por buena. En ese
    // caso hay que borrarlo a mano (el SQL de `down`) antes de reintentar.
    //
    // `due_date < CURRENT_DATE` no puede ir en el predicado (no es inmutable):
    // va como segunda columna. `id` va incluido para que el recuento de vencidas
    // por responsable se resuelva sin leer la tabla.
    this.schema.raw(`
      CREATE INDEX CONCURRENTLY ${this.indexName}
      ON tasks (assignee_id, due_date) INCLUDE (id)
      WHERE deleted_at IS NULL AND status <> 'done'
    `)
  }

  async down() {
    this.schema.raw(`DROP INDEX CONCURRENTLY IF EXISTS ${this.indexName}`)
  }
}
