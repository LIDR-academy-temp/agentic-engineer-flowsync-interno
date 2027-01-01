import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * La lista de personas a las que se puede asignar una tarea (historia E2-7).
 */
test.group('Tasks | personas', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string, fullName: string | null) {
    const user = await User.create({ fullName, email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })

    return { user, token: login.body().data.token as string }
  }

  function personas(client: any, token: string) {
    return client.get('/api/v1/users').header('Authorization', `Bearer ${token}`)
  }

  test('llegan todas las cuentas, la propia incluida, sin email ni fechas', async ({
    client,
    assert,
  }) => {
    const ada = await cuenta(client, 'ada@example.com', 'Ada Lovelace')
    const anonima = await cuenta(client, 'sin-nombre@example.com', null)

    const response = await personas(client, ada.token)

    response.assertStatus(200)
    const { data } = response.body()
    assert.deepEqual(data, [
      { id: ada.user.id, fullName: 'Ada Lovelace', initials: 'AL' },
      { id: anonima.user.id, fullName: null, initials: 'SE' },
    ])
    // El juego de claves exacto, no solo la ausencia del email.
    for (const persona of data) {
      assert.deepEqual(Object.keys(persona).sort(), ['fullName', 'id', 'initials'])
    }
    assert.notInclude(JSON.stringify(data), '@example.com')
  })

  test('van en orden de diccionario español y sin nombre al final', async ({ client, assert }) => {
    // 'Ñandú' detrás de 'Nuria' es lo que distingue el orden español: en otros
    // idiomas la ñ es una n acentuada y 'Ñandú' iría delante.
    const nombres = [null, 'zoe', 'Óscar', 'beatriz', 'Nuria', null, 'Álvaro', 'Ñandú', 'Ana']
    const creadas = []
    for (const [i, fullName] of nombres.entries()) {
      creadas.push(await cuenta(client, `persona${i}@example.com`, fullName))
    }

    const response = await personas(client, creadas[0].token)

    response.assertStatus(200)
    assert.deepEqual(
      response.body().data.map((persona: any) => persona.fullName),
      ['Álvaro', 'Ana', 'beatriz', 'Nuria', 'Ñandú', 'Óscar', 'zoe', null, null]
    )
  })

  test('a igualdad de nombre, por identificador', async ({ client, assert }) => {
    const primera = await cuenta(client, 'uno@example.com', 'Ada Lovelace')
    const anonima = await cuenta(client, 'dos@example.com', null)
    const segunda = await cuenta(client, 'tres@example.com', 'Ada Lovelace')
    const otraAnonima = await cuenta(client, 'cuatro@example.com', null)

    const response = await personas(client, primera.token)

    response.assertStatus(200)
    assert.deepEqual(
      response.body().data.map((persona: any) => persona.id),
      [primera.user.id, segunda.user.id, anonima.user.id, otraAnonima.user.id]
    )
  })

  test('sin token válido responde 401 y no llega ninguna', async ({ client, assert }) => {
    await cuenta(client, 'ada@example.com', 'Ada Lovelace')

    const responses = [await client.get('/api/v1/users'), await personas(client, 'no-es-un-token')]

    for (const response of responses) {
      response.assertStatus(401)
      assert.notProperty(response.body(), 'data')
    }
  })
})
