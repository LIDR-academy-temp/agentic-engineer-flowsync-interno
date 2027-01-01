# Filtrar la lista por responsable

Fila `filtrar-por-responsable` de [`docs/backlog.md`](../../../../docs/backlog.md). La fuente es [`requirement.md`](./requirement.md): aquí no se repiten sus decisiones ni sus criterios.

## Why

La lista solo se acota por estado: con la lista crecida, cada persona tiene que buscar a ojo las tareas que lleva.

## What Changes

- La lista ofrece «Todo el equipo» y «Mías», combinado con el filtro por estado.
- `GET /api/v1/tasks` admite un parámetro opcional `assignee=me`; cualquier otro valor es un 422.
- El filtro vive en la dirección y se conserva al volver de una tarea, también tras borrarla.
- Con «Mías» sin resultados, el mensaje habla de quien mira y no del equipo.
- El estado deja de ser la única dimensión de filtrado, y dos cuentas con «Mías» ya no reciben las mismas tareas. No rompe a quien hoy llama a la API sin el parámetro.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: requisitos nuevos para filtrar por responsable, combinarlo, rechazarlo, la pantalla, la lista vacía y la vuelta a la lista; cambian «Una sola lista compartida» y «Filtrar por estado».

## Impact

- **API:** un parámetro en una ruta que ya existe; `docs/api/openapi.json` y `.adonisjs/` regenerados.
- **Pantalla:** la lista, sus filas y los enlaces de vuelta de la tarea abierta.
- **Datos:** sin migración. **Dependencias:** ninguna nueva.
- **Documentación:** PRD, alcance, historias de filtrado y lista compartida, README de la capability y arquitectura.
- **Otros changes:** `270101-reasignar-responsable` y `270102-en-curso-primero` se archivaron con este abierto. El delta parte de la spec que dejaron: «Una sola lista compartida» conserva el orden con las tareas en curso primero, y «Mías» lo hereda.

## Fuera del alcance

Lo que lista [`requirement.md`](./requirement.md) en «Fuera del alcance»: filtrar por otra persona o varias, una vista «lo mío» aparte o de entrada, agrupar u ordenar (PA-3), la búsqueda, recordar el filtro entre visitas y la lista viva.
