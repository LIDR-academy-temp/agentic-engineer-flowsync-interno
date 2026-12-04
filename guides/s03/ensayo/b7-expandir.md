# Ensayo · b7-expandir

Modelo: claude-sonnet-5-5 · modo: acceptEdits
Duración: 56 s · turnos: 17

## Prompt

```text
Haz solo las dos primeras fases del expand/contract de la fecha límite.

1. Expandir: una migración de Lucid nueva (node ace make:migration) que añada tasks.due_at, timestamptz y nulable, con su down. Que no espere un bloqueo indefinidamente: fija lock_timeout en la propia migración.
2. Escribir en las dos: el cambio mínimo en backend/app/controllers/task_due_dates_controller.ts para que cada escritura de due_date escriba también due_at, como el instante en que termina ese día en Europe/Madrid; sin fecha, las dos a null. No cambies lo que lee ni lo que devuelve la API.

No apliques la migración, no hagas commits, no escribas el backfill y no toques otras migraciones. Enséñame el SQL con node ace migration:run --dry-run --no-schema-generate.
```

## Herramientas usadas

- `Bash` {"command":"git status && git diff && ls backend/database/migrations backend/app/controllers docs && cat backend/app/controllers/task_due_dates_controller.ts"}
- `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/1786644500000_add_due_date_to_tasks_table.ts database/migrat
- `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/1786644500000_add_due_date_to_tasks_table.ts database/migrat
- `Bash` {"command":"cat app/validators/task.ts app/models/task.ts config/database.ts database/schema_rules.ts package.json ../docs/modelo-de-datos.md"}
- `Grep` {"pattern":"dueDate|due_date|due_at|dueAt","path":"backend","glob":"{app,database,start,tests,commands}/**/*.ts","output_mode":"content"}
- `Bash` {"command":"node ace make:migration tasks --alter && ls database/migrations && git status --short","description":"Scaffold the new alter-tasks migration"}
- `Read` {"file_path":"backend/database/migrations/1796379139893_alter_tasks_table.ts"}
- `Read` {"file_path":"backend/app/controllers/task_due_dates_controller.ts","offset":1}
- `Grep` {"pattern":"dateTimeFormat|toFormat\\(","path":"backend/node_modules/@adonisjs/lucid/build","output_mode":"content","head_limit":30}
- `Write` {"file_path":"backend/database/migrations/1796379139893_alter_tasks_table.ts","content":"import { BaseSchema } from '@adonisjs/lucid/schema'\n\nexport default class e
- `Edit` {"replace_all":false,"file_path":"backend/app/controllers/task_due_dates_controller.ts","old_string":"    // El `DateTime` del validador se queda aquí: hacia dentro, 
- `Edit` {"replace_all":false,"file_path":"backend/app/controllers/task_due_dates_controller.ts","old_string":"import type { HttpContext } from '@adonisjs/core/http'\n","new_s
- `Bash` {"command":"node ace migration:run --dry-run --no-schema-generate","description":"Show pending migration SQL without applying it"}
- `Bash` {"command":"npm run typecheck 2>&1 | tail -20; npx eslint app/controllers/task_due_dates_controller.ts database/migrations/1796379139893_alter_tasks_table.ts; echo \"eslint exit $?\"; node --input-type=module -e \"import
- `Bash` {"command":"npm run typecheck","description":"Typecheck the backend"}
- `Bash` {"command":"git status --short","description":"Show working tree status"}
- DENEGADO: `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/
- DENEGADO: `Bash` {"command":"npm run typecheck 2>&1 | tail -20; npx eslint app/controllers/task_due_dates_controller.ts database/migrations/1796379139893_alter_tasks_table.ts; e
- DENEGADO: `Bash` {"command":"npm run typecheck","description":"Typecheck the backend"}

## Respuesta

He hecho las dos fases, sin aplicar la migración, sin commits y sin backfill. **El typecheck y los tests no se han ejecutado**: `npm run typecheck` pedía una aprobación que no tenía.

## 1. Expandir

La migración nueva es `backend/database/migrations/1796379139893_alter_tasks_table.ts`, creada con `node ace make:migration tasks --alter`. Añade `due_at` como `timestamptz` nulable, y tanto `up` como `down` empiezan con `SET LOCAL lock_timeout = '2s'`. Los 2 segundos los elegí yo; cámbialos si quieres otro margen.

Salida de `node ace migration:run --dry-run --no-schema-generate`, sin los códigos de color ni los avisos de Node:

```sql
------------- database/migrations/1796379139893_alter_tasks_table -------------

SET LOCAL lock_timeout = '2s'

ALTER TABLE "tasks" ADD COLUMN "due_at" timestamptz NULL

------------- END -------------
```

El dry-run solo muestra `up`, así que el SQL de `down` no lo has visto ejecutado ni simulado. Solo aparece esta migración como pendiente, de lo que deduzco que las otras dos sin commitear ya están aplicadas en desarrollo. Si es así, la nota «PENDIENTE DE MIGRACION» de `deleted_at` en `docs/modelo-de-datos.md` está desfasada.

## 2. Escribir en las dos

En `task_due_dates_controller.ts`, cada escritura asigna ahora `dueDate` y `dueAt` en el mismo `save()`:

- **Con fecha:** `due_at` es las 00:00 del día siguiente en Europe/Madrid. Por ejemplo, `2026-12-04` da `2026-12-04T23:00Z`; en horario de verano serían las 22:00Z.
- **Sin fecha:** las dos quedan a `null`.

No he cambiado lo que la API lee ni lo que devuelve. También retoqué el comentario que decía que una fecha de vencimiento «nunca» es un instante, porque ya no era cierto.

## Antes de aplicar o desplegar

- **El código depende de la migración.** `dueAt` todavía no existe en `database/schema.ts`, que es autogenerado y no he editado. Hasta regenerarlo, espero que el typecheck falle en `task.dueAt`, y el endpoint respondería sin guardar `due_at`.
- **Orden:** ejecuta `node ace migration:run` sin `--no-schema-generate` para que `schema.ts` incluya `dueAt`. Después pasa `npm run typecheck`, migra la base de pruebas y lanza los tests (`make migrate`, `npm test`).
- **Tests:** no he añadido ninguno que compruebe `due_at`.
- **Backfill (cuando toque):** debe usar el mismo criterio, `(due_date + 1)::timestamp AT TIME ZONE 'Europe/Madrid'`. Las tareas que ya tenían fecha siguen con `due_at` a `null` hasta entonces.
