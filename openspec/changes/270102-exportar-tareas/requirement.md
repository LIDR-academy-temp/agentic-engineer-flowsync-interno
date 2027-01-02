# Requisito: descargar la lista que se está viendo

- **Origen:** fila `exportar-tareas` de [`docs/backlog.md`](../../../docs/backlog.md) y su ficha · RF-28 del [PRD](../../../docs/prd/flowsync-mvp.md)
- **Cerrado con:** Antonio Pérez · 2027-01-02. Aceptó de antemano las recomendaciones, sin revisar la tabla fila a fila

## Problema

La lista solo se puede mirar dentro de FlowSync. Para llevarla a una reunión hay que copiarla a mano.

## Decisiones cerradas

| # | Decisión | Por qué |
|---|---|---|
| 1 | Se descarga un **CSV**. No hay otros formatos | Se abre en cualquier hoja de cálculo y se lee como texto |
| 2 | Se descarga la lista **con los filtros puestos** (estado y «Mías»), en su mismo orden y entera. Sin filtro de estado, las pendientes y en curso | «Se exporta lo que se está viendo» (ficha) |
| 3 | Los datos son los del momento de descargar: si otra persona ha cambiado algo desde que se cargó la lista, el archivo trae lo nuevo | «Lo que se está viendo» es el alcance y el orden, no una foto de la pantalla |
| 4 | Una primera línea `Título`, `Responsable`, `Estado`, `Comentarios` y una línea por tarea, con esas columnas en ese orden | Es lo que muestra cada fila |
| 5 | Responsable: su nombre, o «Sin nombre». Estado: «Pendiente», «En curso» o «Hecho». Comentarios: el número, también `0` | Las palabras de la pantalla; en una columna, un hueco no se distingue de un dato que falta |
| 6 | No van la fecha de vencimiento, el email, el identificador, las fechas de creación o cambio ni el texto de los comentarios | La lista no los muestra (RF-15) y el email no se expone |
| 7 | UTF-8 con BOM, separado por `;`, líneas terminadas en CRLF. Un campo con `;`, comillas o saltos de línea va entre comillas, con las comillas dobladas | Que las tildes y las columnas se abran bien en una hoja de cálculo en castellano |
| 8 | Un título o un nombre que empiece por `=`, `+`, `-`, `@`, tabulador o salto de línea se escribe con un apóstrofo delante | Cualquier cuenta puede escribirlos, y una hoja de cálculo los ejecutaría como fórmula. Coste aceptado: «- revisar» sale como «'- revisar» |
| 9 | El archivo se llama `tareas-AAAA-MM-DD.csv`, con el día de quien lo descarga | «Hoy» es el día de quien mira |
| 10 | Lo genera **la API**, que acota, ordena y rechaza los filtros igual que la lista: uno no válido responde 422 sin archivo. Sin dependencias nuevas | Una sola definición de la lista, y comprobable con tests |
| 11 | Descarga cualquier cuenta con sesión. Sin sesión, 401. Descargar no cambia ninguna tarea | No hay vistas privadas |
| 12 | En la lista hay un botón «Descargar CSV», operable con el teclado. Solo se ofrece cuando la lista ha cargado: no mientras carga, ni si falla, ni con un filtro no válido | No descargar algo distinto de lo que se ve |
| 13 | Con la vista vacía el botón sigue y el archivo trae solo la primera línea | Vacío es una respuesta legítima |
| 14 | Mientras se prepara se ve «Preparando…» y no se puede pedir otra vez. Si falla, se dice en la pantalla, la lista sigue y no se descarga nada | Como las demás acciones |
| 15 | La descarga acota siempre como la lista, **también con los filtros que la lista gane después**, en particular la búsqueda de `buscar-tareas` | Si no, con una búsqueda puesta se descargaría más de lo que se ve |
| 16 | Se abre a la vez que `buscar-tareas`, y los dos tocan la spec `tasks`. Quien llegue segundo refresca su delta, cubre la descarga de una lista buscada y vuelve a aprobar | Regla de la columna «Capabilities» del backlog, aceptada por quien lo pide |
| 17 | Se comprueba con tests de API; el botón, a mano, abriendo además el archivo en una hoja de cálculo | El frontend no tiene runner de tests |

## Fuera del alcance

- XLSX, PDF, JSON o copiar al portapapeles.
- Elegir columnas, separador o formato; descargar una sola tarea o sus comentarios.
- Importar tareas.
- Envíos programados, por correo o enlaces para compartir.
- La búsqueda en sí (`buscar-tareas`) y ordenar la lista (PA-3).

## Criterios de aceptación

- DADO tareas en los tres estados CUANDO descargo sin filtro ENTONCES el archivo trae las pendientes y en curso, no las hechas, en el orden de la lista.
- DADO un filtro de estado, «Mías» o los dos CUANDO descargo ENTONCES el archivo trae exactamente las tareas de esa vista.
- DADO que otra sesión ha cambiado una tarea desde que cargué la lista CUANDO descargo ENTONCES el archivo trae el cambio.
- DADO una tarea con fecha de vencimiento y comentarios CUANDO descargo ENTONCES hay las cuatro columnas de la decisión 4, sin fecha, email, identificador ni texto de comentarios.
- DADO tareas sin comentarios y de una cuenta sin nombre CUANDO descargo ENTONCES leo `0` y «Sin nombre».
- DADO títulos con tildes, ñ, `;`, comillas y saltos de línea CUANDO abro el archivo en una hoja de cálculo ENTONCES cada tarea ocupa una fila y cada dato su columna, con el texto intacto.
- DADO un título o un nombre que empieza como en la decisión 8 CUANDO descargo ENTONCES lleva el apóstrofo delante y no se ejecuta como fórmula.
- DADO una vista sin tareas CUANDO descargo ENTONCES el archivo trae solo la primera línea.
- DADO un filtro no válido CUANDO pido la descarga a la API ENTONCES responde 422 sin archivo; en la pantalla no hay botón.
- DADO que no he iniciado sesión CUANDO pido la descarga ENTONCES recibo un 401 y ninguna tarea.
- DADO que descargo varias veces CUANDO reviso las tareas ENTONCES ninguna ha cambiado, tampoco su fecha de última modificación.
- DADO la lista CUANDO llego al botón con el tabulador y lo pulso ENTONCES se descarga `tareas-AAAA-MM-DD.csv` con mi día.
- DADO que la lista está cargando o no se ha podido cargar CUANDO miro la pantalla ENTONCES no se ofrece descargar.
- DADO que el servidor aún no ha respondido CUANDO miro el botón ENTONCES dice «Preparando…» y no se puede pulsar otra vez.
- DADO el backend parado CUANDO pulso el botón ENTONCES leo un mensaje, la lista sigue a la vista y no se descarga nada.

## Dónde toca el código

- **API:** una ruta nueva en `backend/start/routes.ts`, que debe ir antes de `:id` para no leerse como una tarea. Reutiliza `listTasksValidator` y la consulta de `index` en `backend/app/controllers/tasks_controller.ts`, sin duplicarla. Después, decoradores OpenAPI, `docs/api/openapi.json`, el cliente de `.adonisjs/client/` y la tabla de `docs/architecture.md`.
- **Tests:** en `backend/tests/functional/tasks/`.
- **Pantalla:** `frontend/src/pages/tasks-page.tsx` (botón y fallo) y `frontend/src/lib/api.ts`, donde `request()` solo sabe leer JSON.
- **Specs:** en `tasks`, un requisito nuevo para la descarga.
- **Documentación:** el criterio de aceptación de RF-28 en el PRD, que remite a este requisito, y `docs/capabilities/tasks/README.md`.
- **Choque con `buscar-tareas`:** `index`, `listTasksValidator`, `tasks-page.tsx` y `listTasks` en `api.ts`.
