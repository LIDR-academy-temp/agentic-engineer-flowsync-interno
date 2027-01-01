# Design

## Context

Ver [proposal.md](./proposal.md) y los requisitos en [specs/tasks/spec.md](./specs/tasks/spec.md). Hoy la única protección es `middleware.auth()` sobre el grupo `tasks`: no hay ninguna autorización por tarea ni librería que la haga. Cada cambio tiene su controlador, y la tarea ya guarda `assignee_id`, que la API devuelve como `assignee.id`.

## Goals / Non-Goals

**Goals:** una sola definición de la regla, comprobada en el servidor, sin dependencias nuevas.

**Non-Goals:** un sistema de permisos general (roles, políticas) y lo que deja fuera `requirement.md`.

## Decisions

### Datos

Sin cambios: no hay migración. La regla lee `tasks.assignee_id` (obligatoria, `users.id`).

### Dónde vive la regla

- `Task.assertAssignedTo(userId)` en `app/models/task.ts`: lanza si `assigneeId` no es ese usuario. Es la única definición.
- `app/exceptions/not_task_assignee_exception.ts`, nuevo: estado 403, el texto de la decisión 8 y su propio `handle`, que responde `{ "errors": [{ "message": "..." }] }`, la forma de `ErrorResponse`. Sin `handle`, el manejador por defecto no usa esa forma.

Se descartó `@adonisjs/bouncer` (dependencia nueva para una sola regla) y un middleware por ruta (tendría que buscar la tarea que el controlador ya busca).

### Rutas y autorización

No hay rutas nuevas. Todas siguen dentro del grupo con sesión.

| Ruta | Controlador | Quién | Errores, por orden |
|---|---|---|---|
| `DELETE /api/v1/tasks/:id` | `TasksController.destroy` | responsable | 401, 404, **403** |
| `PATCH /api/v1/tasks/:id/title` | `TaskTitlesController.update` | responsable | 401, 404, **403**, 422 |
| `PUT /api/v1/tasks/:id/due-date` | `TaskDueDatesController.update` | responsable | 401, 404, **403**, 422 |
| `PATCH /api/v1/tasks/:id/status` | `TaskStatusesController.update` | cualquiera | sin cambios |
| `GET`/`POST` de tareas y comentarios | sin cambios | cualquiera | sin cambios |

En los tres controladores el orden es: `Task.findOrFail`, `task.assertAssignedTo(auth.getUserOrFail().id)` y, después, `request.validateUsing`. Así sale el orden 401, 404, 403, 422. Las respuestas de éxito no cambian.

```json
403 { "errors": [{ "message": "Solo su responsable puede cambiar el título o la fecha, o borrarla" }] }
```

### OpenAPI

Un `@ApiResponse` 403 con `ErrorResponse` en las tres operaciones, y se reescriben las descripciones y comentarios que hoy dicen que cualquiera puede. Se regenera `docs/api/openapi.json`, y `.adonisjs/` arrancando el servidor.

### Pantalla

- `lib/api.ts`: constante exportada con el texto de la decisión 8, y rama 403 en `toApiError` que la usa.
- `pages/task-page.tsx`: `isMine = task.assignee.id === user?.id`, con `user` de `useAuth()`. Si no es mía:
  - el texto se muestra bajo la línea del responsable, sin estilo de error;
  - la fecha es texto, no un campo desactivado: «Vence el …» o «Esta tarea no tiene fecha de vencimiento.», sin «Quitar fecha»;
  - no se monta `TaskDeleteAction`.
- `components/task-title-editor.tsx`: propiedad `canEdit`; sin ella no hay botón «Editar título». Se actualiza su comentario.
- `tasks-page.tsx`, `task-item.tsx` y `task-comments.tsx` no cambian.

Ocultar controles es comodidad; quien protege es la API.

### Documentación

Además de OpenAPI, el README de la capability y `docs/architecture.md`:

- `docs/contexto.md`: la regla de roles planos pasa a decir qué puede hacer solo el responsable.

Historias de `docs/backlog/E2-gestion-tareas/`. Los criterios conservan su número:

| Historia | Sitio | Qué pasa |
|---|---|---|
| `us-borrar-tarea` | Nota de introducción | Se reescribe: solo el responsable borra, y nadie puede deshacerlo |
| `us-borrar-tarea` | CA-3 | Se invierte: «No se puede borrar una tarea ajena»; se rechaza y la tarea sigue |
| `us-borrar-tarea` | CA-11 y su motivo | Se reescribe: la tarea ya se borró desde otra sesión de la misma cuenta, no por otra persona. Sigue `[PROPUESTO]` |
| `us-borrar-tarea` | «Si borrar debería estar limitado» | Se retira: ya está decidido |
| `us-editar-titulo` | Historia | «El título de cualquier tarea» pasa a ser el de las tareas que llevo |
| `us-editar-titulo` | CA-3 | Se invierte: «No se puede editar una tarea ajena»; se rechaza y conserva el título |
| `us-editar-titulo` | Motivo de CA-10 | Se reescribe sin «cualquiera edita tareas ajenas»; el criterio no cambia |
| `us-editar-titulo` | «Qué ve alguien que tiene la tarea abierta y editando» | El cambio a la vez ya no lo hace «otro», sino otra sesión del responsable. Sigue pendiente de PA-8 |
| `us-fechas-vencimiento` | «Dos personas cambiando la fecha» | Pasa a ser dos sesiones del responsable. Sigue pendiente de PA-8 |
| `us-fechas-vencimiento` | CA-17, título y motivo | Se invierte: «Solo el responsable puede poner o quitar la fecha». Deja de ser `[PROPUESTO]` (decisión 4) |
| `us-fechas-vencimiento` | FS-118.3, comprobación de sesión | Se reescribe: fijar o retirar exige ser el responsable; consultar no comprueba propiedad |
| `us-abrir-tarea` | CA-8 | Se reescribe: una tarea ajena se abre y muestra los mismos datos, sin las tres acciones (decisión 10) |
| `us-abrir-tarea` | Motivo de CA-10 | Se reescribe sin «roles planos»; el criterio no cambia |

Lo que dicen estas historias sobre cambiar el estado y reasignar no se toca.

PRD y requisitos:

| Documento | Sitio | Qué pasa |
|---|---|---|
| `docs/prd/flowsync-mvp.md` | Alcance 7 y supuesto 2 | Se reescriben: título, fecha y borrado son del responsable; se quita «en revisión» |
| `docs/prd/flowsync-mvp.md` | RF-11 y RF-12 | Fuera «propia o ajena»: solo el responsable |
| `docs/prd/flowsync-mvp.md` | RF-25 | Dice lo decidido, en lugar de remitir a que se defina |
| `docs/prd/flowsync-mvp.md` | PA-2 y PA-10 | Se corrige que cualquiera pueda borrar cualquier tarea. La papelera y la publicación siguen abiertas |
| `docs/prd/flowsync-mvp.md` | PA-8 | Las colisiones ya no se atribuyen a que cualquiera edite o borre (RF-11, RF-12). Sigue abierto |
| `docs/requisitos/borrar-tarea.md` | Cabecera | Nota: RF-25 sustituye las decisiones 1 y 14 y el criterio 2. El texto cerrado no se reescribe |

`docs/prd/alcance-mvp.md` no se toca: es el acuerdo fechado, y su cabecera ya anota la revisión de RF-25.

### Cómo se prueba

- `backend/tests/functional/tasks/permissions.spec.ts`, nuevo, con dos cuentas y el patrón de `delete.spec.ts` (`withGlobalTransaction`). Cubre los criterios de API, incluido el cambio de estado ajeno, que hoy no tiene test.
- Salen «se puede borrar la tarea que lleva otra persona» (`delete.spec.ts`) y «se puede editar la tarea de otra persona» (`title.spec.ts`).
- Comentar una tarea ajena ya lo cubre `comments.spec.ts`.
- La pantalla, a mano con dos cuentas.

## Risks / Trade-offs

- [Si el responsable no está, nadie más puede borrar su tarea ni cambiar título o fecha] → Aceptado en la decisión 7, hasta que exista la reasignación.
- [La reasignación de E2-7 permitiría asignarse una tarea ajena y después borrarla] → Fuera de este change; se anota en su fila del backlog al archivar.
- [Una pestaña abierta con el frontend anterior sigue ofreciendo los controles] → La API rechaza, y se ve un error genérico hasta recargar.
