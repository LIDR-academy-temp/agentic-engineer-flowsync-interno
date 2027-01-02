# Requisito: buscar una tarea por su título

- **Origen:** fila `buscar-tareas` de [`docs/backlog.md`](../../../docs/backlog.md) y su ficha · RF-27 del [PRD](../../../docs/prd/flowsync-mvp.md)
- **Cerrado con:** Antonio Pérez · 2027-01-02. Aceptó de antemano las recomendaciones, sin revisar la tabla fila a fila

## Problema

Para encontrar una tarea hay que recorrer la lista. Los filtros acotan por estado y por «Mías», pero no por lo que dice la tarea.

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | Se busca **solo en el título**. No en comentarios, responsable ni fecha | La ficha |
| 2 | Coincide si el título **contiene** lo escrito, como un solo texto seguido: «informe ventas» no encuentra «Informe de ventas» | «Parte de su título» (RF-27), sin reglas de palabras que explicar |
| 3 | No distingue mayúsculas, tildes ni diéresis: «revision» encuentra «Revisión». La **ñ no es una n**: «ano» no encuentra «año» | En castellano se teclea a menudo sin tildes, y la ñ es otra letra |
| 4 | Los espacios de los extremos se quitan; los de en medio cuentan. `%`, `_` y `\` son texto, no comodines | Se busca lo que se ha escrito |
| 5 | Una búsqueda vacía o solo de espacios es no buscar, sin error | Como el filtro por responsable vacío |
| 6 | Como mucho 200 caracteres, quitados los extremos. Por encima, o si no es un único texto, la API responde 422 señalando la búsqueda. La pantalla lo dice junto al campo, conserva lo escrito y no muestra lista ni mensaje de lista vacía. El campo no recorta | Ningún título pasa de 200, y un fallo no puede leerse como «no hay ninguna» |
| 7 | La búsqueda **se suma** a los filtros de estado y de responsable. Sin filtro de estado busca en las pendientes y en curso; las hechas se buscan eligiendo «Hecho» | Los filtros siguen significando lo mismo con y sin búsqueda |
| 8 | Se busca al pulsar **Intro o el botón «Buscar»**, no mientras se escribe. Con una búsqueda puesta hay «Quitar búsqueda»; enviar el campo vacío hace lo mismo | Una petición y una entrada del historial por búsqueda, sin resultados que salten al teclear |
| 9 | La búsqueda vive en la dirección (`q`), como los filtros: recargar la mantiene, «Atrás» la deshace, entrar en `/tasks` la quita y el campo muestra la que está puesta | Los tres acotan la lista igual |
| 10 | Buscar conserva los filtros, y cambiar un filtro conserva la búsqueda. «Volver a la vista por defecto», ante un filtro no válido, quita todo | Cambiar uno no debe perder los otros |
| 11 | Volver desde la tarea abierta conserva la búsqueda, también la vuelta automática tras borrarla | Igual que los filtros |
| 12 | Decide qué coincide **la API**; la pantalla no repite la comparación | Una sola definición, como el filtro por responsable |
| 13 | Sin resultados, el mensaje cita lo buscado y el alcance, y ofrece «Quitar búsqueda»; no afirma que el espacio esté vacío ni que no quede nada. Textos, abajo | «No coincide» no es «no hay nada» |
| 14 | Al crear una tarea con una búsqueda puesta, aparece si coincide. Si no, se avisa: «“{título}” se ha creado, pero no coincide con la búsqueda, así que no aparece en esta vista.» Si además la deja fuera el filtro de estado, se da solo el aviso de hoy | Que el formulario no parezca no hacer nada |
| 15 | El orden y el contenido de cada fila no cambian. No se resalta la coincidencia ni se cuentan resultados | Lo pedido es encontrarla. PA-3 sigue abierta |
| 16 | Busca cualquier cuenta con sesión, en todas las tareas, también las ya creadas. Sin sesión, 401. Buscar no cambia ninguna tarea | No hay vistas privadas |
| 17 | Se comprueba con tests de API y la pantalla a mano | El frontend no tiene runner de tests |

### Textos sin resultados (decisión 13)

| Filtros | Mensaje |
|---|---|
| Ninguno | «No hay ninguna tarea pendiente ni en curso con “{texto}” en el título» |
| Estado | «No hay ninguna tarea en «{estado}» con “{texto}” en el título» |
| «Mías» | «No tienes ninguna tarea pendiente ni en curso con “{texto}” en el título» |
| «Mías» y estado | «No tienes ninguna tarea en «{estado}» con “{texto}” en el título» |

Sin filtro de estado, se añade: «Las hechas quedan fuera: elige «Hecho» para buscar en ellas.»

## Fuera del alcance

- Buscar en comentarios, por responsable o por fecha.
- Buscar por palabras sueltas, con errores de escritura, con operadores o por relevancia.
- Buscar en los tres estados a la vez.
- Buscar mientras se escribe, sugerencias, búsquedas guardadas o recientes y atajos de teclado propios.
- Resaltar la coincidencia, contar resultados, ordenar o paginar.
- Descargar lo encontrado (`exportar-tareas`).

## Criterios de aceptación

- DADO una tarea «Revisión del informe» CUANDO busco «informe», «REVISION» o «sión del» ENTONCES aparece.
- DADO las tareas «Plan del año» y «Plan anual» CUANDO busco «ano» ENTONCES no aparece «Plan del año».
- DADO una tarea «Informe de ventas» CUANDO busco «informe ventas» ENTONCES no aparece.
- DADO títulos con y sin `%`, `_` o `\` CUANDO busco uno de esos caracteres ENTONCES solo salen los que lo contienen.
- DADO una búsqueda con espacios en los extremos CUANDO la envío ENTONCES se busca sin ellos.
- DADO la lista CUANDO envío una búsqueda vacía o solo de espacios ENTONCES veo la lista sin buscar.
- DADO una búsqueda de 200 caracteres CUANDO la envío ENTONCES se busca; DADO una de 201 ENTONCES la API responde 422, la pantalla lo dice junto al campo, conserva el texto y no dice que no haya tareas.
- DADO tareas coincidentes en los tres estados CUANDO busco sin filtro de estado ENTONCES veo las pendientes y en curso, no las hechas; CUANDO elijo «Hecho» ENTONCES veo las hechas que coinciden.
- DADO tareas coincidentes mías y de otra persona CUANDO busco con «Mías» ENTONCES veo solo las mías.
- DADO varias tareas coincidentes CUANDO busco ENTONCES salen en el orden de la lista.
- DADO que estoy escribiendo en el buscador CUANDO no he pulsado Intro ni «Buscar» ENTONCES la lista no cambia.
- DADO que uso solo el teclado CUANDO busco y quito la búsqueda ENTONCES puedo hacer las dos cosas.
- DADO una búsqueda puesta CUANDO recargo ENTONCES sigue puesta y escrita en el campo.
- DADO que he buscado CUANDO pulso «Atrás» ENTONCES vuelve lo anterior, en la lista y en el campo.
- DADO una búsqueda y filtros puestos CUANDO cambio un filtro o quito la búsqueda ENTONCES lo demás sigue puesto.
- DADO una búsqueda puesta CUANDO abro una tarea y vuelvo, o la borro ENTONCES la búsqueda y los filtros siguen puestos.
- DADO una búsqueda sin resultados CUANDO se muestra la lista ENTONCES leo el mensaje de la tabla que toca, con «Quitar búsqueda».
- DADO una búsqueda puesta CUANDO creo una tarea que coincide ENTONCES aparece; si no coincide, se me avisa.
- DADO una búsqueda puesta CUANDO cambio de estado la única tarea que coincide y sale de la vista ENTONCES veo el aviso de hoy y el mensaje sin resultados de esa búsqueda.
- DADO que la lista no se puede cargar CUANDO hay una búsqueda puesta ENTONCES veo el fallo, no que no haya resultados.
- DADO que no he iniciado sesión CUANDO busco ENTONCES recibo un 401 y ninguna tarea.
- DADO que busco varias veces CUANDO reviso las tareas ENTONCES ninguna ha cambiado, tampoco su fecha de última modificación.

## Dónde toca el código

- **API:** `index` en `backend/app/controllers/tasks_controller.ts` y `listTasksValidator` en `backend/app/validators/task.ts`. El `LIKE` de SQLite solo iguala mayúsculas en ASCII y no ignora tildes: las decisiones 3 y 4 no salen solas. Después, decoradores OpenAPI y `docs/api/openapi.json`.
- **Tests:** en `backend/tests/functional/tasks/`.
- **Pantalla:** `frontend/src/pages/tasks-page.tsx` (campo de búsqueda, mensajes de lista vacía, aviso al crear y la consulta que cuenta las hechas, que no debe lanzarse al buscar) y `lib/api.ts` (`listTasks` y la traducción del 422). `components/task-item.tsx` y `pages/task-page.tsx` ya pasan la dirección entera al ir y volver.
- **Specs:** en `tasks`, la búsqueda afecta a «Una sola lista compartida», «Filtrar por estado», «Lista vacía con «Mías»» y «Volver de una tarea conserva los filtros».
- **Documentación:** el criterio de aceptación de RF-27 en el PRD, que remite a este requisito, y `docs/capabilities/tasks/README.md`.
