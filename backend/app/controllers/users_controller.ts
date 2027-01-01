import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import TaskAssigneeTransformer from '#transformers/task_assignee_transformer'
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@foadonis/openapi/decorators'
import { ErrorResponse, TaskAssigneeListResponse } from '#openapi/schemas'

/**
 * Orden de diccionario en español, con las cuentas sin nombre al final y, a
 * igualdad, por identificador. No se hace con `ORDER BY`: el de SQLite distingue
 * mayúsculas, coloca mal las tildes y pondría las nulas primero.
 */
function byName(a: User, b: User): number {
  if (a.fullName === null || b.fullName === null) {
    return Number(a.fullName === null) - Number(b.fullName === null) || a.id - b.id
  }

  return a.fullName.localeCompare(b.fullName, 'es') || a.id - b.id
}

@ApiBearerAuth()
export default class UsersController {
  /**
   * Las personas a las que se puede asignar una tarea: todas las cuentas, sin
   * paginar porque el equipo es de unas pocas. Se leen enteras porque las
   * iniciales necesitan el email, que el transformer no deja salir.
   */
  @ApiOperation({
    summary: 'Las personas a las que se puede asignar una tarea',
    description:
      'Todas las cuentas registradas, también la de quien pregunta, identificadas solo por nombre e iniciales: no viaja el email. En orden alfabético de nombre y, al final, las que no tienen.',
  })
  @ApiResponse({
    status: 200,
    description: 'Todas las cuentas, sin paginar.',
    type: () => TaskAssigneeListResponse,
  })
  @ApiResponse({
    status: 401,
    description: 'Falta el token o no es válido. No se devuelve ninguna cuenta.',
    type: () => ErrorResponse,
  })
  async index({ serialize }: HttpContext) {
    const users = await User.all()

    return serialize(TaskAssigneeTransformer.transform(users.sort(byName)))
  }
}
