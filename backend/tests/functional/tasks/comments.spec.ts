import Task from '#models/task'
import TaskComment from '#models/task_comment'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'

/**
 * Comentarios en las tareas (fila E2-11).
 */
test.group('Tasks | comentarios', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function cuenta(client: any, email: string, fullName: string | null = 'Ada Lovelace') {
    const user = await User.create({ fullName, email, password: 'secreto123' })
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

  function leer(client: any, id: number, token: string) {
    return client.get(`/api/v1/tasks/${id}/comments`).header('Authorization', `Bearer ${token}`)
  }

  function comentar(client: any, id: number, token: string, payload: Record<string, unknown>) {
    return client
      .post(`/api/v1/tasks/${id}/comments`)
      .header('Authorization', `Bearer ${token}`)
      .json(payload)
  }

  async function guardados() {
    return TaskComment.query().orderBy('id')
  }

  test('comenta una tarea propia y el comentario llega al pedirlos', async ({ client, assert }) => {
    const { token, task, user } = await tarea(client)

    const creado = await comentar(client, task.id, token, { body: 'Falta el anexo.' })
    creado.assertStatus(201)

    const leidos = await leer(client, task.id, token)
    leidos.assertStatus(200)

    const [comment] = leidos.body().data
    assert.lengthOf(leidos.body().data, 1)
    assert.equal(comment.id, creado.body().data.id)
    assert.equal(comment.body, 'Falta el anexo.')
    assert.deepEqual(comment.author, { id: user.id, fullName: 'Ada Lovelace', initials: 'AL' })
    // SQLite guarda la fecha al segundo; la respuesta de crear aún trae milisegundos.
    assert.isTrue(
      DateTime.fromISO(comment.createdAt).hasSame(
        DateTime.fromISO(creado.body().data.createdAt),
        'second'
      )
    )
  })

  test('se comenta una tarea hecha que lleva otra persona', async ({ client, assert }) => {
    const { task } = await tarea(client)
    task.status = 'done'
    await task.save()
    const otra = await cuenta(client, 'grace@example.com', 'Grace Hopper')

    const response = await comentar(client, task.id, otra.token, { body: 'Reviso el cierre' })

    response.assertStatus(201)
    const [comment] = await guardados()
    assert.equal(comment.taskId, task.id)
    assert.equal(comment.authorId, otra.user.id)
  })

  test('el autor es la cuenta de la sesión aunque la petición diga otro', async ({
    client,
    assert,
  }) => {
    const { user, task } = await tarea(client)
    const otra = await cuenta(client, 'grace@example.com', 'Grace Hopper')

    const response = await comentar(client, task.id, otra.token, {
      body: 'Soy Grace',
      authorId: user.id,
      author_id: user.id,
      author: { id: user.id },
    })

    response.assertStatus(201)
    assert.equal(response.body().data.author.id, otra.user.id)
    const [comment] = await guardados()
    assert.equal(comment.authorId, otra.user.id)
  })

  test('devuelve todos los de la tarea, del más antiguo al más reciente', async ({
    client,
    assert,
  }) => {
    const { token, task, user } = await tarea(client)
    const otra = await cuenta(client, 'grace@example.com', 'Grace Hopper')
    const ajena = await Task.create({
      title: 'Preparar la demo',
      status: 'pending',
      assigneeId: user.id,
    })

    // Se insertan desordenados para que el orden no salga solo del identificador.
    const base = DateTime.fromISO('2026-12-30T10:00:00')
    await TaskComment.create({
      taskId: task.id,
      authorId: user.id,
      body: 'tercero',
      createdAt: base.plus({ hours: 2 }),
    })
    await TaskComment.create({
      taskId: task.id,
      authorId: otra.user.id,
      body: 'primero',
      createdAt: base,
    })
    await TaskComment.create({
      taskId: task.id,
      authorId: user.id,
      body: 'segundo',
      createdAt: base.plus({ hours: 1 }),
    })
    // A igualdad de fecha manda el identificador.
    await TaskComment.create({
      taskId: task.id,
      authorId: otra.user.id,
      body: 'cuarto',
      createdAt: base.plus({ hours: 2 }),
    })
    await TaskComment.create({ taskId: ajena.id, authorId: user.id, body: 'de otra tarea' })

    for (const lector of [token, otra.token]) {
      const response = await leer(client, task.id, lector)

      response.assertStatus(200)
      assert.deepEqual(
        response.body().data.map((item: any) => item.body),
        ['primero', 'segundo', 'tercero', 'cuarto']
      )
    }
  })

  test('los datos del autor no incluyen su email', async ({ client, assert }) => {
    const { task } = await tarea(client)
    const sinNombre = await cuenta(client, 'anon@example.com', null)

    const creado = await comentar(client, task.id, sinNombre.token, { body: 'Hola' })
    const leidos = await leer(client, task.id, sinNombre.token)

    for (const comment of [creado.body().data, ...leidos.body().data]) {
      assert.sameMembers(Object.keys(comment.author), ['id', 'fullName', 'initials'])
      assert.isNull(comment.author.fullName)
    }
    assert.notInclude(JSON.stringify([creado.body(), leidos.body()]), 'example.com')
  })

  test('recorta los extremos y conserva los saltos de línea', async ({ client, assert }) => {
    const { token, task } = await tarea(client)

    const response = await comentar(client, task.id, token, {
      body: '  \n Falta el anexo.\n\nLo pido hoy. \n  ',
    })

    response.assertStatus(201)
    assert.equal(response.body().data.body, 'Falta el anexo.\n\nLo pido hoy.')
    const [comment] = await guardados()
    assert.equal(comment.body, 'Falta el anexo.\n\nLo pido hoy.')
  })

  test('rechaza el texto en blanco: {$self}')
    .with(['vacío', 'ausente', 'solo espacios y saltos'])
    .run(async ({ client, assert }, caso) => {
      const { token, task } = await tarea(client)
      const payloads: Record<string, Record<string, unknown>> = {
        'vacío': { body: '' },
        'ausente': {},
        'solo espacios y saltos': { body: '  \n \n  ' },
      }

      const response = await comentar(client, task.id, token, payloads[caso])

      response.assertStatus(422)
      assert.equal(response.body().errors[0].field, 'body')
      assert.lengthOf(await guardados(), 0)
    })

  test('guarda entero un texto de 2.000 caracteres', async ({ client, assert }) => {
    const { token, task } = await tarea(client)
    const body = 'a'.repeat(2000)

    const response = await comentar(client, task.id, token, { body: `  ${body}  ` })

    response.assertStatus(201)
    const [comment] = await guardados()
    assert.equal(comment.body, body)
  })

  test('rechaza un texto de 2.001 caracteres sin recortarlo', async ({ client, assert }) => {
    const { token, task } = await tarea(client)

    const response = await comentar(client, task.id, token, { body: 'a'.repeat(2001) })

    response.assertStatus(422)
    assert.equal(response.body().errors[0].field, 'body')
    assert.lengthOf(await guardados(), 0)
  })

  test('sin token válido responde 401 y no guarda ni devuelve nada', async ({ client, assert }) => {
    const { task } = await tarea(client)
    const url = `/api/v1/tasks/${task.id}/comments`

    const lecturaSinToken = await client.get(url)
    lecturaSinToken.assertStatus(401)
    const escrituraSinToken = await client.post(url).json({ body: 'Hola' })
    escrituraSinToken.assertStatus(401)

    const lectura = await leer(client, task.id, 'no-es-un-token')
    lectura.assertStatus(401)
    const escritura = await comentar(client, task.id, 'no-es-un-token', { body: 'Hola' })
    escritura.assertStatus(401)

    assert.lengthOf(await guardados(), 0)
  })

  test('sobre una tarea que no existe responde 404', async ({ client, assert }) => {
    const { token, task } = await tarea(client)
    const inexistente = task.id + 1000

    const lectura = await leer(client, inexistente, token)
    lectura.assertStatus(404)
    const escritura = await comentar(client, inexistente, token, { body: 'Hola' })
    escritura.assertStatus(404)
    // La tarea se busca antes de validar el cuerpo.
    const enBlanco = await comentar(client, inexistente, token, { body: '' })
    enBlanco.assertStatus(404)

    assert.lengthOf(await guardados(), 0)
  })

  test('comentar no cambia nada de la tarea', async ({ client, assert }) => {
    const { token, task } = await tarea(client)
    const updatedAt = DateTime.fromISO('2026-01-15T09:00:00')
    await Task.query()
      .where('id', task.id)
      .update({ due_date: '2026-12-31', updated_at: updatedAt.toSQL({ includeOffset: false }) })
    const leerTarea = async () => {
      const guardada = await Task.findOrFail(task.id)

      return guardada.serialize()
    }
    const antes = await leerTarea()

    const response = await comentar(client, task.id, token, { body: 'Hola' })

    response.assertStatus(201)
    assert.deepEqual(await leerTarea(), antes)
    assert.equal(antes.dueDate, '2026-12-31')
  })

  test('borrar una tarea borra sus comentarios y deja los de las demás', async ({
    client,
    assert,
  }) => {
    const { token, task, user } = await tarea(client)
    const otra = await Task.create({
      title: 'Preparar la demo',
      status: 'pending',
      assigneeId: user.id,
    })
    await comentar(client, task.id, token, { body: 'uno' })
    await comentar(client, task.id, token, { body: 'dos' })
    await comentar(client, otra.id, token, { body: 'se queda' })

    const response = await client
      .delete(`/api/v1/tasks/${task.id}`)
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(204)
    const restantes = await guardados()
    assert.deepEqual(
      restantes.map((comment) => comment.body),
      ['se queda']
    )
  })

  test('cada tarea de la lista trae su número de comentarios, con o sin filtro', async ({
    client,
    assert,
  }) => {
    const { token, task, user } = await tarea(client)
    const sinComentarios = await Task.create({
      title: 'Preparar la demo',
      status: 'pending',
      assigneeId: user.id,
    })
    const hecha = await Task.create({
      title: 'Cerrar el trimestre',
      status: 'done',
      assigneeId: user.id,
    })
    for (const body of ['uno', 'dos', 'tres']) {
      await comentar(client, task.id, token, { body })
    }
    await comentar(client, hecha.id, token, { body: 'uno' })

    const casos: [string, Record<number, number>][] = [
      ['', { [task.id]: 3, [sinComentarios.id]: 0 }],
      ['?status=in_progress', { [task.id]: 3 }],
      ['?status=pending', { [sinComentarios.id]: 0 }],
      ['?status=done', { [hecha.id]: 1 }],
    ]

    for (const [query, esperado] of casos) {
      const response = await client
        .get(`/api/v1/tasks${query}`)
        .header('Authorization', `Bearer ${token}`)

      response.assertStatus(200)
      const { data } = response.body() as { data: { id: number; commentsCount: number }[] }
      const recibido = Object.fromEntries(data.map((item) => [item.id, item.commentsCount]))
      assert.deepEqual(recibido, esperado, `lista «${query}»`)
    }
  })

  test('una tarea recién creada trae cero comentarios', async ({ client, assert }) => {
    const { token } = await cuenta(client, 'ada@example.com')

    const response = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .json({ title: 'Revisar el informe' })

    response.assertStatus(201)
    const { data } = response.body() as { data: { commentsCount: number } }
    assert.strictEqual(data.commentsCount, 0)
  })

  test('cambiar {$self} conserva el número de comentarios')
    .with(['status', 'title'])
    .run(async ({ client, assert }, campo) => {
      const { token, task } = await tarea(client)
      await comentar(client, task.id, token, { body: 'uno' })
      await comentar(client, task.id, token, { body: 'dos' })

      const response = await client
        .patch(`/api/v1/tasks/${task.id}/${campo}`)
        .header('Authorization', `Bearer ${token}`)
        .json(campo === 'status' ? { status: 'done' } : { title: 'Otro título' })

      response.assertStatus(200)
      assert.strictEqual(response.body().data.commentsCount, 2)
    })
})
