# Design

## Context

Ver [proposal.md](./proposal.md) y los requisitos en [specs/tasks/spec.md](./specs/tasks/spec.md). Hoy hay tres tablas (`users`, `auth_access_tokens`, `tasks`), cada cambio sobre una tarea tiene su controlador y la lista y la tarea suelta usan transformers distintos.

## Goals / Non-Goals

**Goals:** añadir comentarios sin dependencias nuevas y sin tocar los datos de las tareas.

**Non-Goals:** editar o borrar comentarios, paginación, actualización en vivo y permisos (ver `requirement.md`).

## Decisions

### Datos

Tabla nueva `task_comments`, en una migración nueva:

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | increments | clave primaria |
| `task_id` | integer unsigned | obligatoria, `tasks.id`, `ON DELETE CASCADE`, con índice |
| `author_id` | integer unsigned | obligatoria, `users.id`, `ON DELETE CASCADE`, como `tasks.assignee_id` |
| `body` | text | obligatoria |
| `created_at` | timestamp | obligatoria |

Sin `updated_at`: no se editan. El borrado en cascada lo hace la base de datos (`better-sqlite3` compila con `SQLITE_DEFAULT_FOREIGN_KEYS=1`); así `TasksController.destroy` no cambia. Se descartó borrarlos desde el controlador: son dos escrituras que habría que envolver en una transacción.

Modelos: `app/models/task_comment.ts` (`TaskComment`, sobre el esquema generado, `belongsTo` `author` por `authorId`) y `hasMany` `comments` en `Task`. Se crea con `TaskComment.create`, sin guardar la tarea, para que su `updatedAt` no se mueva.

### Rutas

En el grupo `tasks` de `start/routes.ts`, que ya lleva `middleware.auth()`. No hay más autorización que la sesión.

| Ruta | Entrada | `TaskCommentsController` | Éxito | Errores |
|---|---|---|---|---|
| `GET /api/v1/tasks/:id/comments` | nada | `index` | 200, todos | 401, 404 |
| `POST /api/v1/tasks/:id/comments` | `{ "body": "..." }` | `store` | 201, el creado | 401, 404, 422 |

Como en `task_titles_controller.ts`, la tarea se busca (`findOrFail`) antes de validar el cuerpo. El autor sale de `auth.getUserOrFail()`; cualquier otro campo se ignora. No hay rutas para editar ni borrar.

### Forma de las respuestas

```json
{ "data": { "id": 7, "body": "Falta el anexo.\nLo pido hoy.", "createdAt": "2027-01-01T10:15:00.000+01:00",
            "author": { "id": 1, "fullName": "Ada Lovelace", "initials": "AL" } } }
```

`GET` devuelve `{ "data": [ ... ] }` ordenado por `createdAt` y, a igualdad, por `id`, ambos ascendentes, con el autor precargado. La forma sale de `task_comment_transformer.ts`, nuevo, que reutiliza `TaskAssigneeTransformer` para el autor: es exactamente lo que se puede enseñar (sin email). No se renombra.

### Validación

`createTaskCommentValidator` en `validators/task.ts`: `body` con `trim()`, `minLength(1)` y `maxLength(2000)`, en ese orden, como `taskTitle()`. Un `""` llega como `null` (`convertEmptyStringsToNull`) y falla por `required`; solo espacios falla por `minLength`. Ambos son 422.

La longitud es la de VineJS (`value.length`), igual que en el título: un emoji cuenta como dos. Un salto de línea escrito en el navegador cuenta como uno.

### Número de comentarios

`commentsCount` (número, `0` incluido) se añade **solo** a la forma de lista, `TaskTransformer`, leído de `$extras.comments_count`. Lo tienen que cargar sus cuatro usos: `withCount('comments')` en `TasksController.index`, y `loadCount('comments')` en `store`, `TaskStatusesController` y `TaskTitlesController`.

- `TaskDetailTransformer` no lo lleva: la tarea abierta enseña los propios comentarios.
- Se descartó una columna contador en `tasks`: habría que mantenerla y escribirla movería `updated_at`.

### OpenAPI y cliente

Decoradores en el controlador y, en `app/openapi/schemas.ts`, `TaskComment`, `TaskCommentResponse`, `TaskCommentListResponse`, `CreateTaskCommentBody` y `Task.commentsCount`. El autor reutiliza el esquema `TaskAssignee`. Se regenera `docs/api/openapi.json`, y `.adonisjs/` arrancando el servidor.

### Pantalla

- `lib/types.ts`: `TaskComment`; `Task.commentsCount`; `TaskDetail` pasa a partir de `Omit<Task, 'commentsCount'>`.
- `lib/api.ts`: `listTaskComments` y `createTaskComment`; `body: 'el comentario'` en `FIELD_LABELS`.
- `components/task-comments.tsx`, nuevo. Lo monta `task-page.tsx` encima de `TaskDeleteAction`, con `key={task.id}`; así salir o cambiar de tarea descarta el texto. Un 404, al leer o al enviar, avisa a la página, que ya tiene el estado «Esta tarea ya no existe».
- Estados: cargando; error de carga con «Reintentar»; vacío o lista; enviando. **El campo solo aparece con los comentarios cargados**, para no añadir a una lista que no se ve.
- `<textarea>` nativo con el estilo de `Input`: `components/ui/` no tiene área de texto y no se añade ninguna. Sin `maxLength` y sin validar en el cliente: el motivo lo da el servidor y se pinta con `FieldError`.
- ⌘/Ctrl+Intro se atiende en el campo y no hace nada si ya se está enviando (el botón desactivado no frena el atajo). Durante el envío el campo queda en solo lectura y después recupera el foco. Escape no borra el texto.
- El texto se pinta como nodo de React con `whitespace-pre-wrap break-words`: ni HTML ni enlaces. La fecha, con `Intl.DateTimeFormat('es-ES')` en la zona del navegador.
- `task-item.tsx`: «1 comentario» / «N comentarios» junto al responsable, sin que un nombre largo lo corte; nada con cero. `tasks-page.tsx` no cambia: ya vuelve a pedir la lista al montarse y sustituye la fila por la respuesta.
- `task-delete-action.tsx`: el texto nuevo de la confirmación.

### Cómo se prueba

- `backend/tests/functional/tasks/comments.spec.ts`, nuevo, cubre los criterios 1 a 14 del requisito, con el patrón de `delete.spec.ts` (`withGlobalTransaction`).
- La pantalla, criterios 15 a 30, a mano.

## Risks / Trade-offs

- [Cualquiera que se registre lee y escribe, y nada se puede borrar suelto] → Aceptado en las decisiones 8 y 16; se revisa antes de publicar.
- [El aviso de máximo empieza en minúscula] → Fallo conocido de `translate`, anotado en el backlog; no se arregla aquí.
- [Una migración futura que reconstruya `tasks` en SQLite podría borrar comentarios por la cascada] → Esta no lo hace; quien la escriba tiene que comprobarlo.
- [Sin paginación, una tarea muy comentada pesa] → Aceptado para un equipo de 3 a 10.

## Migration Plan

`node ace migration:run` crea la tabla vacía y regenera `database/schema.ts`; no hay datos que rellenar. Deshacerla borra los comentarios escritos, así que sobre la base de desarrollo lo decide la persona.
