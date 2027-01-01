# Tasks

Antes de empezar, el contrato tiene que estar aprobado (`approval.md`) y `node scripts/sdd/check.mjs` sin errores. Si `backend/` o `frontend/` no tienen `node_modules`, pide permiso antes de instalar.

## 1. API

- [ ] 1.1 Escribir `tests/functional/tasks/mine.spec.ts` con los escenarios de API del delta (filtrar, combinar, rechazar, lista compartida) y los casos de DoD-8 y DoD-9. Hecha cuando `node ace test --files=mine` falla porque la lista no se acota.
- [ ] 1.2 Añadir `TASK_ASSIGNEE_FILTERS`, ampliar `listTasksValidator` y acotar en `TasksController.index` (ver `design.md`). Hecha cuando `npm test` pasa entero.
- [ ] 1.3 Actualizar los decoradores de `index`, ejecutar `npm run openapi:generate` y regenerar `.adonisjs/` arrancando `npm run dev` y parándolo. Actualizar también el comentario de `index`. Hecha cuando `npm run openapi:check` pasa y `rg "única dimensión|sin filtrar" backend/app/controllers/tasks_controller.ts docs/api` no devuelve nada.
- [ ] 1.4 Aplicar a `docs/capabilities/tasks/README.md` y `docs/architecture.md` sus filas de la tabla «Documentación», salvo el componente de la pantalla. Hecha cuando `rg "assignee=me" docs/capabilities` lo encuentra y `rg "mine.spec" docs/capabilities` también.

## 2. Pantalla

- [ ] 2.1 Cambiar `listTasks` y `translate` en `lib/api.ts`. Hecha junto con 2.2, cuando `npm run build` pasa.
- [ ] 2.2 Crear `components/task-assignee-filter.tsx` y usarlo en `pages/tasks-page.tsx`, con el filtro no válido, los estados vacíos y la cuenta de hechas. Hecha cuando `npm run lint && npm run build` pasan. A mano: escenarios de «Elegir el filtro por responsable en la lista», «Lista vacía con «Mías»», «Combinar…» y «Aviso en la pantalla».
- [ ] 2.3 Conservar la query en `components/task-item.tsx` y `pages/task-page.tsx`. Hecha cuando `npm run lint && npm run build` pasan. A mano: escenarios de «Volver de una tarea conserva los filtros».
- [ ] 2.4 Anotar la pantalla en la tabla de reglas y en la lista de ficheros de `docs/capabilities/tasks/README.md`. Hecha cuando nombra `components/task-assignee-filter.tsx`.

## 3. Reglas de producto

- [ ] 3.1 Actualizar `docs/prd/flowsync-mvp.md` y `docs/prd/alcance-mvp.md` como dice `design.md`. Hecha cuando `rg -i "única dimensión|una sola dimensión|no existe filtro por responsable|descarta el filtro por responsable|«lo mío» / filtro por responsable" docs/prd` no devuelve ninguna afirmación vigente.
- [ ] 3.2 Actualizar CA-15 de `us-filtrar-por-estado.md` y el criterio de `us-lista-compartida.md`. Hecha cuando los dos nombran «Mías».

## 4. Comprobación final

- [ ] 4.1 Pasar `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check`. Hecha cuando los cuatro terminan bien.
- [ ] 4.2 Pasar `cd frontend && npm run lint && npm run build`. Hecha cuando los dos terminan bien.
- [ ] 4.3 Escribir en el resumen final los pasos para probar a mano los escenarios de pantalla, separando lo comprobado de lo pendiente. Hecha cuando cada escenario de pantalla del delta aparece en una de las dos listas.

## Workflow follow-up

- Revisión adversarial, verificación y archivado, según `docs/flujo-sdd.md`.
- Al archivar, marcar la fila `filtrar-por-responsable` como hecha, corregir su enlace al requisito y el «Hoy» de su ficha, y mirar si `reasignar-responsable` tiene que refrescar su delta.
