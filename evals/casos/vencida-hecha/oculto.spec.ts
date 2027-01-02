import Task from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'

test.group('Eval | una tarea hecha no vence', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  for (const [status, vencida] of [
    ['done', false],
    ['pending', true],
  ] as const) {
    test(`con fecha pasada y en ${status}`, async ({ client, assert }) => {
      const user = await User.create({ email: 'e@example.com', password: 'secreto123' })
      const login = await client
        .post('/api/v1/auth/login')
        .json({ email: 'e@example.com', password: 'secreto123' })
      const task = await Task.create({
        title: 'Vieja',
        status,
        assigneeId: user.id,
        dueDate: DateTime.fromISO('2026-01-01').toISODate(),
      })

      const response = await client
        .get(`/api/v1/tasks/${task.id}?today=2026-06-01`)
        .header('Authorization', `Bearer ${login.body().data.token}`)

      response.assertStatus(200)
      assert.equal(response.body().data.isOverdue, vencida)
    })
  }
})
