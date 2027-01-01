# Requisito: filtrar la lista por responsable

- **Origen:** fila `filtrar-por-responsable` de [`docs/backlog.md`](../../../../docs/backlog.md) y su ficha · RF-26 del [PRD](../../../../docs/prd/flowsync-mvp.md)
- **Cerrado con:** Antonio · 2027-01-01
- **Change:** `270101-filtrar-por-responsable`, abierto con `270101-reasignar-responsable` todavía en curso. Los dos tocan la spec `tasks`: está acordado que quien se archive segundo refresca su delta y vuelve a aprobar.

## Problema

La lista solo se acota por estado. Cada fila muestra su responsable, pero con la lista crecida hay que buscar las propias a ojo.

> «Con tantas tareas ya no encuentro las mías.»

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | Solo dos opciones: **«Todo el equipo»** y **«Mías»**. No se puede filtrar por otra persona. «Mías» son las tareas cuyo responsable es la cuenta que pide, las haya creado quien las haya creado | Resuelve lo pedido con el menor control posible |
| 2 | Se combina con el filtro por estado: se aplican los dos. «Mías» sin estado son mis pendientes y en curso | Conserva la vista por defecto |
| 3 | Al entrar se ve todo el equipo | La lista compartida sigue siendo la principal (RF-16) |
| 4 | El filtro vive en la dirección, como el de estado: recargar lo mantiene y entrar en `/tasks` lo quita | Los dos filtros se comportan igual |
| 5 | Filtra la API, no la pantalla | Así funciona el filtro por estado y se puede probar con tests |
| 6 | Un valor no válido recibe un 422 y la pantalla avisa de que el filtro no es válido, nunca una lista vacía | Una lista vacía se leería como «no hay tareas» |
| 7 | Sin resultados, el mensaje dice que es por el filtro y no afirma nada del equipo ni del espacio | No es lo mismo «no tienes nada» que «no hay nada» |
| 8 | «Volver a la lista», desde la tarea abierta, conserva los dos filtros, y también la vuelta automática tras borrarla | Si no, habría que volver a elegir «Mías» después de cada tarea |
| 9 | El orden no cambia y no se agrupa. PA-3 sigue abierta | La petición se resuelve sin decidirlo |
| 10 | Sin migración. Sin sesión, 401 | El responsable ya se guarda |
| 11 | Se actualiza lo que dice que el estado es el único filtro: RF-20, CA-15 de FS-142 y la spec `tasks` | RF-26 ya lo anticipa |
| 12 | Se comprueba con tests de API usando varias cuentas y la pantalla a mano | El frontend no tiene runner de tests |

## Fuera del alcance

- Filtrar por otra persona o por varias.
- Una vista «lo mío» aparte de la lista, o que «Mías» sea la vista de entrada.
- Agrupar u ordenar por persona (PA-3) y la búsqueda.
- Recordar el filtro entre visitas.
- Que la lista se actualice sola (`lista-viva`): una tarea que otra sesión reasigna sigue a la vista hasta volver a pedir la lista.

## Criterios de aceptación

- DADO tareas mías y de otras personas CUANDO elijo «Mías» ENTONCES veo solo aquellas de las que soy responsable.
- DADO una tarea que creé y ahora lleva otra persona CUANDO elijo «Mías» ENTONCES no aparece.
- DADO tareas mías en los tres estados CUANDO elijo «Mías» sin estado ENTONCES veo las pendientes y las que están en curso, sin las hechas.
- DADO «Mías» puesto CUANDO filtro por un estado ENTONCES veo solo mis tareas en ese estado, y al quitar el estado sigo en «Mías».
- DADO que entro en `/tasks` CUANDO se muestra la lista ENTONCES veo las de todo el equipo.
- DADO «Mías» y un estado puestos CUANDO recargo ENTONCES siguen puestos.
- DADO dos cuentas CUANDO cada una pide «Mías» ENTONCES cada una recibe las suyas.
- DADO un valor de filtro no válido CUANDO pido la lista ENTONCES la API responde 422, la pantalla dice que el filtro no es válido y ofrece volver a la vista por defecto.
- DADO que no tengo tareas abiertas y el equipo sí CUANDO elijo «Mías» ENTONCES veo que yo no tengo ninguna pendiente ni en curso, no que el espacio esté vacío ni que al equipo no le quede nada.
- DADO «Mías» y un estado sin tareas mías CUANDO se muestra la lista ENTONCES el mensaje dice que yo no tengo ninguna en ese estado, no que el equipo no la tenga.
- DADO «Mías» puesto CUANDO creo una tarea ENTONCES aparece en la vista, salvo que el filtro de estado la deje fuera, y entonces se me avisa como hoy.
- DADO uno o los dos filtros puestos CUANDO abro una tarea y pulso «Volver a la lista» ENTONCES siguen puestos.
- DADO uno o los dos filtros puestos CUANDO abro una tarea y la borro ENTONCES vuelvo a la lista con ellos puestos y el aviso de qué se ha borrado.
- DADO «Mías» puesto CUANDO abro una tarea, la asigno a otra persona y vuelvo a la lista ENTONCES ya no aparece.
- DADO que estoy en la lista CUANDO uso solo el teclado ENTONCES puedo elegir «Mías» y volver a «Todo el equipo».
- DADO que no he iniciado sesión CUANDO pido la lista filtrada ENTONCES recibo un 401 y no veo ninguna tarea.
- DADO que filtro varias veces CUANDO reviso las tareas ENTONCES ninguna ha cambiado.

## Dónde toca el código

- **API:** `index` en `backend/app/controllers/tasks_controller.ts` y `listTasksValidator` en `backend/app/validators/task.ts`. La descripción OpenAPI del controlador dice que el estado es la única dimensión. Después, regenerar `docs/api/openapi.json`.
- **Tests:** en `backend/tests/functional/tasks/`.
- **Pantalla:** `frontend/src/pages/tasks-page.tsx` (control nuevo junto a `components/task-filter.tsx`, mensajes de lista vacía y la consulta que cuenta las hechas), `lib/api.ts` (`listTasks`), y `components/task-item.tsx` con `pages/task-page.tsx` para conservar los filtros al volver.
- **Specs:** en `tasks`, «Filtrar por estado» y «Una sola lista compartida», cuyo escenario «Dos personas miran la lista» da por hecho que con el mismo filtro dos cuentas reciben las mismas tareas: con «Mías» deja de ser cierto.
- **Documentación:** RF-16 del PRD («idéntica para todos»), RF-20, la historia FS-142 (CA-15) y `docs/capabilities/tasks/README.md`.
