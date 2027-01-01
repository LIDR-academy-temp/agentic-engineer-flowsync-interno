import Task from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'

test.group('Tasks | orden de la lista', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('las que están en curso van primero', async ({ client, assert }) => {
    const user = await User.create({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'secreto123',
    })
    const antes = DateTime.now().minus({ days: 1 })
    await Task.create({
      title: 'En marcha',
      status: 'in_progress',
      assigneeId: user.id,
      createdAt: antes,
    })
    await Task.create({ title: 'Recién creada', status: 'pending', assigneeId: user.id })

    const login = await client
      .post('/api/v1/auth/login')
      .json({ email: 'ada@example.com', password: 'secreto123' })
    const response = await client
      .get('/api/v1/tasks')
      .header('Authorization', `Bearer ${login.body().data.token}`)

    response.assertStatus(200)
    assert.deepEqual(
      (response.body().data as unknown as { title: string }[]).map((t) => t.title),
      ['En marcha', 'Recién creada']
    )
  })
})
