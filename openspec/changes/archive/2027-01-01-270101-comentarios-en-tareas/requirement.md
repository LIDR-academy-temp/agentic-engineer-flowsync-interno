# Requisito: comentarios en las tareas

- **Origen:** fila E2-11 de [`docs/backlog.md`](../../../../docs/backlog.md), a partir de una petición sin historia · RF-24 del [PRD](../../../../docs/prd/flowsync-mvp.md)
- **Cerrado con:** Antonio · 2026-12-31

## Problema

El contexto de una tarea se pierde en el chat, y quien la retoma tiene que preguntar. El equipo necesita dejarlo escrito en la propia tarea y ver desde la lista cuáles tienen algo anotado.

> «Necesitamos poder comentar las tareas. Se nos pierde el contexto en el chat y cada vez que alguien retoma una tiene que preguntar.»

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | Cualquiera con sesión lee y escribe comentarios en cualquier tarea, propia o ajena, en cualquier estado, incluido «Hecho». Sin sesión, la API responde 401 | Roles planos y RF-4 |
| 2 | Un comentario es solo texto y respeta los saltos de línea. Sin formato, enlaces pulsables, adjuntos, menciones ni hilos | No es un chat (RF-24, PRD 4.2) |
| 3 | Se recortan los espacios de los extremos. Vacío se rechaza. Máximo 2.000 caracteres: si se supera, se avisa y no se guarda ni se recorta | El título admite 200; el contexto de una tarea pide más |
| 4 | Cada comentario muestra las iniciales y el nombre del autor («Sin nombre» si no tiene), la fecha y la hora en la zona de quien mira, y el texto. El email del autor no se envía | Saber quién lo dijo y cuándo, sin exponer más datos de los que ya da la lista |
| 5 | Se muestran todos, del más antiguo al más reciente, sin paginar, con el campo para escribir al final | Al retomar la tarea se lee como un relato |
| 6 | Los comentarios se leen y se escriben solo en la tarea abierta | La lista responde «quién está en qué» (RF-17) |
| 7 | Cada fila de la lista muestra cuántos comentarios tiene la tarea («1 comentario», «3 comentarios»), con cualquier filtro. Si no tiene ninguno, no muestra nada | Se ve dónde hay contexto escrito sin abrir cada tarea |
| 8 | Los comentarios no se editan ni se borran. Un comentario equivocado, o con un dato que no debía estar, solo desaparece borrando la tarea entera | Lo pedido es no perder contexto. Aceptado mientras sea una demo local |
| 9 | Al borrar una tarea se borran sus comentarios. La confirmación pasa a decir: «¿Borrar “{título}”? Se borrará, con sus comentarios, para todo el equipo y no se puede recuperar.» | No hay papelera: hay que avisar de lo que se pierde. Sustituye el texto de la decisión 6 de [borrar tarea](../../../../docs/requisitos/borrar-tarea.md) |
| 10 | Las tareas que ya existen empiezan sin comentarios. Comentar no cambia nada de la tarea, tampoco su fecha de última modificación | No hay datos que rellenar |
| 11 | Se envía con un botón o con ⌘/Ctrl+Intro; Intro solo salta de línea. Mientras se envía se muestra «Enviando…» con el botón desactivado, y el comentario no aparece hasta que responde el servidor | Que nada parezca guardado sin estarlo ni se envíe dos veces |
| 12 | Si falla el envío, el texto se conserva y se puede reintentar. Si falla la carga de los comentarios, la tarea se ve igual y los comentarios se reintentan aparte | No perder lo escrito (RNF-10) |
| 13 | Si otra persona ha borrado la tarea, al enviar se ve «Esta tarea ya no existe» y el texto se pierde | Igual que en el resto de acciones sobre una tarea borrada |
| 14 | Salir de la tarea con texto sin enviar lo descarta, sin aviso ni borrador guardado | Mantiene pequeño el alcance |
| 15 | **PA-8, para los comentarios:** los de otras personas, y el número de la lista, se actualizan al abrir o recargar. Sin avisos ni marca de «nuevo» | La actualización en vivo es E3-2 |
| 16 | **PA-10:** cualquiera que se registre lee y escribe comentarios. Se acepta mientras FlowSync no se publique en un sitio accesible; antes de publicarlo hay que volver a decidirlo | Misma condición que el borrado |
| 17 | Las reglas se comprueban con tests de API y la pantalla, a mano | El frontend no tiene runner de tests |

## Fuera del alcance

- Editar y borrar comentarios.
- Formato, enlaces pulsables, adjuntos, menciones, respuestas e hilos.
- Avisos, marcas de «nuevo» o sin leer y actualización en vivo (E3-2).
- Leer o escribir comentarios desde la lista, y filtrar u ordenar por número de comentarios.
- Búsqueda en los comentarios y paginación.
- Borradores guardados y aviso al salir con texto sin enviar.
- Permisos, roles y límites al registro.

## Criterios de aceptación

### API (test)

1. DADO que tengo sesión y hay una tarea mía, CUANDO la comento, ENTONCES la API responde con éxito y al pedir sus comentarios está el mío, con mi nombre, mis iniciales, el texto y la fecha y hora.
2. DADO que la tarea la lleva otra persona y está en «Hecho», CUANDO la comento, ENTONCES el comentario se guarda igual.
3. DADO que envío en la petición otro autor, CUANDO comento, ENTONCES el autor es el de mi sesión.
4. DADO que una tarea tiene varios comentarios de dos cuentas, CUANDO cualquiera de ellas los pide, ENTONCES recibe todos, del más antiguo al más reciente, y ninguno de otra tarea.
5. DADO cualquier comentario, CUANDO lo recibo, ENTONCES los datos del autor no incluyen su email.
6. DADO un texto con espacios en los extremos y saltos de línea en medio, CUANDO lo envío, ENTONCES se guarda sin los espacios de los extremos y con los saltos de línea.
7. DADO un texto vacío, ausente o solo de espacios y saltos de línea, CUANDO lo envío, ENTONCES la API responde 422 y no se guarda nada.
8. DADO un texto de 2.000 caracteres, CUANDO lo envío, ENTONCES se guarda entero. DADO uno de 2.001, ENTONCES la API responde 422 y no se guarda nada.
9. DADO que no envío un token válido, CUANDO intento leer o escribir comentarios, ENTONCES la API responde 401 y no se guarda nada.
10. DADO que la tarea no existe, CUANDO intento leer o escribir sus comentarios, ENTONCES la API responde 404.
11. DADO una tarea, CUANDO la comento, ENTONCES su título, estado, responsable, fecha de vencimiento y fecha de última modificación no cambian.
12. DADO que dos tareas tienen comentarios, CUANDO borro una, ENTONCES sus comentarios dejan de existir en la base de datos y los de la otra siguen.
13. DADO que hay tareas con cero, uno y varios comentarios, CUANDO pido la lista, con o sin filtro, ENTONCES cada tarea trae su número de comentarios correcto.
14. DADO una tarea con comentarios, CUANDO cambio su estado o su título, ENTONCES la respuesta trae el mismo número de comentarios.

### Pantalla (a mano)

15. DADO que una tarea no tiene comentarios, CUANDO la abro, ENTONCES veo «Todavía no hay comentarios» y el campo para escribir el primero.
16. DADO que una tarea tiene comentarios, CUANDO la abro, ENTONCES los veo del más antiguo al más reciente, cada uno con iniciales, nombre, fecha, hora local y texto, y con el campo para escribir debajo.
17. DADO un comentario con saltos de línea, una dirección web y etiquetas HTML, CUANDO lo veo, ENTONCES respeta los saltos, la dirección no se puede pulsar y las etiquetas se leen como texto.
18. DADO que estoy escribiendo, CUANDO pulso Intro, ENTONCES salta de línea y no se envía. CUANDO pulso ⌘/Ctrl+Intro, o llego al botón con el tabulador y lo pulso, ENTONCES se envía.
19. DADO que he enviado y el servidor aún no ha respondido, CUANDO miro el formulario, ENTONCES veo «Enviando…», no puedo enviarlo otra vez y el comentario no aparece todavía.
20. DADO que el envío ha salido bien, ENTONCES el comentario aparece al final y el campo queda vacío.
21. DADO un texto vacío o de más de 2.000 caracteres (pegado entero, sin recortes), CUANDO lo envío, ENTONCES veo el motivo junto al campo y el texto sigue ahí.
22. DADO que el backend está parado, CUANDO envío un comentario, ENTONCES veo un mensaje, el texto sigue en el campo y puedo reintentar cuando vuelva.
23. DADO que bloqueo en el navegador la petición de comentarios, CUANDO abro la tarea, ENTONCES veo la tarea y, en el sitio de los comentarios, un mensaje con reintento que funciona al quitar el bloqueo.
24. DADO que tengo una tarea abierta y otra sesión la ha borrado, CUANDO envío un comentario, ENTONCES veo «Esta tarea ya no existe», sin presentarse como un fallo del sistema, con salida a la lista.
25. DADO que tengo una tarea abierta y otra sesión la comenta, CUANDO no hago nada, ENTONCES no aparece; CUANDO recargo, ENTONCES aparece.
26. DADO que hay texto sin enviar, CUANDO vuelvo a la lista y abro otra vez la tarea, ENTONCES no se me ha avisado y el campo está vacío.
27. DADO cualquier comentario, propio o ajeno, CUANDO lo miro, ENTONCES no hay ningún control para editarlo ni borrarlo.
28. DADO que tengo una tarea abierta, CUANDO pulso «Borrar», ENTONCES la confirmación muestra el texto de la decisión 9.
29. DADO tareas con cero, uno y tres comentarios, CUANDO miro la lista, ENTONCES la primera no muestra nada, la segunda «1 comentario» y la tercera «3 comentarios».
30. DADO que acabo de comentar una tarea, CUANDO vuelvo a la lista, ENTONCES su número ya lo incluye, y sigue ahí después de cambiarle el estado.

## Dónde toca el código

- `backend/database/migrations/` — hay `users`, `auth_access_tokens` y `tasks`; nada guarda comentarios. `database/schema.ts` se regenera con la migración.
- `backend/app/models/task.ts` — la tarea solo se relaciona con su responsable.
- `backend/start/routes.ts` — grupo `tasks` con sesión obligatoria; no hay rutas de comentarios.
- `backend/app/validators/task.ts` — reglas del título, estado, filtro y fecha.
- `backend/app/transformers/task_transformer.ts` — forma de la fila, sin número de comentarios. La usan la lista, crear, cambiar estado (`task_statuses_controller.ts`) y editar título (`task_titles_controller.ts`).
- `backend/app/transformers/task_assignee_transformer.ts` — nombre e iniciales sin email, lo mismo que necesita el autor.
- `backend/app/controllers/tasks_controller.ts` — `destroy` borra solo la tarea.
- `backend/tests/functional/tasks/` — no hay tests de comentarios; `delete.spec.ts` cubre el borrado.
- `frontend/src/lib/api.ts` — no hay llamadas de comentarios ni nombre para el campo en los errores. El aviso de longitud máxima empieza en minúscula (fallo conocido del backlog), y el del comentario lo heredaría: este requisito no pide arreglarlo.
- `frontend/src/lib/types.ts` — la tarea no tiene número de comentarios ni existe el tipo comentario.
- `frontend/src/pages/task-page.tsx` — tarea abierta; ya tiene el estado «Esta tarea ya no existe».
- `frontend/src/components/task-delete-action.tsx` — texto actual de la confirmación.
- `frontend/src/components/task-item.tsx` — fila de la lista.
- `frontend/src/pages/tasks-page.tsx` — tras cambiar el estado sustituye la fila por la respuesta del servidor: si esa respuesta no trae el número, desaparece.
- `frontend/src/components/ui/` — no hay componente de área de texto.
- `docs/api/openapi.json`, `docs/capabilities/tasks/README.md`, `docs/architecture.md` — hay que reflejar lo nuevo, según `backend/AGENTS.md`.
