# Verificación: 270101-reasignar-responsable

- **Resultado:** VERIFICADO

Hecha el 2027-01-02 sobre `705b715` más los cambios sin commit del árbol de trabajo, en dos partes:

1. El subagente `revisor`, sin el contexto de la conversación: tests, comandos, diff y diseño.
2. La sesión principal, que no escribió el código: los pasos de pantalla M-1 a M-15 en un navegador, con Playwright.

DoD-12 y DoD-14 se anotaron al archivar.

Antes de empezar: todas las casillas de `tasks.md` están marcadas y `adversarial-review.md` dice SIN HALLAZGOS ABIERTOS.

## Escenarios

`reassign` es `backend/tests/functional/tasks/reassign.spec.ts` y `people` es `backend/tests/functional/tasks/people.spec.ts`. El número es la línea donde empieza el test. Todos han pasado en `npm test`. Los pasos `M-n` están en «Pasos de pantalla».

| Requisito | Escenario | Evidencia |
|---|---|---|
| Reasignar el responsable de una tarea | Dar una tarea propia | `reassign:58` · 200 y `assigneeId` guardado |
| Reasignar el responsable de una tarea | Cogerse una tarea ajena | `reassign:84` · después cambia título y fecha (200) y borra (204) |
| Reasignar el responsable de una tarea | Pasarla a una tercera | `reassign:109` |
| Reasignar el responsable de una tarea | Quien la deja pierde el permiso | `reassign:120` · 403 con el mensaje en título, fecha y borrado, y la tarea igual |
| Reasignar el responsable de una tarea | Tarea en «Hecho» | `reassign:151` · en los tres estados |
| Reasignar el responsable de una tarea | Solo cambia el responsable | `reassign:168` · título, estado, fecha y comentarios |
| Reasignar el responsable de una tarea | Asignarla a quien ya la lleva | `reassign:190` · 200 y `updatedAt` intacto |
| Reasignar el responsable de una tarea | La lista muestra al nuevo responsable | `reassign:207` · `GET /tasks` de una tercera cuenta trae nombre e iniciales |
| Orden de las comprobaciones al reasignar | Sin sesión | `reassign:234` · sin token y con token inválido, 401 |
| Orden de las comprobaciones al reasignar | Tarea que no existe | `reassign:255` |
| Orden de las comprobaciones al reasignar | Persona que no existe | `reassign:264` · 422, `database.exists` |
| Orden de las comprobaciones al reasignar | Sin persona | `reassign:276` · once cuerpos: ausente, nula, vacía, texto, booleano, lista, objeto, decimal, negativo y cero |
| Las personas a las que se puede asignar | Todas las cuentas | `people:22` · claves exactas, sin email |
| Las personas a las que se puede asignar | Orden | `people:44` (diccionario español, sin nombre al final) y `people:62` (desempate por id) |
| Las personas a las que se puede asignar | Sin sesión | `people:77` |
| Reasignar desde la tarea abierta | Las opciones del selector | M-4 |
| Reasignar desde la tarea abierta | Guardar sin elegir | M-8 |
| Reasignar desde la tarea abierta | Elegir sin guardar | M-5 |
| Reasignar desde la tarea abierta | Guardar con el teclado | M-6 |
| Reasignar desde la tarea abierta | Los controles siguen al responsable | M-7 |
| Reasignar desde la tarea abierta | Guardado en curso | M-9 |
| Reasignar desde la tarea abierta | Tarea borrada por otra sesión | M-10 |
| Reasignar desde la tarea abierta | Desde la lista | M-3 |
| Un fallo al reasignar no oculta la tarea | Fallo al cargar las personas | M-11 |
| Un fallo al reasignar no oculta la tarea | Servidor parado al guardar | M-12 |
| Actuar cuando la tarea ya se ha reasignado | Cambiar el título de una tarea que ya no es suya | M-13 |
| Actuar cuando la tarea ya se ha reasignado | Cambiar o quitar la fecha cuando ya no es suya | M-14 |
| Actuar cuando la tarea ya se ha reasignado | Borrar cuando ya no es suya | M-15 |
| Actuar cuando la tarea ya se ha reasignado | Dos reasignaciones | `reassign:222` · gana la última |
| Una tarea ajena abierta no ofrece lo que no se puede hacer | Abrir una tarea ajena | M-2 |
| Una tarea ajena abierta no ofrece lo que no se puede hacer | Abrir una tarea propia | M-1 |
| Una tarea ajena abierta no ofrece lo que no se puede hacer | La lista con tareas propias y ajenas | M-3 |

## Pasos de pantalla

**Cómo se ejecutaron**

- Frontend y backend con `npm run dev`, y parados al terminar. El backend con `NODE_ENV=test`, sobre `tmp/db.test.sqlite3`; la base de desarrollo no se usó. La base de test se borró después y `npm test` la recreó.
- En modo test el backend no habilita CORS: las cabeceras se añadieron interceptando las peticiones en Playwright. No se cambió código. La configuración de CORS no forma parte de este change.
- Cuentas: **A** «Ada Lovelace», **B** «Grace Hopper» y **C** sin nombre. **T1** de A, con fecha y un comentario; **T2** de B, vencida.
- La pantalla era la sesión de A. «La otra sesión» fueron llamadas a la API con el token de B, no una segunda ventana.

| Paso | Escenario | Qué se hizo | Qué se observó | Resultado |
|---|---|---|---|---|
| M-1 | Abrir una tarea propia | Abrir T1 | Editar título, campo de fecha, «Quitar fecha», «Borrar» y selector con A elegida; sin el texto de permiso | Cumple |
| M-2 | Abrir una tarea ajena | Abrir T2 | Título, «Pendiente», «Vencida», fecha como texto y el texto de permiso; cero controles de título, fecha y borrado; con selector | Cumple |
| M-3 | La lista; Desde la lista | Mirar la lista | Las dos filas con los tres botones de estado; ningún `select` ni control para reasignar | Cumple |
| M-4 | Las opciones del selector | Leer las opciones en T1 | «Ada Lovelace (AL)», «Grace Hopper (GH)», «Sin nombre (CV)»; sin email ni opción vacía | Cumple |
| M-5 | Elegir sin guardar | Tabulador hasta el selector y elegir a B tecleando «g»; recargar | Ningún `PATCH`; al recargar y en el servidor sigue A | Cumple |
| M-6 | Guardar con el teclado | Igual, tabulador a «Guardar» e Intro | Un `PATCH`; B sin recargar; foco en «Guardar»; ningún diálogo ni advertencia | Cumple |
| M-7 | Los controles siguen al responsable | En T2, cogerla y después dársela a B | Aparecen y desaparecen los controles y el aviso, sin recargar y sin diálogo | Cumple |
| M-8 | Guardar sin elegir | La otra sesión reasigna T1 a B; a) «Guardar» sin tocar; b) elegir a C, volver a la mostrada y «Guardar» | En ambos ningún `PATCH`; sigue siendo de B | Cumple |
| M-9 | Guardado en curso | `PATCH` frenado 3 s; Intro, Intro y clic | «Guardando…», `aria-disabled`, un solo `PATCH`, sigue A hasta la respuesta y después B | Cumple |
| M-10 | Tarea borrada por otra sesión | La otra sesión borra la tarea abierta; elegir a C y guardar | «Esta tarea ya no existe» y «Volver a la lista», que lleva a `/tasks` | Cumple |
| M-11 | Fallo al cargar las personas | Bloquear `/api/v1/users`, abrir T1, desbloquear y «Reintentar» | La tarea se ve entera, con mensaje y «Reintentar» en el sitio del selector; al reintentar sale el selector | Cumple |
| M-12 | Servidor parado al guardar | Abrir T1, parar el backend, elegir a B y guardar con el teclado; arrancarlo e Intro | «No se pudo conectar con el servidor…» junto al selector, B elegida, A responsable, foco en «Guardar»; después guarda | Cumple |
| M-13 | Cambiar el título cuando ya no es suya | Editor abierto con otro texto; la otra sesión reasigna; Intro | El título no cambia; texto de permiso, B, editor cerrado y sin controles | Cumple |
| M-14 | Cambiar o quitar la fecha cuando ya no es suya | a) cambiar la fecha; b) «Quitar fecha» | En ambos, la fecha guardada como texto, texto de permiso y B; en el servidor no cambia | Cumple |
| M-15 | Borrar cuando ya no es suya | Panel de borrado abierto; la otra sesión reasigna; confirmar | La tarea no se borra; texto de permiso, B, sin panel ni controles | Cumple |

## Comandos

| Comando | Salida |
|---|---|
| `cd backend && npm test` | `PASSED` · `Tests 86 passed (86)`, repetido después de los pasos de pantalla |
| `cd backend && npm run lint` | `eslint .` sin avisos, termina bien |
| `cd backend && npm run typecheck` | `tsc --noEmit` sin errores, termina bien |
| `cd backend && npm run openapi:check` | `[ success ] ../docs/api/openapi.json está al día` |
| `cd frontend && npm run lint` | `oxlint` sin avisos, termina bien |
| `cd frontend && npm run build` | `1973 modules transformed` · `✓ built in 218ms` |
| `openspec validate --all --strict` | `Totals: 3 passed, 0 failed (3 items)` |
| `node scripts/sdd/check.mjs` | `Todo en orden.` · contrato igual que al aprobarlo (`1c26d0b`) |
| `git diff --stat backend/database` | vacío |
| `rg -n assertAssignedTo backend/app` | `models/task.ts:43` (definición), `tasks_controller.ts:215`, `task_titles_controller.ts:55`, `task_due_dates_controller.ts:63` y un comentario en `task_assignees_controller.ts:17` |

## Definition of Done

| Punto | Cumplido | Evidencia |
|---|---|---|
| DoD-1 · Todos los escenarios tienen evidencia | Sí | 16 con test y 16 con los pasos M-1 a M-15 |
| DoD-2 · Reasignar sin confirmación ni advertencia | Sí | M-6 y M-7, también al cogerse una tarea ajena |
| DoD-3 · Comprobaciones del backend | Sí | Los cuatro comandos terminan bien (tabla «Comandos») |
| DoD-4 · Comprobaciones del frontend | Sí | `lint` y `build` terminan bien |
| DoD-5 · Tests nuevos y `permissions.spec.ts` sin cambios | Sí | `reassign.spec.ts` y `people.spec.ts` existen; `npm test` 86 de 86; en `backend/tests` `git status` solo muestra esos dos, como nuevos |
| DoD-6 · OpenAPI y `.adonisjs/` | Sí | El diff de `docs/api/openapi.json` trae `PATCH /api/v1/tasks/{id}/assignee` (200, 401, 404, 422) y `GET /api/v1/users` (200, 401); el de `backend/.adonisjs/` trae las dos rutas y los dos controladores |
| DoD-7 · Sin migración ni cambios de esquema | Sí | `git diff --stat backend/database` vacío y ningún fichero nuevo en esa carpeta |
| DoD-8 · Sin email ni fechas de cuenta | Sí | `people:22` compara las claves exactas de cada persona; `reassign:58` compara el objeto `assignee` entero de la respuesta del `PATCH` |
| DoD-9 · 401 sin token y con token inválido | Sí | `reassign:234` y `people:77` |
| DoD-10 · `assertAssignedTo` en borrar, título y fecha, no en reasignar | Sí | Salida de `rg` en «Comandos» |
| DoD-11 · Tabla «Documentación» aplicada | Sí | Diff revisado fila a fila: `capabilities/tasks/README.md` (dos rutas, forma de lista, reglas, once operaciones, ocho ficheros), `architecture.md` (dos filas y grupo `users`), `contexto.md`, PRD (RF-25, PA-10, PA-8), `us-reasignar-responsable.md` (CA-6, CA-11, nota y PA-8) y `us-fechas-vencimiento.md` (CA-18) |
| DoD-12 · Delta fundido en `openspec/specs/tasks/spec.md` | Sí | Fundido al archivar: cinco requisitos añadidos y uno modificado; `openspec validate --specs` pasa. `filtrar-por-responsable` ya tenía su delta escrito, y sus `MODIFIED` tocan otros requisitos |
| DoD-13 · Revisión sin hallazgos abiertos y verificación completa | Sí | `adversarial-review.md` dice SIN HALLAZGOS ABIERTOS y este fichero |
| DoD-14 · Archivado, backlog en «hecho», Jira y Confluence | Sí | Change en `openspec/changes/archive/`; fila en «hecho»; la tarjeta de Jira en «Finalizada»; publicadas la página del change y la de la capability `tasks` |

## Desviaciones respecto al diseño

La API, el validador, las rutas, el orden de las personas, OpenAPI y la documentación siguen `design.md`. Las diferencias están en la pantalla, y se han visto leyendo el código: ningún paso las ha provocado.

1. **403 y la tarea ha vuelto a ser suya al recargar.** `reloadTask` (`frontend/src/pages/task-page.tsx`) devuelve `false` y el error se pinta donde se actuó. El diseño solo prevé el 404 y «falla por otra cosa». Viene del hallazgo 2 de la revisión adversarial.
2. **Elegir al mostrado con un guardado en curso** no vuelve a `null` (`task-assignee-select.tsx`, `choose`). El diseño dice sin excepción que elegir al mostrado vuelve a `null`.
3. **`setDueDateError(null)` al guardar el responsable** (`saveAssignee`). El diseño solo pide limpiarlo al recargar tras un 403.

Ninguna cambia la API ni contradice un escenario.

## Huecos

Ninguno.
