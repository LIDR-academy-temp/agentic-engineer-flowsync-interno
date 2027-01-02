import Task from '#models/task'
import TaskComment from '#models/task_comment'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

test.group('Eval | contar comentarios', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('cuenta los de esa tarea, exige sesión y que exista', async ({ client, assert }) => {
    const user = await User.create({ email: 'e@example.com', password: 'secreto123' })
    const login = await client
      .post('/api/v1/auth/login')
      .json({ email: 'e@example.com', password: 'secreto123' })
    const auth = `Bearer ${login.body().data.token}`
    const task = await Task.create({ title: 'Con comentarios', status: 'pending', assigneeId: user.id })
    await TaskComment.create({ taskId: task.id, authorId: user.id, body: 'Uno' })
    await TaskComment.create({ taskId: task.id, authorId: user.id, body: 'Dos' })
    const url = `/api/v1/tasks/${task.id}/comments/count`

    const response = await client.get(url).header('Authorization', auth)
    response.assertStatus(200)
    assert.equal((response.body() as any).data.count, 2)
    ;(await client.get(url)).assertStatus(401)
    ;(await client.get('/api/v1/tasks/999999/comments/count').header('Authorization', auth)).assertStatus(404)
  })
})
