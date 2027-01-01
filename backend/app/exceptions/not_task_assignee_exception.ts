import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Alguien que no es el responsable ha pedido borrar una tarea o cambiar su
 * título o su fecha.
 *
 * Responde por sí misma porque el manejador por defecto no usa la forma de
 * `ErrorResponse` —`{ errors: [{ message }] }`—, que es la del resto de errores
 * de la API.
 */
export default class NotTaskAssigneeException extends Exception {
  static status = 403
  static code = 'E_NOT_TASK_ASSIGNEE'
  static message = 'Solo su responsable puede cambiar el título o la fecha, o borrarla'

  async handle(error: this, { response }: HttpContext) {
    response.status(error.status).send({ errors: [{ message: error.message }] })
  }
}
