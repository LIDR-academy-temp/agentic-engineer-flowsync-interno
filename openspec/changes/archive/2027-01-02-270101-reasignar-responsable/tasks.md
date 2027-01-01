# Tasks

Antes de empezar, el contrato tiene que estar aprobado (`approval.md`) y `node scripts/sdd/check.mjs` sin errores.

## 1. API

- [x] 1.1 Escribir `tests/functional/tasks/reassign.spec.ts` y `people.spec.ts` con los escenarios de API del delta (reasignar, orden de comprobaciones, personas). Hecha cuando `node ace test --files=reassign` y `--files=people` fallan porque las rutas no existen.
- [x] 1.2 Añadir `updateTaskAssigneeValidator`, `TaskAssigneesController` y su ruta, y `UsersController` y la suya (ver `design.md`). Regenerar `.adonisjs/` arrancando `npm run dev` y pararlo. Hecha cuando `npm test` pasa entero y `git diff backend/.adonisjs` trae las dos rutas.
- [x] 1.3 Anotar los dos controladores, añadir sus esquemas en `app/openapi/schemas.ts` y ejecutar `npm run openapi:generate`. Hecha cuando `npm run openapi:check` pasa.
- [x] 1.4 Aplicar a `docs/capabilities/tasks/README.md` y `docs/architecture.md` sus filas de la tabla «Documentación» de `design.md`. Hecha cuando `rg "tasks/:id/assignee" docs` la encuentra en los dos y `rg "Las nueve operaciones|Son seis" docs/capabilities` no devuelve nada.

## 2. Pantalla

- [x] 2.1 Añadir en `lib/api.ts` `listUsers`, `updateTaskAssignee`, la etiqueta de `assigneeId` y el mensaje de `database.exists`. Hecha cuando `npm run build` pasa.
- [x] 2.2 Crear `components/task-assignee-select.tsx` y montarlo en `pages/task-page.tsx`, con sus estados de carga, guardado y error. Hecha cuando `npm run lint && npm run build` pasan. A mano: escenarios de «Reasignar desde la tarea abierta» y «Un fallo al reasignar no oculta la tarea».
- [x] 2.3 En `pages/task-page.tsx`, recargar la tarea tras un 403 al cambiar título, fecha o borrar, y dar `key` a `TaskTitleEditor`. Hecha cuando `npm run lint && npm run build` pasan. A mano, con dos sesiones: escenarios de «Actuar cuando la tarea ya se ha reasignado», incluido el título con el editor abierto.
- [x] 2.4 Anotar la pantalla en la tabla de reglas de `docs/capabilities/tasks/README.md`. Hecha cuando la tabla nombra `components/task-assignee-select.tsx`.

## 3. Reglas de producto

- [x] 3.1 Actualizar `docs/contexto.md` y `docs/prd/flowsync-mvp.md` como dice `design.md`. Hecha cuando `rg "se decide en .reasignar-responsable|un desconocido ya no puede borrar" docs/contexto.md docs/prd/flowsync-mvp.md` no devuelve nada.
- [x] 3.2 Actualizar `us-reasignar-responsable.md` y CA-18 de `us-fechas-vencimiento.md`. Hecha cuando `rg "(CA-6|CA-11|CA-18) .*PROPUESTO" docs/backlog/E2-gestion-tareas/us-reasignar-responsable.md docs/backlog/E2-gestion-tareas/us-fechas-vencimiento.md` no devuelve nada.

## 4. Comprobación final

- [x] 4.1 Pasar `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check`. Hecha cuando los cuatro terminan bien.
- [x] 4.2 Pasar `cd frontend && npm run lint && npm run build`. Hecha cuando los dos terminan bien.
- [x] 4.3 Escribir en el resumen final los pasos para probar a mano los escenarios de pantalla, separando lo comprobado de lo pendiente. Hecha cuando cada escenario de pantalla del delta aparece en una de las dos listas.

## Workflow follow-up

- Revisión adversarial, verificación y archivado, según `docs/flujo-sdd.md`.
- Al archivar, marcar la fila `reasignar-responsable` como hecha y corregir su enlace al requisito.
