import Task, { TASK_STATUSES } from '#models/task'
import TaskComment from '#models/task_comment'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

const RECHAZO = {
  errors: [{ message: 'Solo su responsable puede cambiar el título o la fecha, o borrarla' }],
}

const HOY = '2026-08-27'

/**
 * Quién puede tocar cada tarea (fila E2-12).
 */
test.group('Tasks | permisos', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string) {
    const user = await User.create({ fullName: 'Ada Lovelace', email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  /**
   * Una tarea con fecha y un comentario, su responsable y otra cuenta que no lo
   * es.
   */
  async function escenario(client: any, dueDate: string | null = '2026-09-30') {
    const duena = await cuenta(client, 'ada@example.com')
    const otra = await cuenta(client, 'grace@example.com')
    const task = await Task.create({
      title: 'Revisar el informe',
      status: 'in_progress',
      assigneeId: duena.user.id,
      dueDate,
    })
    await TaskComment.create({ taskId: task.id, authorId: otra.user.id, body: 'Falta el anexo.' })

    return { duena, otra, task }
  }

  function borrar(client: any, id: number, token: string) {
    return client.delete(`/api/v1/tasks/${id}`).header('Authorization', `Bearer ${token}`)
  }

  function titular(client: any, id: number, token: string, title: string) {
    return client
      .patch(`/api/v1/tasks/${id}/title`)
      .header('Authorization', `Bearer ${token}`)
      .json({ title })
  }

  function fechar(client: any, id: number, token: string, body: Record<string, unknown>) {
    return client
      .put(`/api/v1/tasks/${id}/due-date`)
      .header('Authorization', `Bearer ${token}`)
      .json(body)
  }

  async function guardada(id: number) {
    const task = await Task.findOrFail(id)

    return task.serialize()
  }

  test('el responsable cambia el título y la fecha, y borra su tarea', async ({
    client,
    assert,
  }) => {
    const { duena, task } = await escenario(client)

    const titulo = await titular(client, task.id, duena.token, 'Otro título')
    titulo.assertStatus(200)

    const fecha = await fechar(client, task.id, duena.token, {
      today: HOY,
      dueDate: '2026-10-15',
    })
    fecha.assertStatus(200)

    await task.refresh()
    assert.equal(task.title, 'Otro título')
    assert.equal(task.dueDate, '2026-10-15')

    const borrado = await borrar(client, task.id, duena.token)
    borrado.assertStatus(204)
    assert.isNull(await Task.find(task.id))
  })

  test('el responsable quita la fecha de una tarea vencida, que deja de estarlo', async ({
    client,
    assert,
  }) => {
    const { duena, task } = await escenario(client, '2026-08-01')

    const response = await fechar(client, task.id, duena.token, { today: HOY, dueDate: null })

    response.assertStatus(200)
    assert.isNull(response.body().data.dueDate)
    assert.isFalse(response.body().data.isOverdue)
    await task.refresh()
    assert.isNull(task.dueDate)
  })

  test('otra cuenta no borra la tarea, y sus comentarios siguen', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)

    const response = await borrar(client, task.id, otra.token)

    response.assertStatus(403)
    assert.deepEqual(response.body(), RECHAZO)
    assert.isNotNull(await Task.find(task.id))
    assert.lengthOf(await TaskComment.query().where('taskId', task.id), 1)
  })

  test('otra cuenta no cambia el título', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)
    const antes = await guardada(task.id)

    const response = await titular(client, task.id, otra.token, 'Otro título')

    response.assertStatus(403)
    assert.deepEqual(response.body(), RECHAZO)
    assert.deepEqual(await guardada(task.id), antes)
  })

  test('otra cuenta no pone, cambia ni quita la fecha: {$self}')
    .with(['poner', 'cambiar', 'quitar'] as const)
    .run(async ({ client, assert }, accion) => {
      const { otra, task } = await escenario(client, accion === 'poner' ? null : '2026-09-30')
      const antes = await guardada(task.id)

      const response = await fechar(client, task.id, otra.token, {
        today: HOY,
        dueDate: accion === 'quitar' ? null : '2026-10-15',
      })

      response.assertStatus(403)
      assert.deepEqual(response.body(), RECHAZO)
      assert.deepEqual(await guardada(task.id), antes)
    })

  test('a otra cuenta un valor no válido le responde 403, no 422', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)
    const antes = await guardada(task.id)

    for (const title of ['', '   ', 'a'.repeat(201)]) {
      const response = await titular(client, task.id, otra.token, title)
      response.assertStatus(403)
    }

    const fechas = [
      { today: HOY, dueDate: '2026-02-31' },
      { today: HOY },
      { dueDate: '2026-10-15' },
    ]

    for (const body of fechas) {
      const response = await fechar(client, task.id, otra.token, body)
      response.assertStatus(403)
    }

    assert.deepEqual(await guardada(task.id), antes)
  })

  test('una tarea que no existe responde 404, aunque el valor no valga', async ({ client }) => {
    const { otra } = await escenario(client)

    const responses = [
      await borrar(client, 999_999, otra.token),
      await titular(client, 999_999, otra.token, ''),
      await fechar(client, 999_999, otra.token, { dueDate: '2026-02-31' }),
    ]

    for (const response of responses) {
      response.assertStatus(404)
    }
  })

  test('sin token válido responde 401 y nada cambia', async ({ client, assert }) => {
    const { task } = await escenario(client)
    const antes = await guardada(task.id)

    const responses = [
      await client.delete(`/api/v1/tasks/${task.id}`),
      await client.patch(`/api/v1/tasks/${task.id}/title`).json({ title: 'Sin permiso' }),
      await client
        .put(`/api/v1/tasks/${task.id}/due-date`)
        .json({ today: HOY, dueDate: '2026-10-15' }),
      await borrar(client, task.id, 'no-es-un-token'),
      await titular(client, task.id, 'no-es-un-token', 'Sin permiso'),
      await fechar(client, task.id, 'no-es-un-token', { today: HOY, dueDate: null }),
    ]

    for (const response of responses) {
      response.assertStatus(401)
    }

    assert.deepEqual(await guardada(task.id), antes)
  })

  test('otra cuenta cambia el estado, venga del que venga', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)

    for (const from of TASK_STATUSES) {
      for (const to of TASK_STATUSES.filter((status) => status !== from)) {
        task.status = from
        await task.save()

        const response = await client
          .patch(`/api/v1/tasks/${task.id}/status`)
          .header('Authorization', `Bearer ${otra.token}`)
          .json({ status: to })

        response.assertStatus(200)
        await task.refresh()
        assert.equal(task.status, to)
      }
    }
  })
})
