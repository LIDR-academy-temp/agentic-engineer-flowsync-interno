# Tasks

Antes de empezar, el contrato tiene que estar aprobado (`approval.md`) y `node scripts/sdd/check.mjs` sin errores. Si `backend/` o `frontend/` no tienen `node_modules`, pide permiso antes de instalar. Si `q` ya está en `listTasksValidator`, para: el contrato tiene que cubrir antes la descarga de una lista buscada (ver `design.md`, «Dependencias»).

## 1. API

- [ ] 1.1 Escribir `tests/functional/tasks/export.spec.ts` con los escenarios de API del delta, la paridad con la lista y los casos de DoD-11, DoD-12 y DoD-13. Hecha cuando `node ace test --files=export` falla en los casos con sesión porque la ruta no existe (sin ella, `export` entra por `:id`, y los de 401 ya pasan).
- [ ] 1.2 Sacar la consulta de `TasksController.index` a `listTasksFor` (ver `design.md`). Hecha cuando `node ace test --files=filter`, `--files=mine` y `--files=order` pasan sin cambiar los tests.
- [ ] 1.3 Crear `app/services/tasks_csv.ts`, la acción `export` y la ruta antes de `:id`. Hecha cuando `npm test` pasa entero.
- [ ] 1.4 Añadir los decoradores de `export`, ejecutar `npm run openapi:generate` y regenerar `.adonisjs/` arrancando `npm run dev` y parándolo. Hecha cuando `npm run openapi:check` pasa y `docs/api/openapi.json` trae `/tasks/export`.
- [ ] 1.5 Aplicar a `docs/capabilities/tasks/README.md` y `docs/architecture.md` sus filas de la tabla «Documentación», salvo la pantalla. Hecha cuando `rg "tasks/export" docs/architecture.md docs/capabilities` lo encuentra en los dos.

## 2. Pantalla

- [ ] 2.1 Añadir `ListFilters`, la query compartida y `exportTasks` en `lib/api.ts`. Hecha junto con 2.2, cuando `npm run build` pasa.
- [ ] 2.2 Crear `components/task-download.tsx` y usarlo en `pages/tasks-page.tsx`, con `filters` y `loadedFilters`. Hecha cuando `npm run lint && npm run build` pasan. A mano: escenarios de «Descargar desde la lista», «Preparación y fallo de la descarga», «Abrirlo en una hoja de cálculo» y «Comienzos de fórmula» con títulos que empiecen por `=`, `+`, `-` y `@` (el tabulador y el salto de línea los fija el test: la pantalla recorta los extremos).
- [ ] 2.3 Anotar la pantalla en la tabla de reglas y en la lista de ficheros de `docs/capabilities/tasks/README.md`. Hecha cuando nombra `components/task-download.tsx`.

## 3. Reglas de producto

- [ ] 3.1 Escribir la aceptación de RF-28 en `docs/prd/flowsync-mvp.md`. Hecha cuando `rg "se define al cerrar el requisito de .exportar-tareas" docs/prd` no devuelve nada.

## 4. Comprobación final

- [ ] 4.1 Pasar `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check`. Hecha cuando los cuatro terminan bien.
- [ ] 4.2 Pasar `cd frontend && npm run lint && npm run build`. Hecha cuando los dos terminan bien.
- [ ] 4.3 Escribir en el resumen final los pasos para probar a mano los escenarios de pantalla, separando lo comprobado de lo pendiente. Hecha cuando cada escenario de pantalla o de hoja de cálculo del delta aparece en una de las dos listas.

## Workflow follow-up

- Revisión adversarial, verificación y archivado, según `docs/flujo-sdd.md`.
- Al traer la búsqueda, si llegó primero: los cuatro pasos de «Dependencias» en `design.md`.
- Al archivar, marcar la fila `exportar-tareas` como hecha y corregir su enlace al requisito.
