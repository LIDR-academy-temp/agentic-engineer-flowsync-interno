# Backend

AdonisJS 7, Lucid 22 y VineJS 4. Son versiones muy recientes: ante una duda de API, mira los `.d.ts` de `node_modules/` antes de escribir de memoria.

## Convenciones

- Cada cambio sobre una tarea tiene su endpoint y su controlador (estado, fecha, título). No hay un `update` genérico.
- Las reglas de un campo se escriben una vez en `app/validators/` y se comparten.
- Las respuestas salen por un transformer y `serialize()`, nunca el modelo tal cual.
- `database/schema.ts` se genera con las migraciones: no lo edites.

## Si cambias rutas, controladores, validadores o transformers

1. Actualiza los decoradores del controlador y `app/openapi/schemas.ts`.
2. `npm run openapi:generate` reescribe `docs/api/openapi.json`.
3. `.adonisjs/client/` **solo se regenera al arrancar el servidor**: `npm run dev`, espera a que esté listo y páralo. Ni los tests ni `node ace build` lo actualizan.
4. Actualiza `docs/capabilities/<capability>/README.md`.
5. Si añades o quitas una ruta, actualiza la tabla de `docs/architecture.md`.

## Tests

- Japa, en `tests/functional/`. Aísla con `testUtils.db().withGlobalTransaction()`; nunca con `truncate`.
- Usan la misma base que el servidor de desarrollo. Si tiene datos, fallan con `UNIQUE constraint failed`: no es tu código. Pide permiso antes de vaciarla.
