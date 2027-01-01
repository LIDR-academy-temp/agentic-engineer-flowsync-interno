import Task from '#models/task'
import { updateTaskTitleValidator } from '#validators/task'
import type { HttpContext } from '@adonisjs/core/http'
import TaskTransformer from '#transformers/task_transformer'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@foadonis/openapi/decorators'
import {
  ErrorResponse,
  TaskResponse,
  UpdateTaskTitleBody,
  ValidationErrorResponse,
} from '#openapi/schemas'

@ApiBearerAuth()
export default class TaskTitlesController {
  /**
   * El título tiene endpoint propio, como el estado y la fecha: así cada
   * cambio toca un solo dato y no se cuela el responsable por un update
   * genérico. Cualquier persona con sesión puede editar cualquier tarea.
   */
  @ApiOperation({
    summary: 'Cambiar el título de una tarea',
    description:
      'Cualquier cuenta con sesión cambia el título de cualquier tarea. El estado, el responsable y la fecha no se tocan. Responde con la forma de lista, con su número de comentarios y sin fecha ni condición de vencida.',
  })
  @ApiBody({ type: () => UpdateTaskTitleBody })
  @ApiResponse({
    status: 200,
    description: 'La tarea con su título nuevo.',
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
      'El título falta, está vacío, es solo espacios o pasa de 200 caracteres. La tarea conserva el que tenía.',
    type: () => ValidationErrorResponse,
  })
  async update({ params, request, serialize }: HttpContext) {
    const task = await Task.findOrFail(params.id)
    const { title } = await request.validateUsing(updateTaskTitleValidator)

    task.title = title
    await task.save()
    await task.load('assignee')
    await task.loadCount('comments')

    return serialize(TaskTransformer.transform(task))
  }
}
