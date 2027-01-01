# Verificación: 270101-permisos-sobre-tareas

- **Resultado:** VERIFICADO, con un hallazgo bajo pendiente de que una persona lo acepte
- **Fecha:** 2027-01-01, sobre `cb8a20c`

La primera pasada encontró un hueco: faltaba el test de una cláusula de «Guardar un título». Se añadió después.

Las rutas de test son relativas a `backend/tests/functional/tasks/`. «Navegador» es la aplicación en `http://localhost:5173` con dos cuentas de prueba, A y B, creadas para esta verificación.

## Escenarios

| Requisito | Escenario | Evidencia |
|---|---|---|
| Rechazo de cambios en una tarea ajena | Borrar una tarea ajena | `permissions.spec.ts:107-116`: 403 con el texto, la tarea y su comentario siguen |
| | Cambiar el título de una tarea ajena | `permissions.spec.ts:118-127`: 403 con el texto, la tarea queda igual |
| | Cambiar la fecha de una tarea ajena | `permissions.spec.ts:129-143`: poner, cambiar y quitar, 403 con el texto y sin cambios |
| Orden de las comprobaciones | Sin sesión | `permissions.spec.ts:182-202`: las tres operaciones, sin token y con token inventado, 401 y sin cambios. Con un cuerpo ilegible no se cumple (ver desviaciones) |
| | Tarea que no existe | `permissions.spec.ts:168-180`: 404 en las tres, también con valores no válidos |
| | Valor no válido en una tarea ajena | `permissions.spec.ts:145-166`: 403 con títulos y fechas no válidos, sin cambios |
| Una tarea ajena abierta no ofrece lo que no se puede hacer | Abrir una tarea ajena | Navegador, B abre dos tareas de A. Con fecha vencida: título, estado, aviso «Vencida», «Vence el 1 de diciembre de 2026.» y el texto; sin «Editar título», campo de fecha, «Quitar fecha» ni «Borrar». Sin fecha: «Esta tarea no tiene fecha de vencimiento.», el texto y ninguno de esos controles |
| | Abrir una tarea propia | Navegador, A abre la suya y B la suya: «Editar título», campo de fecha, «Borrar» y, con fecha puesta, «Quitar fecha»; no aparece el texto |
| | La lista con tareas propias y ajenas | Navegador, B: una fila propia y dos de A, las tres con «Pendiente», «En curso» y «Hecho» |
| Editar el título | Guardar un título | `title.spec.ts:37-50`: cambia el título sin tocar estado ni responsable. La fecha tampoco cambia (añadido a ese test al cerrar el hueco). En el navegador, A guardó un título y tras recargar seguían el estado, el responsable y la fecha |
| | Abandonar la edición | Navegador, A: con Escape y con «Cancelar» queda el título anterior, también tras recargar |
| Fecha de vencimiento opcional | Quitar la fecha | `permissions.spec.ts:92-105`: 200, `dueDate` nulo e `isOverdue` falso |
| Borrar una tarea | Borrado confirmado | `delete.spec.ts:40-61` y `delete.spec.ts:93-102`: desaparece, tampoco para otra cuenta. Navegador, B confirma el borrado de la suya: vuelve a la lista con «Has borrado “Verificación: propia de B”» |
| | Sus comentarios se borran con ella | `comments.spec.ts:273-297`: se van los de la borrada y sigue el de la otra |

## Comandos

| Comando | Salida |
|---|---|
| `cd backend && npm test` | `Tests 67 passed (67)` |
| `cd backend && npm run lint` | `eslint .`, sin avisos |
| `cd backend && npm run typecheck` | `tsc --noEmit`, sin errores |
| `cd backend && npm run openapi:check` | `../docs/api/openapi.json está al día` |
| `npm --prefix frontend run lint` | `oxlint`, sin avisos |
| `npm --prefix frontend run build` | `✓ built in 180ms` |
| `openspec validate --all --strict` | `Totals: 2 passed, 0 failed` |
| Búsqueda de la tarea 3.1 en `contexto.md` y el PRD | Sin resultados; `RF-25` está en `docs/requisitos/borrar-tarea.md:6` |
| Búsquedas de la tarea 3.2 en las historias de E2 | Sin resultados; «permiso especial» solo en `us-cambiar-estado.md` y `us-reasignar-responsable.md` |
| Búsqueda de la tarea 1.4 | `assertAssignedTo` está en `docs/architecture.md` y en el README de la capability |

## Desviaciones respecto al diseño

- **Cuerpo ilegible o demasiado grande.** El `bodyparser` responde 400 o 413 antes de comprobar sesión, existencia y responsable, contra el orden 401, 404, 403, 422 de la spec. Es el hallazgo 1 de [`adversarial-review.md`](./adversarial-review.md), de donde sale esta evidencia: no se ha reproducido aquí. No cambia datos y es anterior a este change. Lo aceptó Claude, no una persona: **falta que alguien lo acepte**.
- La regla, la excepción, el orden en los tres controladores, OpenAPI, la pantalla y la documentación coinciden con `design.md`.
- El rango desde la aprobación (`71c56e0`) incluye además cambios del harness (hooks), que no son de este change y no se han verificado.

## Huecos

1. **Cerrado.** «Guardar un título» no comprobaba que la fecha siguiera igual; ahora lo hace `title.spec.ts`.
