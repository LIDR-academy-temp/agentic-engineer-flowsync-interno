# Proposal

## Why

Para encontrar una tarea hay que recorrer la lista: los filtros acotan por estado y por responsable, no por lo que dice la tarea (RF-27). Es la fila `buscar-tareas` de [`docs/backlog.md`](../../../docs/backlog.md). Las decisiones, los textos y los criterios de aceptación están cerrados en [`requirement.md`](./requirement.md).

## What Changes

- `GET /api/v1/tasks` admite `q`, opcional: acota la lista a las tareas cuyo título lo contiene, sin distinguir mayúsculas, tildes ni diéresis, y se suma a `status` y `assignee`.
- Una búsqueda de más de 200 caracteres, o que no es un único texto, responde 422 señalando `q`.
- La lista gana un campo de búsqueda con «Buscar» y «Quitar búsqueda». La búsqueda vive en la dirección, como los filtros.
- Mensajes propios cuando la búsqueda no encuentra nada, y aviso al crear una tarea que no coincide.
- Volver de una tarea conserva también la búsqueda.

Sin migración, rutas ni dependencias nuevas. Sin `q`, la API y la lista se comportan como hoy.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: requisitos nuevos para buscar. Cambian «Una sola lista compartida», «Filtrar por estado», «Elegir el filtro por responsable en la lista», «Lista vacía con «Mías»» y «Volver de una tarea conserva los filtros», que hoy dan por hecho que la lista solo se acota con filtros.

## Impact

- **API:** el controlador de la lista, su validador, el modelo de la tarea, la configuración HTTP y la documentación OpenAPI.
- **Pantalla:** la página de la lista, un componente nuevo de búsqueda y `lib/api.ts`.
- **Documentación:** RF-27 y RF-16 del PRD, el README de la capability y `docs/architecture.md`.
- **Otro change abierto:** `270102-exportar-tareas` toca la spec `tasks`, el mismo controlador, validador, página y `lib/api.ts`. Quien llegue segundo refresca su delta.

## Fuera del alcance

Lo que lista «Fuera del alcance» de [`requirement.md`](./requirement.md): entre otras cosas, buscar en comentarios, por responsable o por fecha, por palabras sueltas o con errores, en los tres estados a la vez, mientras se escribe, y resaltar, contar, ordenar o paginar. La descarga de una lista buscada es de `exportar-tareas`, salvo que su descarga exista antes de archivar este change: entonces entra aquí y hay que volver a aprobar (ver «Dependencias» en [`design.md`](./design.md)).
