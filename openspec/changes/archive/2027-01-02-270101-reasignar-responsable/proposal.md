# Reasignar el responsable de una tarea

Fila `reasignar-responsable` de [`docs/backlog.md`](../../../../docs/backlog.md). La fuente es [`requirement.md`](./requirement.md): aquí no se repiten sus decisiones ni sus criterios.

## Why

Título, fecha y borrado son solo del responsable, y el responsable no se puede cambiar: si esa persona se ausenta, sus tareas quedan bloqueadas.

## What Changes

- Cualquier cuenta con sesión cambia el responsable de cualquier tarea desde la tarea abierta, con un selector y «Guardar».
- La API gana un cambio de responsable y una lista de las cuentas registradas (nombre e iniciales, sin email).
- Tras un 403 por haber dejado de ser el responsable, la tarea abierta se recarga y retira los controles.
- El permiso de RF-25 pasa a ser un freno y no un cierre: cualquiera puede asignarse una tarea y después cambiarla o borrarla (decisión 2, aceptada). No rompe ningún contrato de la API.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: requisitos nuevos para reasignar, sus errores, la lista de personas y la pantalla; cambia «Una tarea ajena abierta no ofrece lo que no se puede hacer».

## Impact

- **API:** dos rutas nuevas con sesión; `docs/api/openapi.json` y `.adonisjs/` regenerados.
- **Pantalla:** la tarea abierta. La lista no cambia.
- **Datos:** sin migración. **Dependencias:** ninguna nueva.
- **Documentación:** contexto, PRD, README de la capability, arquitectura e historias.
- **Otros changes:** `filtrar-por-responsable` (Marta Ruiz) toca la misma spec y avanza a la vez: quien se archive segundo refresca su delta y vuelve a aprobar.

## Fuera del alcance

Lo que lista [`requirement.md`](./requirement.md) en «Fuera del alcance»: restringir quién reasigna, reasignar en bloque o desde la lista, ausencias, notificaciones, histórico, deshacer, lista viva, PA-4 y filtrar por responsable (RF-26).
