import { test } from '@japa/runner'

test.group('Eval | cuerpo ilegible sin sesión', () => {
  test('responde 401 antes de leer el cuerpo', async ({ client }) => {
    const response = await client
      .patch('/api/v1/tasks/1/title')
      .header('Content-Type', 'application/json')
      .json('{roto' as any)

    response.assertStatus(401)
  })
})
