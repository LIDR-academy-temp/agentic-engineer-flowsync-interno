# Proposal

## Why

La lista solo se puede mirar dentro de FlowSync: para llevarla a una reunión hay que copiarla a mano (RF-28). Es la fila `exportar-tareas` de [`docs/backlog.md`](../../../docs/backlog.md). Las decisiones y los criterios de aceptación están cerrados en [`requirement.md`](./requirement.md).

## What Changes

- Ruta nueva `GET /api/v1/tasks/export`: devuelve en CSV la lista que daría `GET /api/v1/tasks` con los mismos filtros, entera y en el mismo orden.
- La lista y la descarga pasan a obtener las tareas de un mismo sitio, en la API, y la pantalla les manda los mismos filtros.
- La lista gana un botón «Descargar CSV», con su «Preparando…» y su aviso de fallo.

Sin migración ni dependencias nuevas. `GET /api/v1/tasks` y lo que ya muestra la lista no cambian.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: requisitos nuevos para descargar la lista. Ningún requisito que ya existe cambia.

## Impact

- **API:** las rutas, el controlador de la lista, un módulo nuevo que escribe el CSV y la documentación OpenAPI.
- **Pantalla:** la página de la lista, un componente nuevo de descarga y `lib/api.ts`.
- **Documentación:** RF-28 del PRD, el README de la capability y `docs/architecture.md`.
- **Otro change abierto:** `270102-buscar-tareas` toca la spec `tasks`, el mismo controlador, la página y `lib/api.ts`. Quien llegue segundo añade su parte al sitio común y vuelve a aprobar (ver «Dependencias» en [`design.md`](./design.md)).

## Fuera del alcance

Lo que lista «Fuera del alcance» de [`requirement.md`](./requirement.md): otros formatos, elegir columnas o separador, descargar una tarea o sus comentarios, importar, envíos y enlaces para compartir, la búsqueda en sí y ordenar la lista (PA-3). La descarga de una lista **buscada** sí es de este change (decisiones 15 y 16), pero no se escribe hasta que la búsqueda esté en el código.
