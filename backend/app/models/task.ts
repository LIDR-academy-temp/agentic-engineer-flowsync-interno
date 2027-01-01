import User from '#models/user'
import TaskComment from '#models/task_comment'
import NotTaskAssigneeException from '#exceptions/not_task_assignee_exception'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import { TaskSchema } from '#database/schema'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

/**
 * Los tres estados que puede tener una tarea. No se añaden, ni se renombran,
 * ni se eliminan: la lista sería otra cosa si esto fuera configurable.
 */
export const TASK_STATUSES = ['pending', 'in_progress', 'done'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]

/**
 * Por quién se puede acotar la lista: solo por la cuenta que la pide. No hay
 * forma de nombrar a otra persona.
 */
export const TASK_ASSIGNEE_FILTERS = ['me'] as const

/**
 * Lo que devuelve la lista cuando no se pide ningún filtro. No es «todas»: lo
 * hecho queda fuera, que es justo el motivo por el que existe el filtro.
 *
 * Se escribe explícita y no como `TASK_STATUSES` menos `'done'`: es una
 * decisión de producto sobre qué merece ocupar la pantalla, no el resultado de
 * una resta.
 */
export const DEFAULT_LIST_STATUSES = [
  'pending',
  'in_progress',
] as const satisfies readonly TaskStatus[]

export default class Task extends TaskSchema {
  @belongsTo(() => User, { foreignKey: 'assigneeId' })
  declare assignee: BelongsTo<typeof User>

  @hasMany(() => TaskComment)
  declare comments: HasMany<typeof TaskComment>

  /**
   * Lanza un 403 si `userId` no es el responsable. Borrar la tarea y cambiar su
   * título o su fecha son cosa solo suya: no hay roles ni excepciones. El estado
   * y los comentarios siguen abiertos a cualquiera y no pasan por aquí.
   *
   * Esta es la única definición de la regla en el servidor.
   */
  assertAssignedTo(userId: number): void {
    if (this.assigneeId !== userId) throw new NotTaskAssigneeException()
  }

  /**
   * Si la tarea está vencida para quien mira desde `referenceDay`, un día del
   * calendario en formato `AAAA-MM-DD`.
   *
   * Tres condiciones y ninguna más: hay fecha, esa fecha es **anterior** al día
   * de referencia, y la tarea no está hecha. El `<` es estricto a propósito:
   * vencer hoy todavía no es estar vencida, y un `<=` incumpliría esa regla sin
   * que nada fallara ruidosamente.
   *
   * El día llega por parámetro y no de ningún reloj. Es lo que hace que dos
   * personas en husos distintos obtengan lecturas distintas y las dos sean
   * correctas, y que una tarea pase a vencida sola al cambiar el día sin que
   * nadie la haya tocado: no hay nada congelado, se decide al mirar.
   *
   * Se compara texto contra texto porque dos fechas ISO comparadas así **son**
   * la comparación de días del calendario: no hay hora, ni huso, ni instante
   * intermedio donde se cuele un día de más.
   *
   * Esta es la única definición de «vencida» del sistema. No se reimplementa en
   * ninguna otra capa, y en particular el frontend nunca compara fechas.
   */
  isOverdueOn(referenceDay: string): boolean {
    if (this.dueDate === null) return false

    return this.dueDate < referenceDay
  }
}
