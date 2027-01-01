import Task from '#models/task'
import TaskComment from '#models/task_comment'
import { createTaskCommentValidator } from '#validators/task'
import type { HttpContext } from '@adonisjs/core/http'
import TaskCommentTransformer from '#transformers/task_comment_transformer'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@foadonis/openapi/decorators'
import {
  CreateTaskCommentBody,
  ErrorResponse,
  TaskCommentListResponse,
  TaskCommentResponse,
  ValidationErrorResponse,
} from '#openapi/schemas'

@ApiBearerAuth()
export default class TaskCommentsController {
  /**
   * Todos los comentarios de una tarea, sin paginar: se leen como un relato,
   * del más antiguo al más reciente.
   */
  @ApiOperation({
    summary: 'Los comentarios de una tarea',
    description:
      'Devuelve todos los comentarios de la tarea, del más antiguo al más reciente y sin paginar. Cualquier cuenta con sesión lee los de cualquier tarea.',
  })
  @ApiResponse({
    status: 200,
    description: 'Los comentarios, o una lista vacía si no tiene. El autor no trae su email.',
    type: () => TaskCommentListResponse,
  })
  @ApiResponse({
    status: 401,
    description: 'Falta el token o no es válido. No se devuelve ningún comentario.',
    type: () => ErrorResponse,
  })
  @ApiResponse({
    status: 404,
    description: 'No existe ninguna tarea con ese identificador.',
    type: () => ErrorResponse,
  })
  async index({ params, serialize }: HttpContext) {
    const task = await Task.findOrFail(params.id)
    const comments = await TaskComment.query()
      .where('taskId', task.id)
      .preload('author')
      .orderBy('createdAt', 'asc')
      .orderBy('id', 'asc')

    return serialize(TaskCommentTransformer.transform(comments))
  }

  /**
   * Cualquier persona con sesión comenta cualquier tarea. El autor es siempre el
   * de la sesión. La tarea no se guarda, así que su `updatedAt` no se mueve.
   */
  @ApiOperation({
    summary: 'Comentar una tarea',
    description:
      'Cualquier cuenta con sesión comenta cualquier tarea, en cualquier estado. El autor es siempre la cuenta dueña del token: cualquier otro campo del cuerpo se ignora. La tarea no cambia. Los comentarios no se editan ni se borran.',
  })
  @ApiBody({ type: () => CreateTaskCommentBody })
  @ApiResponse({
    status: 201,
    description: 'El comentario ya creado.',
    type: () => TaskCommentResponse,
  })
  @ApiResponse({
    status: 401,
    description: 'Falta el token o no es válido. No se guarda nada.',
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
      'El texto falta, está vacío, es solo espacios o pasa de 2.000 caracteres. No se guarda nada.',
    type: () => ValidationErrorResponse,
  })
  async store({ params, request, response, auth, serialize }: HttpContext) {
    const task = await Task.findOrFail(params.id)
    const { body } = await request.validateUsing(createTaskCommentValidator)
    const user = auth.getUserOrFail()

    const comment = await TaskComment.create({ taskId: task.id, authorId: user.id, body })
    await comment.load('author')

    response.status(201)
    return serialize(TaskCommentTransformer.transform(comment))
  }
}
