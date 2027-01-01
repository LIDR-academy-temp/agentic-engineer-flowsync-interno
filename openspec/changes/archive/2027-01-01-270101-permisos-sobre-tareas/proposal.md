# Proposal

## Why

Alguien borró la tarea de otra persona y el borrado no se puede deshacer. Hoy cualquier cuenta borra o cambia cualquier tarea; se busca que nadie estropee por error el trabajo de otra persona.

Fila `permisos-sobre-tareas` (E2-12) de [`docs/backlog.md`](../../../../docs/backlog.md). Las decisiones están en [`requirement.md`](./requirement.md).

## What Changes

- **BREAKING** Borrar una tarea, cambiar su título y poner, cambiar o quitar su fecha de vencimiento pasan a ser cosa solo de su responsable. A cualquier otra cuenta la API le responde 403 y no cambia nada.
- En la tarea abierta ajena desaparecen los controles de esas tres acciones y se explica por qué.
- Cambiar el estado, ver, comentar y crear siguen como hoy. La lista no cambia.
- La documentación deja de decir que cualquiera puede hacer esas tres cosas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: «Editar el título», «Fecha de vencimiento opcional» y «Borrar una tarea» pasan a exigir ser el responsable. Se añaden el rechazo a quien no lo es y la vista de una tarea ajena.

## Impact

- **API:** `DELETE /api/v1/tasks/{id}`, `PATCH /api/v1/tasks/{id}/title` y `PUT /api/v1/tasks/{id}/due-date` ganan la respuesta 403. El único cliente es el frontend de este repositorio.
- **Pantalla:** la tarea abierta y la traducción de errores.
- **Datos:** sin migraciones ni cambios en las tareas existentes.
- **Dependencias:** ninguna nueva.
- **Tests:** dos casos actuales afirman lo contrario de la regla nueva y se sustituyen.
- **Documentación:** contexto, PRD, README de la capability, arquitectura, OpenAPI, historias de E2 y una nota en el requisito de E2-10.

## Fuera del alcance

- Reasignar el responsable. Su regla se decide en `reasignar-responsable`; ojo con el aviso de [`requirement.md`](./requirement.md), porque E2-7 permitiría saltarse esta.
- Roles, administrador, equipos, invitaciones y proyectos.
- Restringir el cambio de estado.
- Papelera o deshacer (PA-2).
