# Reasignar el responsable de una tarea

- **Change:** 2027-01-02-270101-reasignar-responsable
- **Quién:** Antonio Pérez
- **Integrado:** pendiente

## Qué se hizo

- `PATCH /api/v1/tasks/:id/assignee`, que cambia solo el responsable.
- `GET /api/v1/users`, con las personas a las que se puede asignar: nombre e iniciales, sin email.
- En la tarea abierta, un selector «Responsable» con su botón «Guardar».
- Si al cambiar el título o la fecha, o al borrar, la API responde 403 porque otra sesión la ha reasignado, la pantalla recarga la tarea.
- Sin migración: el responsable ya se guardaba.

## Qué cambia para quien usa FlowSync

- Cualquier cuenta puede cambiar quién lleva cualquier tarea, propia o ajena y en cualquier estado, sin confirmación.
- Quien se asigna una tarea pasa a poder cambiar su título y su fecha, y borrarla. Quien la deja, ya no.
- La lista muestra al nuevo responsable, pero no permite reasignar.

## Decisiones que conviene recordar

- El permiso de «solo su responsable» pasa a ser un freno y no un cierre: cualquiera puede asignarse una tarea y después borrarla, sin aviso ni rastro. Con el registro abierto, también un desconocido.
- Toda tarea tiene siempre un responsable.
- No hay notificaciones ni histórico. Entre dos reasignaciones gana la última.
- Dos cuentas con el mismo nombre e iniciales, o sin nombre, se pueden confundir.

## Cómo se verificó

- Tests de API con varias cuentas: 86 de 86 en `npm test`. `lint`, `typecheck`, `openapi:check` y el `build` del frontend terminan bien.
- Los 16 escenarios de pantalla, en un navegador contra la base de test. La otra sesión se simuló con llamadas a la API.
- La revisión adversarial no dejó hallazgos abiertos.

## Lo que queda abierto

- Con un cuerpo JSON roto o de más de 1 MB, la API responde 400 o 413 antes de comprobar la sesión. No cambia datos. Aceptado por Antonio Pérez; va por carril corto.
- Tres diferencias menores de la pantalla respecto a `design.md`, descritas en `verification.md`.
- La lista y la tarea abierta no se actualizan solas (`lista-viva`).
