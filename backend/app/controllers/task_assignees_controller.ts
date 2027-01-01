import Task from '#models/task'
import { updateTaskAssigneeValidator } from '#validators/task'
import type { HttpContext } from '@adonisjs/core/http'
import TaskTransformer from '#transformers/task_transformer'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@foadonis/openapi/decorators'
import {
  ErrorResponse,
  TaskResponse,
  UpdateTaskAssigneeBody,
  ValidationErrorResponse,
} from '#openapi/schemas'

@ApiBearerAuth()
export default class TaskAssigneesController {
  /**
   * El responsable tiene endpoint propio, como el estado, el título y la fecha.
   * A diferencia de los dos últimos, aquí no se llama a `assertAssignedTo`:
   * reasignar lo puede hacer cualquier cuenta, para que las tareas de quien se
   * ausenta no queden bloqueadas.
   */
  @ApiOperation({
    summary: 'Cambiar el responsable de una tarea',
    description:
      'Cualquier cuenta con sesión reasigna cualquier tarea, propia o ajena y en cualquier estado, a cualquier cuenta registrada, también a sí misma. El título, el estado, la fecha y los comentarios no se tocan. Asignarla a quien ya la lleva no cambia nada. Responde con la forma de lista, con su número de comentarios y sin fecha ni condición de vencida.',
  })
  @ApiBody({ type: () => UpdateTaskAssigneeBody })
  @ApiResponse({
    status: 200,
    description: 'La tarea con su responsable nuevo.',
    type: () => TaskResponse,
  })
  @ApiResponse({
    status: 401,
    description: 'Falta el token o no es válido. Nada cambia.',
    type: () => ErrorResponse,
  })
  @ApiResponse({
    status: 404,
    description: 'No existe ninguna tarea con ese identificador. Se comprueba antes que el cuerpo.',
    type: () => ErrorResponse,
  })
  @ApiResponse({
    status: 422,
    description:
      '`assigneeId` falta, no es un número entero o no es el de ninguna cuenta. La tarea conserva su responsable.',
    type: () => ValidationErrorResponse,
  })
  async update({ params, request, serialize }: HttpContext) {
    const task = await Task.findOrFail(params.id)
    const { assigneeId } = await request.validateUsing(updateTaskAssigneeValidator)

    // `save()` solo escribe lo que cambia: asignar a quien ya la lleva no toca
    // `updatedAt`, y no pisa un título o un estado guardados a la vez.
    task.assigneeId = assigneeId
    await task.save()
    await task.load('assignee')
    await task.loadCount('comments')

    return serialize(TaskTransformer.transform(task))
  }
}
