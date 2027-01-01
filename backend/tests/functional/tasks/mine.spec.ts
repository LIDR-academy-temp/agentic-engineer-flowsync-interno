import Task, { TASK_STATUSES, type TaskStatus } from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'

/**
 * Filtro por responsable: «Mías» acota la lista compartida a las tareas de la
 * cuenta dueña del token, sin cambiar su orden ni ocultar nada a nadie.
 */
test.group('Tasks | filtro por responsable', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string, fullName: string) {
    const user = await User.create({ fullName, email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  async function dosCuentas(client: any) {
    const yo = await cuenta(client, 'ada@example.com', 'Ada Lovelace')
    const otra = await cuenta(client, 'grace@example.com', 'Grace Hopper')

    return { yo, otra }
  }

  /** `minutos` es la antigüedad: fija el orden sin depender del reloj. */
  function tarea(title: string, assigneeId: number, status: TaskStatus, minutos = 0) {
    const createdAt = DateTime.now().minus({ minutes: minutos })

    return Task.create({ title, status, assigneeId, createdAt })
  }

  function listar(client: any, token: string, query = '') {
    return client.get(`/api/v1/tasks${query}`).header('Authorization', `Bearer ${token}`)
  }

  function titulos(response: any): string[] {
    return response.body().data.map((task: { title: string }) => task.title)
  }

  async function guardadas() {
    const tasks = await Task.query().orderBy('id')

    return tasks.map((task) => task.serialize())
  }

  test('solo las mías, con las que están en curso primero', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    await tarea('En marcha, vieja', yo.user.id, 'in_progress', 30)
    await tarea('Ajena en marcha', otra.user.id, 'in_progress', 20)
    await tarea('Pendiente, vieja', yo.user.id, 'pending', 15)
    await tarea('Ajena pendiente', otra.user.id, 'pending', 10)
    await tarea('Pendiente, reciente', yo.user.id, 'pending', 5)

    const response = await listar(client, yo.token, '?assignee=me')

    response.assertStatus(200)
    assert.deepEqual(titulos(response), [
      'En marcha, vieja',
      'Pendiente, reciente',
      'Pendiente, vieja',
    ])
  })

  test('una tarea que creé y ahora lleva otra persona no aparece', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    const creada = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${yo.token}`)
      .json({ title: 'La creé yo' })
    const task = await Task.findOrFail((creada.body().data as unknown as { id: number }).id)
    task.assigneeId = otra.user.id
    await task.save()

    const response = await listar(client, yo.token, '?assignee=me')

    response.assertStatus(200)
    assert.deepEqual(titulos(response), [])
  })

  test('una tarea que creó otra persona y ahora llevo yo aparece', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    const creada = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${otra.token}`)
      .json({ title: 'La creó Grace' })
    const task = await Task.findOrFail((creada.body().data as unknown as { id: number }).id)
    task.assigneeId = yo.user.id
    await task.save()

    const response = await listar(client, yo.token, '?assignee=me')

    response.assertStatus(200)
    assert.deepEqual(titulos(response), ['La creó Grace'])
  })

  test('cada cuenta recibe las suyas y ninguna de la otra', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    await tarea('De Ada', yo.user.id, 'pending')
    await tarea('De Grace', otra.user.id, 'pending')

    assert.deepEqual(titulos(await listar(client, yo.token, '?assignee=me')), ['De Ada'])
    assert.deepEqual(titulos(await listar(client, otra.token, '?assignee=me')), ['De Grace'])
  })

  test('una tarea que deja de ser mía ya no aparece', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    const task = await tarea('Revisar el informe', yo.user.id, 'pending')
    assert.deepEqual(titulos(await listar(client, yo.token, '?assignee=me')), [
      'Revisar el informe',
    ])

    const cambio = await client
      .patch(`/api/v1/tasks/${task.id}/assignee`)
      .header('Authorization', `Bearer ${yo.token}`)
      .json({ assigneeId: otra.user.id })
    cambio.assertStatus(200)

    assert.deepEqual(titulos(await listar(client, yo.token, '?assignee=me')), [])
  })

  test('consultar, con y sin filtros, no cambia ninguna tarea', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    await tarea('Mía', yo.user.id, 'pending', 10)
    await tarea('Ajena', otra.user.id, 'done', 5)
    const antes = await guardadas()

    for (const query of ['', '?assignee=me', '?status=done', '?assignee=me&status=pending']) {
      const response = await listar(client, yo.token, query)
      response.assertStatus(200)
    }

    assert.deepEqual(await guardadas(), antes)
  })

  test('«Mías» sin estado deja fuera las hechas', async ({ client, assert }) => {
    const { yo } = await dosCuentas(client)
    await tarea('Pendiente', yo.user.id, 'pending', 30)
    await tarea('En curso', yo.user.id, 'in_progress', 20)
    await tarea('Hecha', yo.user.id, 'done', 10)

    const response = await listar(client, yo.token, '?assignee=me')

    assert.deepEqual(titulos(response), ['En curso', 'Pendiente'])
  })

  test('«Mías» con un estado devuelve solo las mías en él')
    .with([...TASK_STATUSES])
    .run(async ({ client, assert }, status) => {
      const { yo, otra } = await dosCuentas(client)
      for (const each of TASK_STATUSES) {
        await tarea(`Mía ${each}`, yo.user.id, each)
        await tarea(`Ajena ${each}`, otra.user.id, each)
      }

      const response = await listar(client, yo.token, `?assignee=me&status=${status}`)

      response.assertStatus(200)
      assert.deepEqual(titulos(response), [`Mía ${status}`])
    })

  test('un valor no válido se rechaza señalando el filtro')
    .with(['inventado', 'ME', 'all', 'id-de-otra-cuenta'])
    .run(async ({ client, assert }, value) => {
      const { yo, otra } = await dosCuentas(client)
      await tarea('De Grace', otra.user.id, 'pending')
      // Ni siquiera el identificador de una cuenta que existe.
      const assignee = value === 'id-de-otra-cuenta' ? String(otra.user.id) : value

      const response = await listar(client, yo.token, `?assignee=${assignee}`)

      response.assertStatus(422)
      assert.equal(response.body().errors[0].field, 'assignee')
      assert.equal(response.body().errors[0].rule, 'enum')
      assert.notProperty(response.body(), 'data')
    })

  test('el filtro presente pero vacío es como no ponerlo', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    await tarea('De Ada', yo.user.id, 'pending', 10)
    await tarea('De Grace', otra.user.id, 'pending', 5)

    const response = await listar(client, yo.token, '?assignee=')

    response.assertStatus(200)
    assert.deepEqual(titulos(response), ['De Grace', 'De Ada'])
  })

  test('sin un token válido responde 401 y no devuelve tareas')
    .with(['?assignee=me', '?assignee=inventado'])
    .run(async ({ client, assert }, query) => {
      const { yo } = await dosCuentas(client)
      await tarea('De Ada', yo.user.id, 'pending')

      const anonima = await client.get(`/api/v1/tasks${query}`)
      anonima.assertStatus(401)
      assert.notProperty(anonima.body(), 'data')

      const falsa = await listar(client, 'no-es-un-token', query)
      falsa.assertStatus(401)
      assert.notProperty(falsa.body(), 'data')
    })

  test('el filtro de una cuenta no cambia lo que recibe otra', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    await tarea('De Ada', yo.user.id, 'pending', 10)
    await tarea('De Grace', otra.user.id, 'pending', 5)

    assert.deepEqual(titulos(await listar(client, yo.token, '?assignee=me')), ['De Ada'])

    const todas = ['De Grace', 'De Ada']
    assert.deepEqual(titulos(await listar(client, otra.token)), todas)
    assert.deepEqual(titulos(await listar(client, yo.token)), todas)
  })

  test('sin «Mías», dos cuentas con el mismo filtro de estado reciben lo mismo')
    .with([
      { query: '', esperadas: ['Pendiente de Grace', 'Pendiente de Ada'] },
      { query: '?status=pending', esperadas: ['Pendiente de Grace', 'Pendiente de Ada'] },
      { query: '?status=done', esperadas: ['Hecha de Grace', 'Hecha de Ada'] },
    ])
    .run(async ({ client, assert }, { query, esperadas }) => {
      const { yo, otra } = await dosCuentas(client)
      await tarea('Hecha de Ada', yo.user.id, 'done', 40)
      await tarea('Hecha de Grace', otra.user.id, 'done', 30)
      await tarea('Pendiente de Ada', yo.user.id, 'pending', 20)
      await tarea('Pendiente de Grace', otra.user.id, 'pending', 10)

      assert.deepEqual(titulos(await listar(client, yo.token, query)), esperadas)
      assert.deepEqual(titulos(await listar(client, otra.token, query)), esperadas)
    })

  test('la lista filtrada lleva las claves de siempre, sin email', async ({ client, assert }) => {
    const { yo } = await dosCuentas(client)
    await tarea('De Ada', yo.user.id, 'pending')

    const response = await listar(client, yo.token, '?assignee=me')
    const [task] = response.body().data as unknown as Record<string, unknown>[]

    assert.sameMembers(Object.keys(task), [
      'id',
      'title',
      'status',
      'createdAt',
      'updatedAt',
      'commentsCount',
      'assignee',
    ])
    assert.sameMembers(Object.keys(task.assignee as object), ['id', 'fullName', 'initials'])
  })

  test('ningún parámetro añadido permite pedir las de otra cuenta', async ({ client, assert }) => {
    const { yo, otra } = await dosCuentas(client)
    await tarea('De Ada', yo.user.id, 'pending')
    await tarea('De Grace', otra.user.id, 'pending')

    const query = `?assignee=me&assigneeId=${otra.user.id}&userId=${otra.user.id}`
    const response = await listar(client, yo.token, query)

    response.assertStatus(200)
    assert.deepEqual(titulos(response), ['De Ada'])
  })
})
