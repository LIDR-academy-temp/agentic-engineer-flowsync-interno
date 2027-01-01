# Design

## Context

Ver [proposal.md](./proposal.md) y [specs/tasks/spec.md](./specs/tasks/spec.md). Hoy `tasks.assignee_id` (obligatoria, `users.id`) solo se escribe al crear. `Task.assertAssignedTo` compara con el responsable actual, así que el permiso sigue al cambio sin tocarlo. No hay ninguna ruta que liste cuentas.

## Goals / Non-Goals

**Goals:** reutilizar el patrón «un cambio, un endpoint» y el transformer del responsable; sin dependencias ni migración.

**Non-Goals:** actualizaciones en vivo, paginar o buscar personas, componentes nuevos de shadcn y lo que deja fuera `requirement.md`.

## Decisions

### Datos

Sin cambios: no hay migración. Se escribe `tasks.assignee_id` y se leen `users.id`, `full_name` y `email`.

### Rutas

Las dos con sesión (`middleware.auth()`), sin comprobación de responsable.

| Ruta | Controlador | Cuerpo | Respuesta | Errores, por orden |
|---|---|---|---|---|
| `PATCH /api/v1/tasks/:id/assignee` | `TaskAssigneesController.update` (nuevo) | `{ "assigneeId": 2 }` | 200, forma de lista (`TaskTransformer`) | 401, 404, 422 |
| `GET /api/v1/users` | `UsersController.index` (nuevo) | — | 200, lista de `TaskAssignee` | 401 |

```json
200 { "data": [{ "id": 2, "fullName": "Grace Hopper", "initials": "GH" }] }
422 { "errors": [{ "message": "...", "rule": "database.exists", "field": "assigneeId" }] }
```

La primera va en el grupo `tasks` de `start/routes.ts`; la segunda, en un grupo nuevo `users` con el mismo middleware.

### Reasignar

- Como `TaskTitlesController`: `Task.findOrFail`, después `request.validateUsing`, asignar, `save()`, `load('assignee')` y `loadCount('comments')`.
- `updateTaskAssigneeValidator` en `app/validators/task.ts`: `assigneeId` numérico estricto (`vine.number({ strict: true })`), entero, que exista en `users.id` (regla `exists` de Lucid, la pareja de la `unique` de `validators/user.ts`). Confirmar ambas firmas en los `.d.ts` instalados.
- `save()` de Lucid solo escribe lo que cambia: asignar al actual no toca `updatedAt`, y no pisa un título o un estado guardados a la vez.
- Forma de lista y no detalle: así no hay que pedir `today`, y la pantalla solo toma `assignee` y `updatedAt`.

Se descartó un `update` genérico de la tarea (`backend/AGENTS.md` lo excluye).

### Personas

- `User.all()` completo y `TaskAssigneeTransformer`. No se recorta la consulta a `id` y `full_name`: `initials` necesita `email`, que el transformer no deja salir. No se usa `UserTransformer`.
- Orden en el controlador: `localeCompare(..., 'es')` sobre `fullName`; las nulas al final; a igualdad, por `id`. El `ORDER BY` de SQLite distingue mayúsculas, coloca mal las tildes y pondría las nulas primero.
- Sin paginar: el equipo es de 3 a 10 personas.

### OpenAPI

Decoradores en los dos controladores. En `app/openapi/schemas.ts`: `UpdateTaskAssigneeBody` y `TaskAssigneeListResponse`. Se regenera `docs/api/openapi.json`, y `.adonisjs/` arrancando el servidor.

### Pantalla

- `lib/api.ts`: `listUsers(token)` y `updateTaskAssignee(id, assigneeId, token)`; en `FIELD_LABELS`, `assigneeId: 'el responsable'`; en `translate`, `database.exists` → «Esa persona no existe.».
- `components/task-assignee-select.tsx`, nuevo: `<select>` nativo con `Label` «Responsable», botón «Guardar» y `FieldError`. Opción: «Grace Hopper (GH)» o «Sin nombre (XY)».
  - Carga las personas al montarse; «Cargando…» mientras tanto y, si falla, mensaje y «Reintentar», como `task-comments.tsx`.
  - Guarda en estado solo lo elegido y aún no guardado (`null` = nada elegido, se muestra el actual), así sigue a la tarea sin remontarse. Elegir al mostrado vuelve a `null`.
  - «Guardar» solo llama a la API si hay una elección y es distinta del responsable mostrado (que puede haber pasado a coincidir tras una recarga): si no, enviaría el de una pantalla quizá antigua. Tras guardar vuelve a `null`, salvo que entretanto se haya elegido a otra persona.
  - Mientras guarda, el botón no lleva `disabled`, que le quitaría el foco: lleva `aria-disabled`, su estilo atenuado y el envío se ignora.
  - Si el responsable actual no está en la lista (cuenta creada después de cargarla), se añade como opción.
- `pages/task-page.tsx`:
  - monta el selector bajo la cabecera, sea la tarea propia o no;
  - al guardar, copia `assignee` y `updatedAt` de la respuesta; `isMine` se recalcula solo. Un 404 activa `isGone`;
  - tras un 403 al cambiar título, fecha o borrar, vuelve a pedir la tarea (`api.getTask`) y la sustituye; si esa petición da 404, `isGone`; si falla por otra cosa, se pinta el error como hoy;
  - `TaskTitleEditor` lleva `key` según `isMine`: sin ella seguiría en modo edición al perder el permiso, porque `canEdit` solo se mira en lectura;
  - al recargar tras un 403 se limpia `dueDateError`, para que no reaparezca si la tarea vuelve a ser suya.

El mensaje de permiso tras recargar es el párrafo que ya muestra la tarea ajena (`NOT_ASSIGNEE_MESSAGE`). `tasks-page.tsx` y `task-item.tsx` no cambian. Se espera al servidor, sin pintado optimista, como el título. Con RNF-3: «Guardando…» responde al instante a la pulsación y la petición es una escritura local; así no se muestra un responsable, ni unos controles, que el servidor aún no ha confirmado.

### Documentación

| Documento | Qué cambia |
|---|---|
| `docs/capabilities/tasks/README.md` | Las dos rutas; `PATCH …/assignee` entre las que devuelven la forma de lista y cargan el número de comentarios; las reglas; «Las nueve operaciones» pasa a once y «Son seis» ficheros de tests, a ocho |
| `docs/architecture.md` | Las dos filas de la tabla de rutas y el grupo `users` entre los que exigen sesión |
| `docs/contexto.md` | La regla de roles planos: reasignar lo puede hacer cualquiera |
| `docs/prd/flowsync-mvp.md`, RF-25 | Fuera «se decide en…»: reasignar lo puede hacer cualquier cuenta |
| `docs/prd/flowsync-mvp.md`, PA-10 | Un desconocido sí puede borrar, asignándose antes la tarea |
| `docs/prd/flowsync-mvp.md`, PA-8 | Nota: decidido solo para borrado y reasignación; sigue abierto lo demás |
| `us-reasignar-responsable.md` | CA-6 y CA-11 dejan de ser `[PROPUESTO]`; la nota de estado y el punto de PA-8 recogen lo decidido |
| `us-fechas-vencimiento.md` | CA-18 deja de ser `[PROPUESTO]` (decisión 8) |

### Cómo se prueba

- `backend/tests/functional/tasks/reassign.spec.ts` y `people.spec.ts`, nuevos, con tres cuentas y el patrón de `permissions.spec.ts` (`withGlobalTransaction`).
- `permissions.spec.ts` y el resto no deben necesitar cambios.
- La pantalla, a mano con dos sesiones; `npm run lint && npm run build`.

## Risks / Trade-offs

- [Cualquiera, también un desconocido, se asigna una tarea y la borra] → Aceptado (decisión 2).
- [Quien pulsa «Guardar» con una elección antigua pisa otra reasignación] → Gana la última (decisión 12); el botón es explícito.
- [Una reasignación entre la comprobación y el guardado de un título deja pasar ese cambio] → Ventana de milisegundos; sin bloqueo.
- [Las iniciales de una cuenta sin nombre salen de su email] → Ya ocurre en la lista; no se cambia aquí.
- [Dos cuentas con el mismo nombre e iniciales se confunden] → Aceptado (decisión 4).
