# Verificación: 270101-filtrar-por-responsable

- **Resultado:** VERIFICADO

Hecha el 2027-01-02 sobre `484cec2` más los cambios sin commit del árbol de trabajo, por el subagente `revisor`, sin la conversación de implementación y **sin navegador**.

DoD-11 y DoD-13 solo se pueden cumplir al archivar o después: quedan pendientes (ver «Huecos») y no cuentan en el resultado.

Antes de empezar: todas las casillas de `tasks.md` están marcadas y `adversarial-review.md` dice SIN HALLAZGOS ABIERTOS.

## De dónde sale cada evidencia

| Marca | Origen |
|---|---|
| **Test** | Archivo y línea, abierto en esta verificación; la suite la he ejecutado yo |
| **Código** | Leído por mí en el árbol de trabajo |
| **Navegador (parte)** | [`browser-evidence.md`](./browser-evidence.md): lo anotó la sesión que implementó. Yo no lo he visto; solo he contrastado que el código hace lo que dice haber observado, y no he encontrado contradicciones |

Rutas abreviadas: `mine`, `order` y `filter` son `backend/tests/functional/tasks/*.spec.ts`; `tasks-page` es `frontend/src/pages/tasks-page.tsx`, y `task-page`, `frontend/src/pages/task-page.tsx`.

## Escenarios

33 en el delta: 16 con test y 17 de pantalla (navegador de parte y código).

| Requisito | Escenario | Evidencia |
|---|---|---|
| Filtrar por responsable | Solo las mías | Test `mine:49` (incluye la de en curso, más antigua, primero) |
| Filtrar por responsable | Creada por mí y llevada por otra | Test `mine:67` |
| Filtrar por responsable | Creada por otra y llevada por mí | Test `mine:83` |
| Filtrar por responsable | Cada cuenta las suyas | Test `mine:99` |
| Filtrar por responsable | Una tarea que deja de ser mía | Test `mine:108` (reasigna con `PATCH …/assignee`) |
| Filtrar por responsable | Filtrar no cambia nada | Test `mine:124` (compara las tareas enteras, con `updatedAt`) |
| Combinar | «Mías» sin estado | Test `mine:138` |
| Combinar | «Mías» con un estado | Test `mine:149`, los tres estados |
| Combinar | Quitar el estado | Navegador (parte) `combinar-1`: `/tasks?assignee=me`, sigue «Mías». Código: `tasks-page:157-162` solo borra el parámetro que cambia |
| Combinar | Volver a «Todo el equipo» | Navegador (parte) `combinar-2`: `?status=pending`, con la tarea ajena. Código: `tasks-page:157-162` y `354-357` |
| Rechazo | Valor no válido | Test `mine:164` (`inventado`, `ME`, `all` y el identificador de otra cuenta) |
| Rechazo | Aviso en la pantalla | Navegador (parte) `invalido-1`, `2`, `5` y `6`. Código: `tasks-page:113-121` y `385-405`; la acción usa `setSearchParams({})` y la rama va antes que cualquier mensaje de vacío |
| Rechazo | Filtro vacío | Test `mine:180` |
| Rechazo | Sin sesión | Test `mine:191` (sin token y con token falso, con `me` y con un valor no válido) |
| Elegir el filtro | Al entrar | Navegador (parte) `elegir-al-entrar`. Código: `task-assignee-filter.tsx:23` |
| Elegir el filtro | Recargar | Navegador (parte) `elegir-recargar`. Código: `tasks-page:38-40`, los filtros salen de la dirección |
| Elegir el filtro | Con el teclado | Navegador (parte) `teclado-1` a `4`. Código: botones nativos `type="button"` con `aria-pressed`, `task-assignee-filter.tsx:34-43` |
| Elegir el filtro | Crear con «Mías» puesto | Navegador (parte) `crear-1` y `crear-2`. Código: `tasks-page:178-182` y `278-286` |
| Elegir el filtro | Crear y que el estado la deje fuera | Navegador (parte) `crear-3` y `crear-4`. Código: `tasks-page:188-193` |
| Elegir el filtro | Reasignada por otra sesión | Navegador (parte) `dod2b`. Código: no hay sondeo; la lista solo se pide al cambiar token o filtros, `tasks-page:75-134` |
| Lista vacía | Sin tareas abiertas propias | Navegador (parte) `vacia-1`, `2` y `3` (equipo sin tareas, solo hechas y con abiertas ajenas). Código: `tasks-page:417-433` |
| Lista vacía | Sin tareas propias en un estado | Navegador (parte) `vacia-4` («En curso») y `vacia-5` («Hecho»); «Pendiente» no se recorrió y usa la misma rama, `tasks-page:422-430` |
| Lista vacía | La última sale de la vista | Navegador (parte) `vacia-6`. Código: `tasks-page:214-220` y `278-279` |
| Lista vacía | La lista no se puede cargar | Navegador (parte) `vacia-8` (petición cortada) y `vacia-9` (500). Código: `tasks-page:420`, con `loadError` no se pinta vacío |
| Volver de una tarea | Volver a la lista | Navegador (parte) `volver-enlace`, con uno y con los dos filtros. Código: `task-item.tsx:47` y `task-page:50-51, 250` |
| Volver de una tarea | Volver tras recargar la tarea | Navegador (parte) `volver-tras-recargar`. Código: la query viaja en la dirección de la tarea, no en el `state` |
| Volver de una tarea | Borrar la tarea | Navegador (parte) `borrar` (`?assignee=me` y los dos; solo `?status=` no se recorrió). Código: `task-page:201` |
| Volver de una tarea | La tarea ya no existe | Navegador (parte) `no-existe-al-cargar`, `no-existe-al-actuar` y `no-se-puede-cargar`. Código: `task-page:266` y `276` |
| Una sola lista compartida | Dos personas miran la lista | Test `mine:206`, sin filtro de estado. Con un estado puesto no hay test con dos cuentas; la rama de estado no depende de la cuenta (Código: `tasks_controller.ts`, `index`) |
| Una sola lista compartida | Lo que está en marcha, arriba | Test `order:10` |
| Una sola lista compartida | El filtro de una no cambia lo de otra | Test `mine:206` |
| Filtrar por estado | Sin filtro | Test `mine:138` (sin filtro de estado, con «Mías»). Sin ningún filtro no hay test que compruebe que las hechas quedan fuera; esa rama no cambia en el diff |
| Filtrar por estado | Estado que no existe | Test `filter:27` (API). Pantalla: Navegador (parte) `invalido-7` |

### DoD-2: los dos recorridos con el selector «Responsable»

Origen de los dos: Navegador (parte). No los he ejecutado.

| Id | Pasos | Observado |
|---|---|---|
| `dod2a` | Con «Mías», abrir una tarea propia, elegir a Grace en «Responsable», «Guardar» y volver a las tareas | La tarea ya no está en «Mías» |
| `dod2b` | Ada deja «Mías» a la vista. Grace, en otro contexto de navegador, abre dos tareas de Ada y se las asigna. Ada espera 3 s, cambia el estado de una y recarga | Las dos filas siguen a los 3 s; la que cambia de estado muestra «Grace Hopper» y sigue; al recargar desaparecen las dos |

El recorrido se hizo con la API en `NODE_ENV=test` y añadiendo el navegador de prueba las cabeceras CORS a las respuestas: no es el arranque normal de desarrollo.

## Comandos

Ejecutados en esta verificación.

| Comando | Salida |
|---|---|
| `cd backend && npm test` (1.ª vez) | **Falla:** `5 passed, 102 failed (107)`. Los errores visibles son `UNIQUE constraint failed: users.email` con `ada@example.com` |
| `cd backend && npm test` (2.ª y 3.ª vez) | `107 passed (107)` las dos |
| `cd backend && npm test -- --files=mine` | `20 passed (20)` |
| `cd backend && npm run lint` | Termina sin errores |
| `cd backend && npm run typecheck` | Termina sin errores |
| `cd backend && npm run openapi:check` | `../docs/api/openapi.json está al día` |
| `cd frontend && npm run lint` | Termina sin avisos |
| `cd frontend && npm run build` | `✓ built`, 1974 módulos |
| `openspec validate --all --strict` | `Totals: 2 passed, 0 failed` |
| `node scripts/sdd/check.mjs` | `Todo en orden.` (contrato igual que al aprobarlo, `c05b9ac`) |

**Sobre el primer fallo.** La causa que deduzco, sin haber abierto la base: el recorrido en navegador escribió en `backend/tmp/db.test.sqlite3` (lo dice `browser-evidence.md`) y sus cuentas seguían ahí cuando arrancó la suite. La suite revierte las migraciones al terminar, así que esa primera ejecución vació la base de tests y las siguientes pasan. No he tocado la base de desarrollo.

## Definition of Done

| Punto | Cumplido | Evidencia |
|---|---|---|
| DoD-1 · Todos los escenarios con evidencia | Sí | Tabla «Escenarios»: 16 con test y 17 con pasos de Navegador (parte) contrastados con el código |
| DoD-2 · Lo que necesita reasignar | Sí | `dod2a` y `dod2b`, anotados arriba; origen: Navegador (parte) |
| DoD-3 · Comprobaciones del backend | Sí | Los cuatro terminan bien. `npm test` falló la primera vez por restos en la base de tests (ver «Comandos») |
| DoD-4 · Comprobaciones del frontend | Sí | `lint` y `build` terminan bien |
| DoD-5 · `mine.spec.ts`; `filter` y `order` sin cambios | Sí | `mine.spec.ts` es nuevo; `git diff --stat backend/tests` vacío; 107 de 107 |
| DoD-6 · OpenAPI y `.adonisjs/` | Sí | El diff de `openapi.json` trae `assignee` (`enum: ["me"]`) y reescribe las descripciones; buscar «única dimensión» en `docs` y `backend/app` no da nada. `.adonisjs/` no está en git, así que no hay diff: `registry/schema.d.ts:101` deriva la query de `listTasksValidator` y `typecheck` pasa |
| DoD-7 · Sin migración ni cambios de esquema | Sí | `git diff --stat backend/database` vacío y ningún fichero nuevo en esa carpeta |
| DoD-8 · Mismas claves, sin email | Sí | `mine:218` compara las claves exactas de la tarea y del responsable |
| DoD-9 · La cuenta sale del token | Sí | `mine:164` (identificador ajeno, 422) y `mine:237` (`assigneeId` y `userId` ignorados). Código: `auth.getUserOrFail().id` en `index` |
| DoD-10 · Tabla «Documentación» aplicada | Sí | Diff fila a fila: `capabilities/tasks/README.md` (query, ejemplo, reglas, componente, `mine.spec.ts` y recuento de diez, que coincide con la carpeta), `architecture.md`, PRD (punto 6, E2, RF-16, RF-20, RF-26, PA-3 y PA-5 sin cerrar), `alcance-mvp.md` (fila 6 y exclusión), CA-15 y `us-lista-compartida.md` |
| DoD-11 · La spec conserva lo de otros changes | **Pendiente (al archivar)** | Su evidencia es el diff de la spec, que todavía no existe |
| DoD-12 · Revisión sin hallazgos abiertos y verificación completa | Sí | `adversarial-review.md` dice SIN HALLAZGOS ABIERTOS, y este fichero |
| DoD-13 · Archivado, backlog, Jira y Confluence | **Pendiente (tras archivar)** | Posterior al archivado |

## Desviaciones respecto al diseño

Ninguna de comportamiento: ruta, validador (normaliza `assignee=` vacío sin tocar `status`, como prevé el diseño), controlador, OpenAPI, `lib/api.ts`, componente, estados de la pantalla y conservación de la query siguen `design.md`.

- `lib/api.ts` añade además `assignee: 'el filtro por responsable'` a `FIELD_LABELS`, que el diseño no menciona. Solo afecta a cómo se nombraría el campo en otros mensajes.

## Añadido después de esta verificación

Lo escribe la sesión que implementó, no el `revisor`. Para las dos variantes que arriba quedan sin test («Filtrar por estado · Sin filtro», sin ningún filtro, y «Dos personas miran la lista», con un estado) se añadió a `mine.spec.ts` el caso «sin «Mías», dos cuentas con el mismo filtro de estado reciben lo mismo» (sin filtro, `pending` y `done`). Solo cambia ese fichero de tests. Después: `npm test` 110 de 110, y `lint` y `typecheck` sin errores.

## Huecos

Pendientes del archivado:

- **DoD-11:** al archivar, comparar `openspec/specs/tasks/spec.md` y confirmar que siguen los requisitos de `reasignar-responsable`, el orden y «Lo que está en marcha, arriba».
- **DoD-13:** archivar, poner la fila del backlog en «hecho» y pasar `jira-sync` y `confluence-sync`, o decir en una línea por qué no.

Límites de esta verificación, fuera de los escenarios:

- Ningún escenario de pantalla lo he observado yo: los 17 descansan en la observación de la sesión que implementó y en la lectura del código.
- El aspecto visual (los dos grupos de botones, también en pantalla estrecha) no lo ha mirado nadie.
- La sospecha de la revisión adversarial (ver un instante la lista anterior al cambiar de filtro) sigue sin reproducir ni descartar.
