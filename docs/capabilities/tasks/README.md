# Capability: `tasks`

La lista de trabajo compartida del equipo: una sola lista con todas las tareas del espacio, donde
apuntar algo cuesta escribir un título y donde el responsable y el estado de cada tarea se leen sin
abrir nada.

> **Dónde está cada cosa.** Los criterios de aceptación viven en las historias del
> [backlog](../../backlog/README.md). Este README describe lo que se lee del código: qué rutas
> existen, qué acepta cada una, dónde se cumple cada regla y cómo se arranca y se prueba en local.

## Endpoints

Todos bajo `/api/v1`, declarados en [`backend/start/routes.ts`](../../../backend/start/routes.ts).
Todos exigen `Authorization: Bearer <token>`: el grupo lleva `.use(middleware.auth())`. El token sale
de `POST /api/v1/auth/login` o de `POST /api/v1/auth/signup`.

| Método y ruta | Entrada | Controlador | Devuelve |
|---|---|---|---|
| `GET /tasks` | `status` y `assignee=me` en query, opcionales | [`TasksController.index`](../../../backend/app/controllers/tasks_controller.ts) | `200` · lista de tareas |
| `POST /tasks` | `{ "title": "..." }` | [`TasksController.store`](../../../backend/app/controllers/tasks_controller.ts) | `201` · la tarea creada |
| `GET /tasks/:id` | `today=AAAA-MM-DD` en query, **obligatorio** | [`TasksController.show`](../../../backend/app/controllers/tasks_controller.ts) | `200` · la tarea con vencimiento |
| `PATCH /tasks/:id/status` | `{ "status": "pending \| in_progress \| done" }` | [`TaskStatusesController.update`](../../../backend/app/controllers/task_statuses_controller.ts) | `200` · la tarea ya cambiada |
| `PATCH /tasks/:id/title` | `{ "title": "..." }` | [`TaskTitlesController.update`](../../../backend/app/controllers/task_titles_controller.ts) | `200` · la tarea ya renombrada |
| `PATCH /tasks/:id/assignee` | `{ "assigneeId": 2 }` | [`TaskAssigneesController.update`](../../../backend/app/controllers/task_assignees_controller.ts) | `200` · la tarea con su responsable nuevo |
| `PUT /tasks/:id/due-date` | `{ "dueDate": "AAAA-MM-DD" \| null, "today": "AAAA-MM-DD" }` | [`TaskDueDatesController.update`](../../../backend/app/controllers/task_due_dates_controller.ts) | `200` · la tarea con vencimiento |
| `DELETE /tasks/:id` | nada | [`TasksController.destroy`](../../../backend/app/controllers/tasks_controller.ts) | `204` · sin cuerpo |
| `GET /tasks/:id/comments` | nada | [`TaskCommentsController.index`](../../../backend/app/controllers/task_comments_controller.ts) | `200` · todos los comentarios, del más antiguo al más reciente |
| `POST /tasks/:id/comments` | `{ "body": "..." }` | [`TaskCommentsController.store`](../../../backend/app/controllers/task_comments_controller.ts) | `201` · el comentario creado |
| `GET /users` | nada | [`UsersController.index`](../../../backend/app/controllers/users_controller.ts) | `200` · las personas a las que se puede asignar |

Toda respuesta con cuerpo va envuelta en `{ "data": ... }` por el serializer de
[`providers/api_provider.ts`](../../../backend/providers/api_provider.ts).

`GET /tasks` se acota por estado y por responsable, juntos o por separado. Por ejemplo,
`GET /tasks?assignee=me&status=pending` devuelve las tareas pendientes de la cuenta dueña del token.
`me` es el único valor de `assignee`: no se pueden pedir las de otra persona.

### Dos formas de tarea, no una

Son objetos distintos a propósito, no el mismo con campos opcionales:

- **Tarea de lista** — [`TaskTransformer`](../../../backend/app/transformers/task_transformer.ts).
  La devuelven `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id/status`, `PATCH /tasks/:id/title` y
  `PATCH /tasks/:id/assignee`. **No lleva vencimiento.**
  Es la única que lleva `commentsCount`.

  ```json
  { "id": 1, "title": "Revisar el informe", "status": "pending", "commentsCount": 0,
    "createdAt": "...", "updatedAt": "...",
    "assignee": { "id": 1, "fullName": "Ada Lovelace", "initials": "AL" } }
  ```

- **Tarea suelta** — [`TaskDetailTransformer`](../../../backend/app/transformers/task_detail_transformer.ts).
  La devuelven `GET /tasks/:id` y `PUT /tasks/:id/due-date`. Añade `dueDate` e `isOverdue`, y por eso
  son las dos únicas que exigen `today`.

  ```json
  { "id": 1, "title": "Revisar el informe", "status": "in_progress",
    "dueDate": "2026-08-19", "isOverdue": true,
    "createdAt": "...", "updatedAt": "...",
    "assignee": { "id": 1, "fullName": "Ada Lovelace", "initials": "AL" } }
  ```

El `assignee` sale siempre por
[`TaskAssigneeTransformer`](../../../backend/app/transformers/task_assignee_transformer.ts), que lo
recorta a `id`, `fullName` e `initials` — nunca el email. `GET /users` devuelve una lista de esa misma
forma: `{ "data": [{ "id": 2, "fullName": "Grace Hopper", "initials": "GH" }] }`.

### La forma de un comentario

Sale de [`TaskCommentTransformer`](../../../backend/app/transformers/task_comment_transformer.ts). El
`author` pasa por el mismo `TaskAssigneeTransformer` que el responsable.

```json
{ "id": 7, "body": "Falta el anexo.\nLo pido hoy.", "createdAt": "...",
  "author": { "id": 1, "fullName": "Ada Lovelace", "initials": "AL" } }
```

### El contrato, servido

Las once operaciones están anotadas con los decoradores de `@foadonis/openapi` sobre los propios
controladores, así que el documento servido en **`/api.json`** (y la interfaz en `/api`) lleva el
parámetro `status` con sus tres valores, el `assignee` con el suyo, el `today` obligatorio, los cuerpos de las escrituras y los
códigos `200`/`201`/`204`/`401`/`403`/`404`/`422` de cada operación, cada uno con la forma de lo que
devuelve. El `403` solo lo tienen borrar una tarea y cambiar su título o su fecha, que son cosa de su
responsable; las comprobaciones van por este orden: `401`, `404`, `403` y `422`. Reasignar no tiene
`403`: `401`, `404` y `422`.

Las formas que se repiten viven en
[`backend/app/openapi/schemas.ts`](../../../backend/app/openapi/schemas.ts) y se publican en
`components.schemas`, de manera que se describen una vez y cada respuesta las referencia con `$ref`.
`Task` y `TaskDetail` son dos componentes separados por el mismo motivo por el que hay dos
transformers: así el documento **no puede** enseñar el vencimiento en la lista.

Ese fichero es documentación, no validación: describe lo que los controladores ya hacen. Si cambia un
transformer o un validador, se actualiza en el mismo commit, se regenera la copia versionada en
[`docs/api/openapi.json`](../../api/openapi.json) con `npm run openapi:generate` y se sube también el
diff de `.adonisjs/`.

## Reglas de negocio: dónde vive cada una

Esta tabla no detalla las reglas; dice **dónde se cumplen**.

| Área | Implementada en |
|---|---|
| Crear con solo el título | `createTaskValidator` · [`validators/task.ts`](../../../backend/app/validators/task.ts) y `TasksController.store` |
| Título vacío, en blanco o recortado | `createTaskValidator`, con `trim()` antes de `minLength()` |
| Longitud máxima del título | `createTaskValidator`, `maxLength(200)` sobre el título ya recortado |
| Editar el título, con las mismas reglas que al crear | `updateTaskTitleValidator` y `taskTitle()` · `validators/task.ts`; `TaskTitlesController.update` |
| Responsable y estado los pone el sistema | `TasksController.store`: el validador no acepta esos campos |
| Alcance y orden de la lista | `DEFAULT_LIST_STATUSES` · [`models/task.ts`](../../../backend/app/models/task.ts) y `TasksController.index` |
| Qué se ve del responsable | `TaskAssigneeTransformer` |
| Los tres estados | `TASK_STATUSES` · `models/task.ts`, y `updateTaskStatusValidator` con `vine.enum` |
| Cambiar de estado, sin permisos por responsable | `TaskStatusesController.update` |
| Sesión obligatoria | `.use(middleware.auth())` sobre el grupo · `start/routes.ts` |
| Borrar, sin papelera | `TasksController.destroy`: la fila se elimina |
| Solo el responsable borra, cambia el título o cambia la fecha (`403`, antes de validar los datos) | `Task.assertAssignedTo()` · `models/task.ts` — **única definición en el servidor** —, que lanza [`NotTaskAssigneeException`](../../../backend/app/exceptions/not_task_assignee_exception.ts); la llaman `TasksController.destroy`, `TaskTitlesController` y `TaskDueDatesController` |
| En una tarea ajena abierta no se ofrece editar el título, cambiar la fecha ni borrar, y se dice por qué | [`pages/task-page.tsx`](../../../frontend/src/pages/task-page.tsx) y [`components/task-title-editor.tsx`](../../../frontend/src/components/task-title-editor.tsx); el texto, `NOT_ASSIGNEE_MESSAGE` en `lib/api.ts` |
| Borrar una tarea borra sus comentarios | `ON DELETE CASCADE` de `task_comments.task_id` · [`database/migrations/`](../../../backend/database/migrations/) |
| Número de comentarios en la forma de lista | `TaskTransformer`; lo cargan `TasksController.index` y `store`, `TaskStatusesController`, `TaskTitlesController` y `TaskAssigneesController` |
| Reasignar, cualquier cuenta con sesión y en cualquier estado | `TaskAssigneesController.update`, que **no** llama a `assertAssignedTo` |
| El responsable es obligatorio y es una cuenta registrada (`422`) | `updateTaskAssigneeValidator` · `validators/task.ts` |
| Asignar a quien ya la lleva no cambia nada | `save()` de Lucid solo escribe lo que cambia |
| Las personas a las que se puede asignar: todas, sin email, en orden de diccionario español y sin nombre al final | `UsersController.index` y `TaskAssigneeTransformer` |
| Borrar siempre se confirma, y solo desde la tarea abierta | [`components/task-delete-action.tsx`](../../../frontend/src/components/task-delete-action.tsx) |
| Actuar sobre una tarea que otra persona ha borrado | La API responde `404`; `pages/task-page.tsx` sustituye la tarea por el aviso y `pages/tasks-page.tsx` quita la fila |
| Fecha de vencimiento opcional | Columna `due_date` nulable · [`database/migrations/`](../../../backend/database/migrations/) |
| Poner, cambiar y quitar la fecha | `setTaskDueDateValidator` (con `dueDate` nulable) y `TaskDueDatesController.update` |
| Cuándo una tarea está vencida | `Task.isOverdueOn()` · `models/task.ts` — **única definición del sistema** |
| El día de referencia lo pone quien mira | `taskReferenceDayValidator`, obligatorio y sin valor por defecto |
| La lista no lleva vencimiento | Dos transformers separados, no uno con campos opcionales |
| Acotar por estado | `listTasksValidator` y la rama de `TasksController.index` |
| Filtro válido sin resultados ≠ filtro inválido | `listTasksValidator` usa `vine.enum`: un estado inventado da 422 y uno válido sin tareas, una lista vacía |
| Acotar a «Mías», con la cuenta del token y sin cambiar el orden | `TASK_ASSIGNEE_FILTERS` · `models/task.ts`, `listTasksValidator` y `TasksController.index` |
| Un responsable que no sea `me` da 422; `assignee=` vacío es no filtrar | `listTasksValidator` |
| «Todo el equipo» y «Mías», en la URL y combinables con el estado | [`components/task-assignee-filter.tsx`](../../../frontend/src/components/task-assignee-filter.tsx) y `pages/tasks-page.tsx` |
| Con «Mías» sin resultados, el mensaje habla de quien mira; si la lista no carga, no hay mensaje de vacío | `pages/tasks-page.tsx` |
| Volver de una tarea, también al borrarla, conserva los filtros | La query de la lista viaja en la dirección de la tarea: `components/task-item.tsx` y `pages/task-page.tsx` |
| Comentar y leer, sin permisos por responsable ni estado | `TaskCommentsController`, dentro del grupo con sesión |
| Texto del comentario: recortado, no vacío, máximo 2.000 | `createTaskCommentValidator` · `validators/task.ts` |
| El autor es el de la sesión | `TaskCommentsController.store`: el validador no acepta ese campo |
| Orden de los comentarios | `TaskCommentsController.index`: `createdAt` y, a igualdad, `id` |
| Comentar no cambia la tarea | `TaskCommentsController.store` crea el comentario sin guardar la tarea |
| Los comentarios no se editan ni se borran | No hay rutas para ello |
| Leer y escribir comentarios solo en la tarea abierta, como texto plano | [`components/task-comments.tsx`](../../../frontend/src/components/task-comments.tsx), montado por `pages/task-page.tsx` |
| Envío con botón o ⌘/Ctrl+Intro, sin doble envío, y sin perder el texto si falla | `components/task-comments.tsx` |
| El texto sin enviar se descarta al salir | `components/task-comments.tsx`: solo vive en su estado, con `key={task.id}` |
| Número de comentarios en cada fila, nada con cero | [`components/task-item.tsx`](../../../frontend/src/components/task-item.tsx) |
| Reasignar solo desde la tarea abierta, propia o ajena, con selector y «Guardar»; sin haber elegido a otra persona no se envía nada | [`components/task-assignee-select.tsx`](../../../frontend/src/components/task-assignee-select.tsx), montado por `pages/task-page.tsx` |
| Un fallo al cargar las personas o al guardar no oculta la tarea | `components/task-assignee-select.tsx`: mensaje y reintento en su sitio |
| Tras un `403` por haber dejado de ser el responsable, la tarea abierta se recarga y retira los controles | `reloadTask` en `pages/task-page.tsx`, y la `key` de `TaskTitleEditor` |

En el frontend, la capability vive en [`pages/tasks-page.tsx`](../../../frontend/src/pages/tasks-page.tsx),
[`pages/task-page.tsx`](../../../frontend/src/pages/task-page.tsx),
[`components/task-item.tsx`](../../../frontend/src/components/task-item.tsx),
[`components/task-comments.tsx`](../../../frontend/src/components/task-comments.tsx),
[`components/task-assignee-select.tsx`](../../../frontend/src/components/task-assignee-select.tsx),
[`components/task-filter.tsx`](../../../frontend/src/components/task-filter.tsx) y
[`components/task-assignee-filter.tsx`](../../../frontend/src/components/task-assignee-filter.tsx); las llamadas, todas
en [`lib/api.ts`](../../../frontend/src/lib/api.ts).

## Cómo se prueba en local

### Preparar el backend

```bash
cd backend
npm install
cp .env.example .env && node ace generate:key   # solo la primera vez
node ace migration:run                          # crea tmp/db.sqlite3
```

### Tests automáticos

```bash
node ace test                                   # todo
node ace test functional                        # solo la suite functional
node ace test --files=assignee                  # un fichero
node ace test --tests="el responsable llega con su nombre y sus iniciales"
```

Los tests de esta capability están en
[`backend/tests/functional/tasks/`](../../../backend/tests/functional/tasks/). Son diez:
`assignee.spec.ts`, lo que cada tarea muestra de su responsable; `title.spec.ts`, la edición del título; `filter.spec.ts`, el filtro por estado; `mine.spec.ts`, el filtro por responsable; `order.spec.ts`, el orden de la lista; `delete.spec.ts`, el borrado; `comments.spec.ts`, los comentarios; `permissions.spec.ts`, qué puede hacer con una tarea quien no es su responsable; `reassign.spec.ts`, el cambio de responsable; y `people.spec.ts`, la lista de personas. Todo lo demás está sin
cubrir, así que el verde de la suite **no** es señal de que la capability funcione.

Dos cosas que hay que saber antes de escribir un test aquí:

- La suite usa su propio fichero, `tmp/db.test.sqlite3`
  ([`config/database.ts`](../../../backend/config/database.ts)), que se migra al arrancar. Aísla cada
  test con `testUtils.db().withGlobalTransaction()` en un `group.each.setup`, como hacen los
  existentes.
- Un test por caso, con un título que diga qué comportamiento comprueba.

### A mano, contra el servidor real

```bash
node ace serve --hmr        # http://localhost:3333
```

En otra terminal, el recorrido completo de la capability:

```bash
# 1. Una cuenta y su token
TOKEN=$(curl -s -X POST http://localhost:3333/api/v1/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"fullName":"Ada Lovelace","email":"ada@example.com","password":"secreto123","passwordConfirmation":"secreto123"}' \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['data']['token'])")

# 2. Crear una tarea — 201
curl -s -X POST http://localhost:3333/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Revisar el informe"}'

# 3. La lista, sin filtro y acotada
curl -s http://localhost:3333/api/v1/tasks -H "Authorization: Bearer $TOKEN"
curl -s "http://localhost:3333/api/v1/tasks?status=pending" -H "Authorization: Bearer $TOKEN"
curl -s "http://localhost:3333/api/v1/tasks?assignee=me" -H "Authorization: Bearer $TOKEN"

# 4. Una tarea suelta — el día de referencia es obligatorio
curl -s "http://localhost:3333/api/v1/tasks/1?today=2026-08-20" -H "Authorization: Bearer $TOKEN"

# 5. Cambiar el título
curl -s -X PATCH http://localhost:3333/api/v1/tasks/1/title \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Revisar el informe anual"}'

# 6. Cambiar el estado
curl -s -X PATCH http://localhost:3333/api/v1/tasks/1/status \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"status":"in_progress"}'

# 7. Poner una fecha ya pasada: vuelve con isOverdue true
curl -s -X PUT http://localhost:3333/api/v1/tasks/1/due-date \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"dueDate":"2026-08-19","today":"2026-08-20"}'

# 8. Borrarla — 204, y no se puede recuperar
curl -s -i -X DELETE http://localhost:3333/api/v1/tasks/1 -H "Authorization: Bearer $TOKEN"
```

Ojo: esto **escribe en la base de datos de desarrollo**. Para dejarla como estaba, `node ace
migration:fresh`.

### La interfaz

```bash
cd frontend && npm install && npm run dev       # http://localhost:5173
```

La lista está en `/tasks`, una tarea en `/tasks/:id`, y los filtros viajan en la URL como `?status=` y
`?assignee=me`.
**El frontend no tiene runner de tests instalado**, así que lo que ocurre en la interfaz solo se
puede comprobar a mano.

### Antes de dar algo por terminado

```bash
cd backend  && npm run lint && npm run typecheck && node ace test
cd frontend && npm run lint && npm run build     # el typecheck del front vive en build
```
