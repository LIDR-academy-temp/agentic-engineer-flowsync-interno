# Requisito: permisos sobre tareas

- **Origen:** fila E2-12 de [`docs/backlog.md`](../../../../docs/backlog.md) y su ficha · RF-25 del [PRD](../../../../docs/prd/flowsync-mvp.md)
- **Cerrado con:** Antonio · 2027-01-01

## Problema

Cualquiera puede borrar o cambiar la tarea de otra persona, y el borrado no se puede deshacer. Se busca que nadie estropee por error el trabajo de otra persona.

> «Ayer alguien me borró una tarea. Deberíamos controlar quién puede tocar qué.»

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | Una tarea es de su **responsable**. No se añade la figura de creador | No se guarda quién la creó y, como aún no se puede reasignar, hoy coinciden |
| 2 | Solo el responsable puede **borrar** la tarea | Es el incidente, y no se puede deshacer |
| 3 | Solo el responsable puede **editar el título** | RF-25 permite restringir lo que RF-11 daba a cualquiera |
| 4 | Solo el responsable puede **poner, cambiar o quitar la fecha** de vencimiento | Es modificar la tarea |
| 5 | **Cambiar el estado** sigue abierto a cualquier cuenta con sesión, en cualquier tarea | Decisión de producto: el estado no entra en la restricción |
| 6 | Ver la tarea, leer sus comentarios y comentar siguen abiertos a cualquiera. Crear no cambia | Comentar no modifica la tarea |
| 7 | No hay roles, administrador ni excepciones, tampoco si el responsable no está. Se acepta que nadie más pueda borrar su tarea ni cambiar su título o su fecha hasta que exista la reasignación | Los roles siguen fuera del alcance |
| 8 | Un intento de borrar, cambiar el título o cambiar la fecha de una tarea ajena responde **403** con «Solo su responsable puede cambiar el título o la fecha, o borrarla», y no cambia nada | La regla se cumple en el servidor, no solo en la pantalla |
| 9 | El orden de las comprobaciones es sesión (401), existencia (404), permiso (403) y datos (422) | Una tarea borrada sigue diciendo «Esta tarea ya no existe», y a quien no puede cambiarla no se le piden correcciones |
| 10 | En la tarea abierta ajena no hay control para editar el título ni botón «Borrar», la fecha es de solo lectura y se lee el texto de la decisión 8. El resto se ve igual | No ofrecer lo que va a fallar |
| 11 | La lista no cambia: los botones de estado siguen en todas las filas | El estado queda abierto |
| 12 | La regla vale para las tareas que ya existen, sin migración | Todas tienen ya responsable |
| 13 | Se comprueba con tests de API usando dos cuentas en cada acción restringida, y la pantalla a mano con dos cuentas | El frontend no tiene runner de tests |

## Fuera del alcance

- Reasignar el responsable. Su regla se decide en `reasignar-responsable`. **Aviso para ese change:** E2-7 (CA-2) deja que cualquiera se asigne una tarea ajena sin permiso; si se mantiene así, bastará con asignársela para poder borrarla o cambiarla.
- Roles, administrador, equipos, invitaciones y proyectos.
- Restringir el cambio de estado.
- Papelera o deshacer (PA-2).

## Criterios de aceptación

- DADO una tarea de la que soy responsable CUANDO la borro o cambio su título o su fecha ENTONCES el cambio se aplica como hasta ahora.
- DADO una tarea de otra persona CUANDO pido borrarla ENTONCES recibo un 403 con el texto de la decisión 8 y la tarea y sus comentarios siguen.
- DADO una tarea de otra persona CUANDO pido cambiar su título ENTONCES recibo un 403 con ese texto y conserva el título.
- DADO una tarea de otra persona CUANDO pido poner, cambiar o quitar su fecha ENTONCES recibo un 403 con ese texto y conserva la fecha que tuviera.
- DADO una tarea de otra persona CUANDO pido cambiar su título o su fecha con un valor no válido ENTONCES recibo un 403, no un 422.
- DADO una tarea que no existe CUANDO pido borrarla o cambiar su título o su fecha ENTONCES recibo un 404.
- DADO que no he iniciado sesión CUANDO pido cualquiera de esos cambios ENTONCES recibo un 401 y nada cambia.
- DADO una tarea de otra persona, en cualquier estado CUANDO cambio su estado ENTONCES se aplica sin confirmación.
- DADO una tarea de otra persona CUANDO la comento ENTONCES el comentario se guarda.
- DADO una tarea de otra persona CUANDO la abro ENTONCES veo su título, su estado, su fecha (o que no tiene) y si está vencida, junto al texto de la decisión 8, y no hay control para editar el título, cambiar o quitar la fecha ni borrarla.
- DADO una tarea de la que soy responsable CUANDO la abro ENTONCES tengo los mismos controles que hoy y no veo ese texto.
- DADO la lista con tareas propias y ajenas CUANDO la miro ENTONCES todas las filas tienen los tres botones de estado.

## Dónde toca el código

- **API:** `DELETE /tasks/{id}` (`tasks_controller.ts`), `PATCH /tasks/{id}/title` (`task_titles_controller.ts`) y `PUT /tasks/{id}/due-date` (`task_due_dates_controller.ts`). Los comentarios de esos controladores, sus decoradores y `docs/api/openapi.json` dicen hoy que cualquiera puede.
- **Tests:** «se puede borrar la tarea que lleva otra persona» (`delete.spec.ts`) y «se puede editar la tarea de otra persona» (`title.spec.ts`) describen lo contrario de la regla nueva.
- **Pantalla:** `frontend/src/pages/task-page.tsx`, `task-title-editor.tsx`, `task-delete-action.tsx` y la traducción de errores de `frontend/src/lib/api.ts`. El responsable ya llega con su `id`.
- **Specs:** en `tasks` cambian «Editar el título», «Fecha de vencimiento opcional» y «Borrar una tarea».
- **Documentación:** la regla de roles planos de `docs/contexto.md`, las menciones a RF-25 «en revisión» del PRD, `docs/capabilities/tasks/README.md` y las historias de E2 que dicen «sin permiso especial» para estas tres acciones.
