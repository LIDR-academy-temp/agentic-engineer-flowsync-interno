# Requisito: borrar una tarea

- **Origen:** [E2-10](../backlog/E2-gestion-tareas/us-borrar-tarea.md) (RF-12) · fila E2-10 de [`docs/backlog.md`](../backlog.md)
- **Cerrado con:** Antonio · 2026-12-31

> **Nota del 1 ene 2027:** [RF-25](../prd/flowsync-mvp.md) sustituye las decisiones 1 y 14 y el criterio 2: una tarea solo la borra su responsable. El texto cerrado no se reescribe.

## Problema

Quien forma parte del equipo necesita quitar una tarea que ya no tiene sentido, para que la lista no se llene de trabajo que nadie va a hacer. Es la única acción irreversible del producto y los roles son planos, así que no puede completarse por accidente.

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | Cualquiera con sesión borra cualquier tarea, propia o ajena, en cualquier estado | Roles planos (RF-12, CA-3) |
| 2 | Sin sesión, la API responde 401 y no se borra nada | CA-10, igual que el resto de rutas de tareas |
| 3 | La fila se elimina de la base de datos: sin papelera, deshacer ni marca de «borrada». No hay migración | CA-8. Los identificadores no se reutilizan, así que un enlace antiguo no abre otra tarea |
| 4 | Solo se borra desde la tarea abierta, no desde la lista (CA-7, aceptado) | Aleja el gesto irreversible de los botones de estado |
| 5 | Se confirma en un panel dentro de la propia tarea, sin `window.confirm` ni dependencias nuevas. El foco inicial va a «Cancelar» y Escape cancela | Pulsar Intro dos veces no debe borrar |
| 6 | Texto: «¿Borrar “{título}”? Se borrará para todo el equipo y no se puede recuperar.» Botones «Borrar definitivamente» y «Cancelar» | CA-5 |
| 7 | Mientras se borra se muestra «Borrando…» con los botones desactivados. No se da por borrada hasta que responde el servidor | Es irreversible: no se anticipa el resultado |
| 8 | Tras borrar se vuelve a la lista sin filtro, con el aviso «Has borrado “{título}”». «Atrás» no regresa a la tarea borrada | Que se note que ha funcionado |
| 9 | Si falla la red o el servidor, la tarea sigue abierta, con un mensaje y la opción de reintentar | Nada debe parecer borrado sin estarlo |
| 10 | Borrar una tarea que ya no existe responde 404, y la pantalla dice «Esta tarea ya no existe», con salida a la lista (CA-11, aceptado) | No es un fallo del sistema |
| 11 | Los demás dejan de verla cuando vuelven a cargar la lista | La lista viva es E3-2 |
| 12 | «Hecho» no cambia: sigue siendo consultable | CA-9 |
| 13 | **PA-8, solo para el borrado:** quien tiene a la vista una tarea que otra persona borra no recibe aviso en el momento. Al intentar actuar sobre ella (borrar, cambiar estado, título o fecha) ve «Esta tarea ya no existe»; en la lista, además, la fila desaparece | Sin lista viva, el primer momento en que puede enterarse es al actuar |
| 14 | **PA-10:** se acepta que cualquiera que se registre pueda borrar cualquier tarea, mientras FlowSync no se publique en un sitio accesible. Antes de publicarlo hay que volver a decidirlo | En una demo local no hay desconocidos que puedan llegar a la aplicación |

## Fuera del alcance

- Papelera, deshacer e histórico.
- Borrar desde la lista y borrar varias tareas a la vez.
- Que la tarea desaparezca sola de las pantallas abiertas, o avisar en el momento (E3-2).
- PA-8 para cambios que no sean un borrado (reasignar, o cambiar título, estado o fecha a la vez que otra persona).
- Permisos, roles y límites al registro.

## Criterios de aceptación

### API (test)

1. DADO que tengo sesión y existe una tarea mía, CUANDO la borro, ENTONCES la API responde con éxito, pedirla responde 404 y no aparece en la lista con ningún filtro.
2. DADO que la tarea la lleva otra persona, CUANDO la borro, ENTONCES se borra igual.
3. DADO que la tarea está en «Hecho», CUANDO la borro, ENTONCES se borra igual.
4. DADO que hay varias tareas, CUANDO borro una, ENTONCES las demás siguen sin cambios.
5. DADO que he borrado una tarea, CUANDO otra cuenta pide la lista, ENTONCES tampoco la recibe.
6. DADO que no envío un token válido, CUANDO intento borrar una tarea, ENTONCES la API responde 401 y la tarea sigue existiendo.
7. DADO que la tarea ya se ha borrado, CUANDO intento borrarla otra vez, ENTONCES la API responde 404.

### Pantalla (a mano)

8. DADO que estoy en la lista, CUANDO miro una fila, ENTONCES no hay ningún control para borrarla.
9. DADO que tengo una tarea abierta, CUANDO pulso «Borrar», ENTONCES no se borra todavía: aparece el panel con el texto y los botones de la decisión 6, y el foco está en «Cancelar».
10. DADO que se me pide confirmar, CUANDO pulso «Cancelar» o Escape, ENTONCES el panel se cierra y la tarea sigue igual.
11. DADO que uso solo el teclado, CUANDO pulso Intro sobre «Borrar» y otra vez Intro, ENTONCES no se borra nada. Desplazando el foco a «Borrar definitivamente» sí puedo completar el borrado.
12. DADO que he confirmado y el servidor aún no ha respondido, CUANDO miro el panel, ENTONCES veo «Borrando…» y los botones están desactivados.
13. DADO que he confirmado, CUANDO el borrado termina, ENTONCES estoy en la lista sin filtro, la tarea no está, veo «Has borrado “{título}”» y «Atrás» no me devuelve a la tarea borrada.
14. DADO que el backend está parado, CUANDO confirmo el borrado, ENTONCES sigo en la tarea, veo un mensaje y puedo reintentar cuando vuelva.
15. DADO que tengo una tarea abierta y otra sesión la ha borrado, CUANDO confirmo el borrado, ENTONCES veo «Esta tarea ya no existe», sin presentarse como un fallo del sistema, con un botón para volver a la lista.
16. DADO que tengo una tarea abierta y otra sesión la ha borrado, CUANDO guardo un título, guardo una fecha o la quito, ENTONCES veo ese mismo estado en lugar de la tarea.
17. DADO que tengo la lista abierta y otra sesión ha borrado una tarea, CUANDO cambio su estado, ENTONCES la fila desaparece y veo «Esta tarea ya no existe», sin presentarse como un fallo del sistema.
18. DADO que esa era la única fila visible, CUANDO desaparece, ENTONCES veo el estado vacío que corresponda y no un indicador de carga permanente.

## Dónde toca el código

- `backend/start/routes.ts` — grupo `tasks` con sesión obligatoria; no hay ruta de borrado.
- `backend/app/controllers/` — estado, título y fecha tienen cada uno su controlador y ya responden 404 si la tarea no existe; nada borra tareas.
- `backend/tests/functional/tasks/` — `assignee.spec.ts`, `filter.spec.ts` y `title.spec.ts`; ninguno cubre el borrado.
- `frontend/src/lib/api.ts` — no hay llamada de borrado, `RequestOptions` no admite `DELETE` y un 404 sale como «Algo ha ido mal en el servidor».
- `frontend/src/pages/task-page.tsx` — tarea abierta; solo trata el 404 al cargar («Esta tarea no existe…», que se mantiene).
- `frontend/src/components/task-title-editor.tsx` — muestra dentro del editor cualquier error al guardar.
- `frontend/src/pages/tasks-page.tsx` — el cambio de estado fallido restaura la fila; el aviso se limpia al cargar la lista, y `doneCount` solo se calcula si la carga llega vacía.
- `docs/api/openapi.json`, `docs/capabilities/tasks/README.md`, `docs/architecture.md` — hay que reflejar la ruta nueva, según `backend/AGENTS.md`.
