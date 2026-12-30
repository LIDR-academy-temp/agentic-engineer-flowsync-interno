import Task from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Editar el título de una tarea (historia E2-6).
 */
test.group('Tasks | editar título', (group) => {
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

  function editar(client: any, id: number, token: string, title: string) {
    return client
      .patch(`/api/v1/tasks/${id}/title`)
      .header('Authorization', `Bearer ${token}`)
      .json({ title })
  }

  test('cambia el título, recortado, sin tocar estado ni responsable', async ({
    client,
    assert,
  }) => {
    const { token, task, user } = await tarea(client)

    const response = await editar(client, task.id, token, '  Revisar el informe anual  ')

    response.assertStatus(200)
    await task.refresh()
    assert.equal(task.title, 'Revisar el informe anual')
    assert.equal(task.status, 'in_progress')
    assert.equal(task.assigneeId, user.id)
  })

  test('se puede editar la tarea de otra persona', async ({ client, assert }) => {
    const { task } = await tarea(client)
    const otra = await cuenta(client, 'grace@example.com')

    const response = await editar(client, task.id, otra.token, 'Otro título')

    response.assertStatus(200)
    await task.refresh()
    assert.equal(task.title, 'Otro título')
  })

  test('un título vacío o de solo espacios se rechaza y se conserva el anterior', async ({
    client,
    assert,
  }) => {
    const { token, task } = await tarea(client)

    for (const title of ['', '   ']) {
      const response = await editar(client, task.id, token, title)
      response.assertStatus(422)
    }

    await task.refresh()
    assert.equal(task.title, 'Revisar el informe')
  })

  test('admite 200 caracteres y rechaza 201 sin recortar', async ({ client, assert }) => {
    const { token, task } = await tarea(client)

    const justo = await editar(client, task.id, token, 'a'.repeat(200))
    justo.assertStatus(200)

    const largo = await editar(client, task.id, token, 'b'.repeat(201))
    largo.assertStatus(422)

    await task.refresh()
    assert.equal(task.title, 'a'.repeat(200))
  })

  test('sin sesión no cambia nada', async ({ client, assert }) => {
    const { task } = await tarea(client)

    const response = await client
      .patch(`/api/v1/tasks/${task.id}/title`)
      .json({ title: 'Sin permiso' })

    response.assertStatus(401)
    await task.refresh()
    assert.equal(task.title, 'Revisar el informe')
  })

  test('una tarea que no existe devuelve 404', async ({ client }) => {
    const { token } = await tarea(client)

    const response = await editar(client, 999_999, token, 'Nada')

    response.assertStatus(404)
  })
})
