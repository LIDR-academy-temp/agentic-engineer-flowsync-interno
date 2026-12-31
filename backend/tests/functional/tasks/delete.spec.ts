import Task, { TASK_STATUSES } from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Borrar una tarea (historia E2-10).
 */
test.group('Tasks | borrar', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string) {
    const user = await User.create({ fullName: 'Ada Lovelace', email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  async function tarea(client: any) {
    const owner = await cuenta(client, 'ada@example.com')
    const task = await Task.create({
      title: 'Revisar el informe',
      status: 'in_progress',
      assigneeId: owner.user.id,
    })

    return { ...owner, task }
  }

  function borrar(client: any, id: number, token: string) {
    return client.delete(`/api/v1/tasks/${id}`).header('Authorization', `Bearer ${token}`)
  }

  function lista(client: any, token: string, status?: string) {
    const query = status ? `?status=${status}` : ''

    return client.get(`/api/v1/tasks${query}`).header('Authorization', `Bearer ${token}`)
  }

  test('borra la tarea propia, que ya no se puede pedir ni aparece en ningún filtro', async ({
    client,
    assert,
  }) => {
    const { token, task } = await tarea(client)

    const response = await borrar(client, task.id, token)

    response.assertStatus(204)
    assert.isNull(await Task.find(task.id))

    const suelta = await client
      .get(`/api/v1/tasks/${task.id}?today=2026-12-31`)
      .header('Authorization', `Bearer ${token}`)
    suelta.assertStatus(404)

    for (const status of [undefined, ...TASK_STATUSES]) {
      const listado = await lista(client, token, status)
      listado.assertStatus(200)
      assert.deepEqual(listado.body().data, [])
    }
  })

  test('se puede borrar la tarea que lleva otra persona', async ({ client, assert }) => {
    const { task } = await tarea(client)
    const otra = await cuenta(client, 'grace@example.com')

    const response = await borrar(client, task.id, otra.token)

    response.assertStatus(204)
    assert.isNull(await Task.find(task.id))
  })

  test('se puede borrar una tarea hecha', async ({ client, assert }) => {
    const { token, task } = await tarea(client)
    task.status = 'done'
    await task.save()

    const response = await borrar(client, task.id, token)

    response.assertStatus(204)
    assert.isNull(await Task.find(task.id))
  })

  test('las demás tareas siguen sin cambios', async ({ client, assert }) => {
    const { token, task, user } = await tarea(client)
    await Task.create({ title: 'Preparar la demo', status: 'pending', assigneeId: user.id })
    await Task.create({ title: 'Cerrar el trimestre', status: 'done', assigneeId: user.id })

    const resto = async () => {
      const tasks = await Task.query().whereNot('id', task.id).orderBy('id')

      return tasks.map((item) => item.serialize())
    }
    const antes = await resto()

    const response = await borrar(client, task.id, token)

    response.assertStatus(204)
    assert.lengthOf(antes, 2)
    assert.deepEqual(await resto(), antes)
  })

  test('tampoco la recibe otra cuenta al pedir la lista', async ({ client, assert }) => {
    const { token, task } = await tarea(client)
    const otra = await cuenta(client, 'grace@example.com')

    await borrar(client, task.id, token)
    const listado = await lista(client, otra.token)

    listado.assertStatus(200)
    assert.deepEqual(listado.body().data, [])
  })

  test('sin token válido responde 401 y la tarea sigue existiendo', async ({ client, assert }) => {
    const { task } = await tarea(client)

    const sinToken = await client.delete(`/api/v1/tasks/${task.id}`)
    sinToken.assertStatus(401)

    const tokenInventado = await borrar(client, task.id, 'no-es-un-token')
    tokenInventado.assertStatus(401)

    assert.isNotNull(await Task.find(task.id))
  })

  test('borrar una tarea ya borrada responde 404', async ({ client }) => {
    const { token, task } = await tarea(client)

    const primera = await borrar(client, task.id, token)
    primera.assertStatus(204)

    const segunda = await borrar(client, task.id, token)
    segunda.assertStatus(404)
  })

  test('el identificador de una tarea borrada no se reutiliza', async ({ client, assert }) => {
    const { token, task, user } = await tarea(client)

    await borrar(client, task.id, token)
    const nueva = await Task.create({
      title: 'Otra tarea',
      status: 'pending',
      assigneeId: user.id,
    })

    assert.isAbove(nueva.id, task.id)
  })
})
