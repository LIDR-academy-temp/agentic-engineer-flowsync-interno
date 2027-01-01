import Task, { TASK_STATUSES } from '#models/task'
import TaskComment from '#models/task_comment'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'

const RECHAZO = {
  errors: [{ message: 'Solo su responsable puede cambiar el título o la fecha, o borrarla' }],
}

const HOY = '2026-08-27'

/**
 * Cambiar el responsable de una tarea (historia E2-7).
 */
test.group('Tasks | reasignar responsable', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string, fullName: string) {
    const user = await User.create({ fullName, email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  /**
   * Tres cuentas y una tarea de la primera, con fecha y un comentario.
   */
  async function escenario(client: any) {
    const duena = await cuenta(client, 'ada@example.com', 'Ada Lovelace')
    const otra = await cuenta(client, 'grace@example.com', 'Grace Hopper')
    const tercera = await cuenta(client, 'alan@example.com', 'Alan Turing')
    const task = await Task.create({
      title: 'Revisar el informe',
      status: 'in_progress',
      assigneeId: duena.user.id,
      dueDate: '2026-09-30',
    })
    await TaskComment.create({ taskId: task.id, authorId: otra.user.id, body: 'Falta el anexo.' })

    return { duena, otra, tercera, task }
  }

  function reasignar(client: any, id: number, token: string, body: Record<string, unknown>) {
    return client
      .patch(`/api/v1/tasks/${id}/assignee`)
      .header('Authorization', `Bearer ${token}`)
      .json(body)
  }

  async function guardada(id: number) {
    const task = await Task.findOrFail(id)

    return task.serialize()
  }

  test('el responsable da su tarea, que vuelve con la forma de lista', async ({
    client,
    assert,
  }) => {
    const { duena, otra, task } = await escenario(client)

    const response = await reasignar(client, task.id, duena.token, { assigneeId: otra.user.id })

    response.assertStatus(200)
    const { data } = response.body()
    assert.deepEqual(Object.keys(data).sort(), [
      'assignee',
      'commentsCount',
      'createdAt',
      'id',
      'status',
      'title',
      'updatedAt',
    ])
    assert.deepEqual(data.assignee, { id: otra.user.id, fullName: 'Grace Hopper', initials: 'GH' })
    assert.equal(data.commentsCount, 1)

    await task.refresh()
    assert.equal(task.assigneeId, otra.user.id)
  })

  test('otra cuenta se coge la tarea y puede cambiarla y borrarla', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)

    const response = await reasignar(client, task.id, otra.token, { assigneeId: otra.user.id })
    response.assertStatus(200)

    const titulo = await client
      .patch(`/api/v1/tasks/${task.id}/title`)
      .header('Authorization', `Bearer ${otra.token}`)
      .json({ title: 'Otro título' })
    titulo.assertStatus(200)

    const fecha = await client
      .put(`/api/v1/tasks/${task.id}/due-date`)
      .header('Authorization', `Bearer ${otra.token}`)
      .json({ today: HOY, dueDate: '2026-10-15' })
    fecha.assertStatus(200)

    const borrado = await client
      .delete(`/api/v1/tasks/${task.id}`)
      .header('Authorization', `Bearer ${otra.token}`)
    borrado.assertStatus(204)
    assert.isNull(await Task.find(task.id))
  })

  test('una cuenta pasa una tarea ajena a una tercera', async ({ client, assert }) => {
    const { otra, tercera, task } = await escenario(client)

    const response = await reasignar(client, task.id, otra.token, { assigneeId: tercera.user.id })

    response.assertStatus(200)
    assert.equal(response.body().data.assignee.id, tercera.user.id)
    await task.refresh()
    assert.equal(task.assigneeId, tercera.user.id)
  })

  test('quien la deja ya no cambia el título ni la fecha, ni la borra', async ({
    client,
    assert,
  }) => {
    const { duena, otra, task } = await escenario(client)
    const cambio = await reasignar(client, task.id, duena.token, { assigneeId: otra.user.id })
    cambio.assertStatus(200)
    const antes = await guardada(task.id)

    const responses = [
      await client
        .patch(`/api/v1/tasks/${task.id}/title`)
        .header('Authorization', `Bearer ${duena.token}`)
        .json({ title: 'Otro título' }),
      await client
        .put(`/api/v1/tasks/${task.id}/due-date`)
        .header('Authorization', `Bearer ${duena.token}`)
        .json({ today: HOY, dueDate: null }),
      await client
        .delete(`/api/v1/tasks/${task.id}`)
        .header('Authorization', `Bearer ${duena.token}`),
    ]

    for (const response of responses) {
      response.assertStatus(403)
      assert.deepEqual(response.body(), RECHAZO)
    }

    assert.deepEqual(await guardada(task.id), antes)
  })

  test('se reasigna en cualquier estado, también en {$self}')
    .with([...TASK_STATUSES])
    .run(async ({ client, assert }, status) => {
      const { otra, tercera, task } = await escenario(client)
      task.status = status
      await task.save()

      const response = await reasignar(client, task.id, otra.token, {
        assigneeId: tercera.user.id,
      })

      response.assertStatus(200)
      await task.refresh()
      assert.equal(task.assigneeId, tercera.user.id)
      assert.equal(task.status, status)
    })

  test('solo cambia el responsable', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)

    const response = await reasignar(client, task.id, otra.token, {
      assigneeId: otra.user.id,
      title: 'Colado',
      status: 'done',
      dueDate: null,
    })

    response.assertStatus(200)
    await task.refresh()
    assert.equal(task.title, 'Revisar el informe')
    assert.equal(task.status, 'in_progress')
    assert.equal(task.dueDate, '2026-09-30')
    const comentarios = await TaskComment.query().where('taskId', task.id)
    assert.deepEqual(
      comentarios.map((comentario) => [comentario.authorId, comentario.body]),
      [[otra.user.id, 'Falta el anexo.']]
    )
  })

  test('asignarla a quien ya la lleva no toca nada, tampoco updatedAt', async ({
    client,
    assert,
  }) => {
    const { duena, otra, task } = await escenario(client)
    // Con la marca en el pasado, una escritura se notaría aunque cayera en el
    // mismo segundo que la creación.
    await db.from('tasks').where('id', task.id).update({ updated_at: '2020-01-01 00:00:00' })
    const antes = await guardada(task.id)

    const response = await reasignar(client, task.id, otra.token, { assigneeId: duena.user.id })

    response.assertStatus(200)
    assert.equal(response.body().data.assignee.id, duena.user.id)
    assert.deepEqual(await guardada(task.id), antes)
  })

  test('otra cuenta ve en la lista al nuevo responsable', async ({ client, assert }) => {
    const { duena, otra, tercera, task } = await escenario(client)
    const cambio = await reasignar(client, task.id, duena.token, { assigneeId: otra.user.id })
    cambio.assertStatus(200)

    const lista = await client
      .get('/api/v1/tasks')
      .header('Authorization', `Bearer ${tercera.token}`)

    lista.assertStatus(200)
    const filas = lista.body().data as any[]
    const fila = filas.find((tarea) => tarea.id === task.id)
    assert.deepEqual(fila.assignee, { id: otra.user.id, fullName: 'Grace Hopper', initials: 'GH' })
  })

  test('entre dos reasignaciones gana la última', async ({ client, assert }) => {
    const { duena, otra, tercera, task } = await escenario(client)

    const primera = await reasignar(client, task.id, duena.token, { assigneeId: otra.user.id })
    primera.assertStatus(200)
    const segunda = await reasignar(client, task.id, otra.token, { assigneeId: tercera.user.id })
    segunda.assertStatus(200)

    await task.refresh()
    assert.equal(task.assigneeId, tercera.user.id)
  })

  test('sin token válido responde 401 y la tarea conserva su responsable', async ({
    client,
    assert,
  }) => {
    const { otra, task } = await escenario(client)
    const antes = await guardada(task.id)

    const responses = [
      await client.patch(`/api/v1/tasks/${task.id}/assignee`).json({ assigneeId: otra.user.id }),
      await reasignar(client, task.id, 'no-es-un-token', { assigneeId: otra.user.id }),
      // La sesión se comprueba antes que la tarea y que la persona.
      await reasignar(client, 999_999, 'no-es-un-token', {}),
    ]

    for (const response of responses) {
      response.assertStatus(401)
    }

    assert.deepEqual(await guardada(task.id), antes)
  })

  test('una tarea que no existe responde 404, valga o no la persona', async ({ client }) => {
    const { otra } = await escenario(client)

    for (const body of [{ assigneeId: otra.user.id }, { assigneeId: 999_999 }, {}]) {
      const response = await reasignar(client, 999_999, otra.token, body)
      response.assertStatus(404)
    }
  })

  test('una persona que no existe responde 422 y no cambia nada', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)
    const antes = await guardada(task.id)

    const response = await reasignar(client, task.id, otra.token, { assigneeId: 999_999 })

    response.assertStatus(422)
    assert.equal(response.body().errors[0].field, 'assigneeId')
    assert.equal(response.body().errors[0].rule, 'database.exists')
    assert.deepEqual(await guardada(task.id), antes)
  })

  test('sin una persona válida responde 422 y no cambia nada', async ({ client, assert }) => {
    const { otra, task } = await escenario(client)
    const antes = await guardada(task.id)

    const cuerpos = [
      {},
      { assigneeId: null },
      { assigneeId: '' },
      { assigneeId: String(otra.user.id) },
      { assigneeId: 'grace' },
      { assigneeId: true },
      { assigneeId: [otra.user.id] },
      { assigneeId: { id: otra.user.id } },
      { assigneeId: otra.user.id + 0.5 },
      { assigneeId: -1 },
      { assigneeId: 0 },
    ]

    for (const body of cuerpos) {
      const response = await reasignar(client, task.id, otra.token, body)
      response.assertStatus(422)
      assert.equal(response.body().errors[0].field, 'assigneeId', JSON.stringify(body))
    }

    assert.deepEqual(await guardada(task.id), antes)
  })
})
