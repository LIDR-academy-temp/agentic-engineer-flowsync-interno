# Tasks

Los «criterios» se numeran por su orden en [`requirement.md`](./requirement.md) (1 a 12). Antes de empezar, el contrato tiene que estar aprobado (su commit).

## 1. Regla en la API

- [x] 1.1 Escribir `tests/functional/tasks/permissions.spec.ts` para los criterios 1 a 8, con dos cuentas en cada acción restringida, y quitar de `delete.spec.ts` y `title.spec.ts` los dos casos que afirman lo contrario. Hecha cuando `node ace test --files=permissions` falla en los casos de 403.
- [x] 1.2 Añadir `app/exceptions/not_task_assignee_exception.ts` y `Task.assertAssignedTo`, y llamarlo en `TasksController.destroy`, `TaskTitlesController` y `TaskDueDatesController` entre `findOrFail` y la validación (ver `design.md`). Hecha cuando `npm test` pasa entero.
- [x] 1.3 Añadir el 403 a los decoradores de las tres operaciones, reescribir sus descripciones y comentarios, ejecutar `npm run openapi:generate` y regenerar `.adonisjs/` con `npm run dev`, parándolo después. Hecha cuando `npm run openapi:check` pasa y `docs/api/openapi.json` trae el 403 en las tres.
- [x] 1.4 Reflejar la regla en `docs/capabilities/tasks/README.md` (tabla de reglas, códigos de respuesta y ficheros de tests) y en `docs/architecture.md`. Hecha cuando `rg "assertAssignedTo" docs` la encuentra en los dos.

## 2. Tarea ajena en la pantalla

- [x] 2.1 Añadir en `lib/api.ts` la constante con el texto de la decisión 8 y la rama 403 de `toApiError`. Hecha cuando `npm run build` pasa.
- [x] 2.2 En `pages/task-page.tsx` y `components/task-title-editor.tsx`, para una tarea ajena: texto visible, fecha de solo lectura y sin editar título ni borrar. Hecha cuando `npm run lint && npm run build` pasan. A mano: criterios 10 a 12.
- [x] 2.3 Anotar en `docs/capabilities/tasks/README.md` que la pantalla oculta esos controles. Hecha cuando la tabla de reglas nombra `pages/task-page.tsx` para ello.

## 3. Reglas de producto

- [x] 3.1 Actualizar `docs/contexto.md`, `docs/prd/flowsync-mvp.md` y `docs/requisitos/borrar-tarea.md` como dice `design.md`. Hecha cuando `rg -i "en revisión|propia o ajena|borrar cualquier tarea|cualquiera puede borrar|editan todo|requisito de E2-12|permiten a cualquiera|roles planos \(RF-10" docs/contexto.md docs/prd/flowsync-mvp.md` no devuelve nada y `rg "RF-25" docs/requisitos/borrar-tarea.md` encuentra la nota.
- [x] 3.2 Aplicar la tabla de historias de `design.md` en `docs/backlog/E2-gestion-tareas/`. Hecha cuando `rg -i -e "— Se puede (borrar|editar) una tarea ajena" -e "cualquiera puede|cualquiera edita|título de cualquier tarea|no comprueba propiedad|limitado de alguna forma|igual que si fuera mía|roles (son )?planos|otra persona ha borrado ya|otro le cambia el título|dos personas cambiando la fecha" docs/backlog/E2-gestion-tareas` no devuelve nada y `rg -i "permiso especial" docs/backlog/E2-gestion-tareas` solo devuelve `us-cambiar-estado.md` y `us-reasignar-responsable.md`.

## 4. Comprobación final

- [x] 4.1 Pasar `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check`. Hecha cuando los cuatro terminan bien.
- [x] 4.2 Pasar `cd frontend && npm run lint && npm run build`. Hecha cuando los dos terminan bien.
- [x] 4.3 Escribir en el resumen final los pasos para probar a mano con dos cuentas los criterios 10 a 12, separando lo comprobado de lo pendiente. Hecha cuando cada criterio del 1 al 12 aparece en una de las dos listas.

## Workflow follow-up

- La persona verifica y rellena `verification.md`.
- Al archivar, marcar la fila `permisos-sobre-tareas` de `docs/backlog.md` como hecha, corregir su enlace al requisito y anotar en `reasignar-responsable` el aviso de `requirement.md`.
