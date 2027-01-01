import User from '#models/user'
import { belongsTo } from '@adonisjs/lucid/orm'
import { TaskCommentSchema } from '#database/schema'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

/**
 * Un comentario de una tarea. No se edita ni se borra: solo desaparece al
 * borrar su tarea, por la cascada de la base de datos.
 */
export default class TaskComment extends TaskCommentSchema {
  @belongsTo(() => User, { foreignKey: 'authorId' })
  declare author: BelongsTo<typeof User>
}
