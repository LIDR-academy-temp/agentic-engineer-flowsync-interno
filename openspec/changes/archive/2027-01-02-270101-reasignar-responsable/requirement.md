# Requisito: reasignar el responsable de una tarea

- **Origen:** fila `reasignar-responsable` de [`docs/backlog.md`](../../../../docs/backlog.md) y su ficha · [historia E2-7](../../../../docs/backlog/E2-gestion-tareas/us-reasignar-responsable.md) · RF-10 del [PRD](../../../../docs/prd/flowsync-mvp.md)
- **Cerrado con:** Antonio · 2027-01-01

## Problema

Desde RF-25, el título, la fecha y el borrado de una tarea son solo de su responsable, y el responsable no se puede cambiar. Si esa persona se ausenta, nadie puede hacer esas tres cosas. El estado y los comentarios ya están abiertos a cualquiera.

> «Me voy de vacaciones y mis tareas se quedan bloqueadas: nadie puede tocarlas.»

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | **Cualquier cuenta con sesión puede reasignar cualquier tarea**, propia o ajena, a cualquier persona registrada, también a sí misma | Sirve aunque la ausencia no esté prevista (E2-7, CA-2 y CA-9) |
| 2 | Se acepta que el permiso de RF-25 pase a ser un freno y no un cierre: cualquiera puede asignarse una tarea y después cambiarla o borrarla, sin aviso ni rastro. Con el registro abierto (PA-10), eso incluye a un desconocido | Consecuencia conocida de la decisión 1 |
| 3 | Reasignar no pide confirmación ni muestra advertencia | Coger una tarea no pide permiso (CA-2) |
| 4 | Se puede elegir a todas las cuentas registradas, identificadas por nombre e iniciales, sin email. Se acepta que dos cuentas «Sin nombre» o con el mismo nombre puedan confundirse | CA-5; la spec `tasks` no expone el email |
| 5 | Toda tarea tiene siempre responsable: no existe la opción de dejarla sin nadie (se confirma CA-6) | La lista dice quién lleva qué |
| 6 | Asignar la tarea a quien ya la lleva no cambia nada y no da error (se confirma CA-11) | No hay nada que corregir |
| 7 | Se puede reasignar en cualquier estado, también en «Hecho» | Una tarea hecha también puede necesitar cambios |
| 8 | Reasignar solo cambia el responsable: título, estado, fecha y comentarios siguen igual | CA-7 |
| 9 | No hay notificaciones ni histórico | CA-8 y PRD |
| 10 | Se hace desde la tarea abierta, con un selector y el botón «Guardar», de una en una. La lista no gana controles | Con teclado, un selector que guarda solo puede reasignar sin querer |
| 11 | No se marca a nadie como ausente ni se reasigna en bloque | El producto no muestra presencia (RF-22); el bloque sería otro trabajo |
| 12 | **PA-8, solo para la reasignación:** quien tiene la tarea a la vista no recibe aviso en el momento y, entre dos reasignaciones, gana la última. Si intenta cambiar el título o la fecha, o borrarla, cuando ya no es suya, ve el mensaje de permiso y la tarea se recarga, con el responsable actual y sin esos controles | Sin lista viva, el primer momento en que puede enterarse es al actuar |
| 13 | Errores, por este orden: sin sesión, 401; tarea que no existe, 404; persona que no existe, ausente o vacía, 422. En los tres casos no cambia nada. No hay 403 | Mismo orden que los demás cambios; por la decisión 1 no hay quien no pueda |
| 14 | Se comprueba con tests de API usando varias cuentas y la pantalla a mano. No hay migración | El responsable ya se guarda; el frontend no tiene runner de tests |

## Fuera del alcance

- Restringir quién puede reasignar, roles y administrador.
- Reasignar varias tareas a la vez, o desde la lista.
- Marcar ausencias, notificaciones, histórico y deshacer.
- Que la lista o la tarea abierta se actualicen solas (`lista-viva`), y PA-8 para cambios que no vengan de una reasignación.
- Limitar cuántas tareas «En curso» acumula una persona (PA-4).
- Filtrar por responsable (RF-26).

## Criterios de aceptación

- DADO una tarea mía CUANDO la asigno a otra persona ENTONCES queda a su nombre, sin pedir confirmación.
- DADO una tarea de otra persona CUANDO me la asigno ENTONCES queda a mi nombre y puedo cambiar su título y su fecha, y borrarla.
- DADO una tarea de otra persona CUANDO la asigno a una tercera ENTONCES queda a nombre de la tercera.
- DADO que he reasignado una tarea que llevaba yo CUANDO pido cambiar su título o su fecha, o borrarla ENTONCES recibo un 403 con «Solo su responsable puede cambiar el título o la fecha, o borrarla» y nada cambia.
- DADO una tarea reasignada CUANDO otra cuenta pide la lista ENTONCES la fila muestra el nombre y las iniciales del nuevo responsable.
- DADO varias cuentas registradas CUANDO elijo responsable ENTONCES están todas, también la mía y las que no tienen nombre (como «Sin nombre»), y ninguna muestra su email.
- DADO una tarea CUANDO busco dejarla sin responsable ENTONCES no hay manera en la pantalla, y una petición sin persona recibe un 422.
- DADO una tarea CUANDO la asigno a quien ya la lleva ENTONCES no hay error y la tarea sigue igual.
- DADO una tarea en «Hecho» CUANDO la reasigno ENTONCES se aplica.
- DADO una tarea con fecha y comentarios CUANDO la reasigno ENTONCES conserva título, estado, fecha y comentarios.
- DADO que no he iniciado sesión CUANDO pido reasignar o la lista de personas ENTONCES recibo un 401, nada cambia y no veo a nadie.
- DADO una tarea que no existe CUANDO pido reasignarla ENTONCES recibo un 404, también si la persona indicada no es válida.
- DADO una tarea existente CUANDO pido asignarla a una persona que no existe ENTONCES recibo un 422 y conserva su responsable.
- DADO una tarea abierta que otra persona ha borrado CUANDO la reasigno ENTONCES veo «Esta tarea ya no existe».
- DADO la tarea abierta CUANDO elijo otra persona en el selector, solo con el teclado, y no pulso «Guardar» ENTONCES el responsable no cambia.
- DADO la tarea abierta CUANDO guardo un responsable nuevo ENTONCES veo su nombre y los controles de título, fecha y borrado aparecen o desaparecen según sea yo o no, sin recargar la página.
- DADO que tengo abierta una tarea que otra sesión ha reasignado CUANDO intento cambiar su título o su fecha, o borrarla ENTONCES veo el mensaje de permiso, el responsable actual y ya no tengo esos controles.
- DADO la lista CUANDO la miro ENTONCES no hay ningún control para reasignar.

## Dónde toca el código

- **API:** falta un endpoint para cambiar el responsable (`backend/start/routes.ts`, controlador propio como los de título y fecha, y validador en `validators/task.ts`) y otro para listar las personas, que hoy no existe. Para las personas sirve la forma de `task_assignee_transformer.ts` (`id`, `fullName`, `initials`), no `UserTransformer`, que incluye el email. Después, regenerar `docs/api/openapi.json`.
- **Permiso:** `task.assertAssignedTo` ya compara con el responsable actual; la reasignación no lo llama.
- **Tests:** nuevos en `backend/tests/functional/tasks/`.
- **Pantalla:** `frontend/src/pages/task-page.tsx` (selector y recarga tras un 403, que hoy deja los controles a la vista en `task-title-editor.tsx`, `task-delete-action.tsx` y la fecha), `frontend/src/lib/api.ts` y `lib/types.ts`.
- **Specs:** en `tasks`, requisito nuevo para reasignar; revisar «Una tarea ajena abierta no ofrece lo que no se puede hacer».
- **Documentación:** la regla de roles planos de `docs/contexto.md`; en el PRD, la última frase de RF-25 y PA-10, que dice que un desconocido no puede borrar las tareas del equipo y dejará de ser cierto; `docs/capabilities/tasks/README.md`, y la historia E2-7 (CA-6 y CA-11 dejan de ser propuestos).
