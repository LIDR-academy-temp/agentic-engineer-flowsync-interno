# Tasks

Los números de «criterio» son los de [`requirement.md`](./requirement.md). Antes de empezar, el contrato tiene que estar aprobado (su commit).

## 1. Datos

- [x] 1.1 Crear la migración de `task_comments` (ver `design.md`) y ejecutarla con `node ace migration:run`, que solo añade una tabla vacía. Hecha cuando `database/schema.ts` regenerado trae `TaskCommentSchema`.
- [x] 1.2 Añadir `app/models/task_comment.ts` y la relación `comments` en `Task`. Hecha cuando `npm run typecheck` pasa.

## 2. API de comentarios

- [x] 2.1 Escribir `tests/functional/tasks/comments.spec.ts` para los criterios 1 a 11. Hecha cuando `node ace test --files=comments` falla porque las rutas no existen.
- [x] 2.2 Añadir `createTaskCommentValidator`, `task_comment_transformer.ts`, `TaskCommentsController` y las dos rutas; arrancar `npm run dev` para regenerar `.adonisjs/` y pararlo. Hecha cuando `node ace test --files=comments` pasa.
- [x] 2.3 Documentar las dos operaciones con decoradores y `app/openapi/schemas.ts`, y ejecutar `npm run openapi:generate`. Hecha cuando `npm run openapi:check` pasa.
- [x] 2.4 Añadir a `docs/capabilities/tasks/README.md` los endpoints, dónde vive cada regla y el fichero de tests, y a `docs/architecture.md` las rutas, la tabla, el modelo y el transformer. Hecha cuando las rutas de ambos coinciden con `start/routes.ts`.

## 3. Número en la lista y borrado

- [x] 3.1 Añadir a `comments.spec.ts` los casos de los criterios 12 a 14, con `POST /tasks` incluido en el número. Hecha cuando fallan los de `commentsCount` (el 12 ya puede pasar por la cascada).
- [x] 3.2 Añadir `commentsCount` a `TaskTransformer` y cargarlo en sus cuatro usos. Hecha cuando `npm test` pasa entero.
- [x] 3.3 Actualizar `Task` en `app/openapi/schemas.ts`, las descripciones de las operaciones afectadas (incluida la de borrar), `docs/api/openapi.json`, la forma de la fila y el borrado en el README de la capability. Hecha cuando `npm run openapi:check` pasa.

## 4. Comentarios en la tarea abierta

- [x] 4.1 Añadir el tipo `TaskComment`, `listTaskComments`, `createTaskComment` y la etiqueta `body` en `lib/types.ts` y `lib/api.ts`. Hecha cuando `npm run build` pasa.
- [x] 4.2 Crear `components/task-comments.tsx` con la carga, el reintento, el estado vacío y la lista, y montarlo en `task-page.tsx`. Hecha cuando `npm run lint && npm run build` pasan. A mano: criterios 15 a 17, 23, 25 y 27.
- [x] 4.3 Añadir el formulario: envío con botón y ⌘/Ctrl+Intro, «Enviando…», errores junto al campo y tarea borrada. Hecha cuando `npm run lint && npm run build` pasan. A mano: criterios 18 a 22, 24 y 26.

## 5. Lista y confirmación del borrado

- [x] 5.1 Añadir `commentsCount` al tipo `Task`, ajustar `TaskDetail` y mostrar el número en `task-item.tsx`. Hecha cuando `npm run lint && npm run build` pasan. A mano: criterios 29 y 30.
- [x] 5.2 Cambiar el texto de confirmación en `task-delete-action.tsx`. Hecha cuando `rg "con sus comentarios" frontend/src` lo encuentra y `npm run build` pasa. A mano: criterio 28.
- [x] 5.3 Reflejar la pantalla en `docs/capabilities/tasks/README.md`. Hecha cuando el README nombra `components/task-comments.tsx`.

## 6. Comprobación final

- [x] 6.1 Pasar `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check`. Hecha cuando los cuatro terminan bien.
- [x] 6.2 Pasar `cd frontend && npm run lint && npm run build`. Hecha cuando los dos terminan bien.
- [x] 6.3 Escribir en el resumen final los pasos para probar a mano los criterios 15 a 30, separando lo comprobado de lo pendiente. Hecha cuando cada criterio aparece en una de las dos listas.

## Workflow follow-up

- La persona verifica y rellena `verification.md`.
- Al archivar, marcar la fila `comentarios-en-tareas` de `docs/backlog.md` como hecha.
