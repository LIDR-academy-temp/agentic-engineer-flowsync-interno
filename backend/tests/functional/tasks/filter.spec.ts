import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Filtro por estado (historia FS-142): pedir un estado que no existe no es lo
 * mismo que no tener tareas en uno que sí.
 */
test.group('Tasks | filtro por estado', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function listar(client: any, status: string) {
    await User.create({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'secreto123',
    })
    const login = await client
      .post('/api/v1/auth/login')
      .json({ email: 'ada@example.com', password: 'secreto123' })

    return client
      .get(`/api/v1/tasks?status=${status}`)
      .header('Authorization', `Bearer ${login.body().data.token}`)
  }

  test('un estado inventado se rechaza señalando el campo', async ({ client, assert }) => {
    const response = await listar(client, 'inventado')

    response.assertStatus(422)
    assert.equal(response.body().errors[0].field, 'status')
  })

  test('un estado válido sin tareas devuelve una lista vacía', async ({ client, assert }) => {
    const response = await listar(client, 'done')

    response.assertStatus(200)
    assert.deepEqual(response.body().data, [])
  })
})
