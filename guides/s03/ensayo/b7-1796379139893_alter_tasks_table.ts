import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tasks'

  async up() {
    // `ALTER TABLE` pide un bloqueo exclusivo y, mientras lo espera, encola
    // detrás las lecturas. Mejor fallar y reintentar. `LOCAL` lo limita a la
    // transacción de esta migración.
    this.schema.raw(`SET LOCAL lock_timeout = '2s'`)

    this.schema.alterTable(this.tableName, (table) => {
      // Fase de expansión: nulable y sin valor por defecto. Convive con
      // `due_date`, que sigue siendo la columna que se lee.
      table.timestamp('due_at', { useTz: true }).nullable()
    })
  }

  async down() {
    this.schema.raw(`SET LOCAL lock_timeout = '2s'`)

    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('due_at')
    })
  }
}
