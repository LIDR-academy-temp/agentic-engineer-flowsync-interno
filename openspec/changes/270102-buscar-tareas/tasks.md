# Tasks

Antes de empezar, el contrato tiene que estar aprobado (`approval.md`) y `node scripts/sdd/check.mjs` sin errores. Si `backend/` o `frontend/` no tienen `node_modules`, pide permiso antes de instalar. Si la descarga de `270102-exportar-tareas` ya está en el código, para (ver `design.md`, «Dependencias»).

## 1. API

- [ ] 1.1 Escribir `tests/functional/tasks/search.spec.ts` con los escenarios de API del delta (coincidencia, extremos, vacía, límite, forma, filtros, orden, sesión, sin cambios) y los casos de DoD-9, DoD-10 y DoD-11. Hecha cuando `node ace test --files=search` falla porque la lista no se acota.
- [ ] 1.2 Añadir `Task#titleContains` en `models/task.ts`, `q` en `listTasksValidator`, el filtrado en `TasksController.index` y `qs.parse.comma: false` en `config/app.ts`, comprobando antes la clave en los `.d.ts` (ver `design.md`). Hecha cuando `npm test` pasa entero.
- [ ] 1.3 Actualizar los decoradores y el comentario de `index`, ejecutar `npm run openapi:generate` y regenerar `.adonisjs/` arrancando `npm run dev` y parándolo. Hecha cuando `npm run openapi:check` pasa, `docs/api/openapi.json` trae `q` y `npm run dev` ha llegado a estar listo sin errores (`.adonisjs/` puede quedar sin diff).
- [ ] 1.4 Aplicar a `docs/capabilities/tasks/README.md` y `docs/architecture.md` sus filas de la tabla «Documentación», salvo la pantalla. Hecha cuando `rg "search.spec" docs/capabilities` lo encuentra y `rg -i "búsqueda" docs/architecture.md` también.

## 2. Pantalla

- [ ] 2.1 Cambiar `listTasks`, `FIELD_LABELS` y `translate` en `lib/api.ts`. Hecha junto con 2.2, cuando `npm run build` pasa.
- [ ] 2.2 Crear `components/task-search.tsx` y usarlo en `pages/tasks-page.tsx`, con la dirección, el 422, los vacíos y la cuenta de hechas. Hecha cuando `npm run lint && npm run build` pasan. A mano: escenarios de «Buscar desde la lista», «Lista vacía al buscar», «Aviso en la pantalla», «Con un filtro no válido además» y «La búsqueda se suma a los filtros».
- [ ] 2.3 Comprobar contra la API, en `handleCreate`, si la tarea creada coincide (ver `design.md`). Hecha cuando `npm run lint && npm run build` pasan. A mano: escenarios de «Crear una tarea con una búsqueda puesta» y los tres «Crear con…» de «Longitud y forma de la búsqueda».
- [ ] 2.4 Anotar la pantalla en la tabla de reglas y en la lista de ficheros de `docs/capabilities/tasks/README.md`. Hecha cuando nombra `components/task-search.tsx`.

## 3. Reglas de producto

- [ ] 3.1 Escribir la aceptación de RF-27 y ajustar RF-16 en `docs/prd/flowsync-mvp.md`. Hecha cuando `rg "se define al cerrar el requisito de .buscar-tareas" docs/prd` no devuelve nada.

## 4. Comprobación final

- [ ] 4.1 Pasar `cd backend && npm test && npm run lint && npm run typecheck && npm run openapi:check`. Hecha cuando los cuatro terminan bien.
- [ ] 4.2 Pasar `cd frontend && npm run lint && npm run build`. Hecha cuando los dos terminan bien.
- [ ] 4.3 Escribir en el resumen final los pasos para probar a mano los escenarios de pantalla, incluidos los de «Volver de una tarea», separando lo comprobado de lo pendiente. Hecha cuando cada escenario de pantalla del delta aparece en una de las dos listas.

## Workflow follow-up

- Revisión adversarial, verificación y archivado, según `docs/flujo-sdd.md`.
- Al archivar, marcar la fila `buscar-tareas` como hecha y corregir su enlace al requisito.
