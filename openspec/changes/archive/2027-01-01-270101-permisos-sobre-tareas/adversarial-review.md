# Revisión adversarial: 270101-permisos-sobre-tareas

- **Ronda:** 1 de 3
- **Veredicto:** SIN HALLAZGOS ABIERTOS

| # | Gravedad | Hallazgo | Cómo reproducirlo | Estado |
|---|---|---|---|---|
| 1 | BAJO | Un cuerpo que no se puede leer se contesta antes de comprobar sesión, existencia y responsable. La spec fija el orden 401, 404, 403, 422 y «responde con el primero que falle», y el escenario «Sin sesión» pide 401. Con JSON roto llega un 400, y con más de 1 MB (probado con 2 MB sobre una tarea ajena), un 413. Nada cambia en la base. Sale del `bodyparser` de `start/kernel.ts`, anterior a este change. En desarrollo la respuesta trae además la traza. | `PATCH /api/v1/tasks/:id/title` con `Content-Type: application/json` y cuerpo `{`. Sin token da 400 (se esperaba 401), con token de otra cuenta 400 (403) y sobre `999999` 400 (404). Lo mismo en `PUT …/due-date` y en `DELETE` (sin token y con cuenta ajena). | ACEPTADO por Antonio Pérez (2027-01-02; antes solo lo había aceptado la sesión del change): el orden no se cumple con un cuerpo ilegible o demasiado grande, pero no cambia nada en la base. Viene del `bodyparser`, anterior a este change y común a todas las rutas; corregirlo obliga a cambiar ese middleware, fuera de esta historia. |
| 2 | BAJO | El escenario «Quitar la fecha» (el responsable deja la tarea sin fecha y deja de estar vencida) no tiene test. Una implementación que ignorase `dueDate: null` del responsable pasaría la suite. Hoy funciona: 200, `dueDate: null`, `isOverdue: false`. | En `backend/tests`, `dueDate: null` solo se envía en `permissions.spec.ts` desde otra cuenta (403) y sin token válido (401). El único cambio de fecha con éxito (línea 77) envía una fecha. Deducido leyendo los tests; no se ha mutado el código. | CORREGIDO (test: `permissions.spec.ts`, «el responsable quita la fecha de una tarea vencida, que deja de estarlo»). Falla si el controlador ignora `dueDate: null`; comprobado rompiéndolo y restaurándolo. |

## Ataques intentados sin éxito

Con un test temporal, ya borrado, contra `db.test.sqlite3`:

- Borrar con otra cuenta por variantes del id (`1.0`, `%201`, barra final): 403. Con `1abc`: 404. La tarea sigue.
- `POST …?_method=DELETE`: 404, no hay suplantación de método.
- Cuerpo `x-www-form-urlencoded` o `text/plain` desde otra cuenta: 403, no 422.
- `assigneeId` en el cuerpo del título, desde otra cuenta: 403. Desde el responsable: se ignora.
- Cambiar el estado desde otra cuenta colando `title`, `dueDate` y `assigneeId`: 200 y solo cambia el estado.
- Doble borrado simultáneo del responsable: 204 y 404.

Leyendo el código y los tests:

- Otro camino para cambiar título, fecha o responsable: ninguna otra ruta los modifica en una tarea existente.
- Sin sesión y con token no válido en las tres rutas: 401 (`permissions.spec.ts`).
- Quitar `assertAssignedTo` de un controlador, o llamarlo después de validar, haría fallar `permissions.spec.ts`.
- Pantalla (solo lectura del código): `isMine` compara `task.assignee.id` con `user.id`, que llega en login, registro y perfil. En una tarea ajena no se montan el botón del título, el campo de fecha, «Quitar fecha» ni «Borrar», y se ven el texto, la fecha y el aviso de vencida. La lista no cambia.
- Comportamiento del producto sin spec: no se ha visto ninguno en `backend/` ni en `frontend/`.
- `npm test` (66 de 66), `lint`, `typecheck` y `openapi:check` del backend, y `lint` y `build` del frontend, pasan.

No atacado:

- La pantalla en un navegador: sigue pendiente la prueba a mano con dos cuentas.
- El diff desde la aprobación (`71c56e0`) incluye también el harness (`.claude/`, `.codex/`, `.github/hooks/`, `scripts/hooks/`, `docs/harness/hooks.md`), de commits `feat(hooks)` ajenos a este change y sin nada en su contrato.
