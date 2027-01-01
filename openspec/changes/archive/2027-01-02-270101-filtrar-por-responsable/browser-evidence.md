# Recorrido en navegador: 270101-filtrar-por-responsable

Lo anotó la sesión que implementó, con Playwright, el 2027-01-02, sobre el código ya corregido tras la revisión adversarial. No es la verificación: es la observación en la que puede apoyarse.

## Cómo se montó

- Frontend: `npm run dev` en `:5173`. API: `NODE_ENV=test node ace serve` en `:3333`, sobre `tmp/db.test.sqlite3`, para no escribir en la base de desarrollo.
- La API solo abre CORS en desarrollo (`config/cors.ts`). El navegador de prueba añadió esas cabeceras a las respuestas; el código no se tocó.
- Dos cuentas, Ada (quien mira) y Grace. La reasignación «por otra sesión» se hizo desde un segundo contexto de navegador con la sesión de Grace, por la pantalla.
- Los fallos de carga se simularon cortando la petición o respondiendo 500. Los borrados «por otra vía», con `DELETE` a la API.
- Al terminar se pararon los dos servidores. La consola solo tuvo los errores provocados (404, 422, 500 y peticiones cortadas).

## Observado

### Lista vacía con «Mías»

| Id | Situación | Lo que se vio |
|---|---|---|
| vacia-0 | Entrar sin ninguna tarea, sin filtros | «Aquí todavía no hay nada» (sin cambios) |
| vacia-1 | «Mías», equipo sin tareas | «No tienes ninguna tarea pendiente ni en curso» / «Lo ves así por el filtro «Mías». Elige «Todo el equipo» para quitarlo.» |
| vacia-2 | «Mías», equipo solo con hechas | El mismo mensaje |
| vacia-3 | «Mías», equipo con abiertas de Grace | El mismo mensaje |
| vacia-4 | «Mías» + «En curso» sin ninguna | «No tienes ninguna tarea en «En curso»» / «Lo ves así por los filtros puestos. Prueba con otro estado o elige «Todo el equipo».» |
| vacia-5 | «Mías» + «Hecho» sin ninguna | Lo mismo, con «Hecho» |
| vacia-6 | Con «Mías», marcar «Hecho» la única abierta | Aviso «… ha pasado a «Hecho» y ya no aparece en esta vista.» y «No tienes ninguna tarea pendiente ni en curso» |
| vacia-7 | Con «Mías», cambiar el estado de la única fila, ya borrada | «Esta tarea ya no existe.» y el mensaje de «Mías». Solo salió el `PATCH`: no se pidieron las hechas |
| vacia-8 | «Mías» y la petición cortada | «No se pudo conectar con el servidor. …», sin ningún mensaje de vacío |
| vacia-9 | «Mías» + «Pendiente» y un 500 | «Algo ha ido mal en el servidor. …», sin ningún mensaje de vacío |

### Elegir el filtro

| Id | Situación | Lo que se vio |
|---|---|---|
| elegir-al-entrar | `/tasks` | «Todo el equipo» marcado y la tarea de Grace a la vista |
| teclado-1 a 4 | Solo Tab / Shift+Tab, Intro y espacio | «Mías» y «Todo el equipo» se eligen con las dos teclas; la dirección y `aria-pressed` cambian |
| elegir-recargar | «Mías» + «Pendiente» y recargar | Siguen los dos puestos y solo filas de Ada |
| crear-1, crear-2 | Crear con «Mías», sin estado y en «Pendiente» | La tarea aparece |
| crear-3, crear-4 | Crear con «Mías» en «En curso» y «Hecho» | No aparece; «… se ha creado como pendiente, así que no aparece en esta vista.» |
| combinar-1 | Con los dos, quitar el estado | `/tasks?assignee=me`, sigue «Mías» |
| combinar-2 | Con los dos, «Todo el equipo» | `/tasks?status=pending`, aparece también la de Grace |

### Filtro no válido

| Id | Dirección | Lo que se vio |
|---|---|---|
| invalido-1, 2 | `?assignee=x`, solo y con `status=done` | «El filtro por responsable que has pedido no es válido. Por eso no ves ninguna tarea: no significa que no haya ninguna.» y «Volver a la vista por defecto»; ninguna opción marcada en el grupo de responsable; ningún mensaje de vacío |
| invalido-3, 4 | Crear ahí con `status=done` e `in_progress` | Solo el aviso de filtro no válido: **no** sale «se ha creado como pendiente» |
| invalido-5 | Pulsar «Volver a la vista por defecto» | `/tasks`, sin filtros, con las dos tareas creadas |
| invalido-6 | `?assignee=2&status=zzz` | Los dos mensajes y la frase del responsable |
| invalido-7 | `?status=zzz` | El mensaje de estado, con la frase de antes |

### Volver de una tarea

Con `?assignee=me`, `?status=pending` y `?status=pending&assignee=me`:

| Id | Situación | Lo que se vio |
|---|---|---|
| volver-enlace | Abrir (`/tasks/11?…` lleva la query) y «Volver a las tareas» | La misma dirección y los mismos botones marcados, en los tres casos |
| volver-tras-recargar | Abrir, recargar y volver | Lo mismo, en los tres casos |
| borrar | Borrar desde la tarea, con `?assignee=me` y con los dos | Vuelve con los filtros y «Has borrado “…”» |
| no-existe-al-cargar | Borrada por otra vía y recargar; «Volver a la lista» | Conserva los dos filtros |
| no-existe-al-actuar | Borrada por otra vía y «Guardar» responsable; «Volver a la lista» | Conserva los dos filtros |
| no-se-puede-cargar | Petición de la tarea cortada; «Volver a la lista» | Conserva los dos filtros |

### DoD-2

| Id | Situación | Lo que se vio |
|---|---|---|
| dod2a | Desde «Mías», abrir, elegir a Grace en «Responsable», «Guardar» y volver | La tarea ya no está en «Mías» |
| dod2b | Ada con «Mías» a la vista; Grace (otra sesión) se queda dos tareas de Ada | A los 3 s las dos filas siguen. Al cambiar el estado de una, muestra «Grace Hopper» y sigue. Al recargar, las dos desaparecen |

## No comprobado

- El aspecto visual (disposición de los dos grupos de botones, también en pantalla estrecha): las comprobaciones leyeron texto, dirección y `aria-pressed`, no se miraron capturas.
- La sospecha de la revisión adversarial (ver un instante la lista anterior al cambiar de filtro) no se observó al pasar de «Todo el equipo» a «Mías»; una sola muestra en local no la descarta.
