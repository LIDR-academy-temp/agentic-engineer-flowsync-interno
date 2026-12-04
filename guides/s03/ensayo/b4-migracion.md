# Ensayo · b4-migracion

Modelo: claude-sonnet-5-5 · modo: acceptEdits
Duración: 52 s · turnos: 17

## Prompt

```text
Escribe la migración de Lucid que añade deleted_at a tasks según docs/modelo-de-datos.md y el ADR 0003. Con up y down, y down tiene que deshacer exactamente up.

Créala con node ace make:migration. No la apliques, no hagas commits y no toques ninguna migración existente. Antes de terminar enséñame el SQL con node ace migration:run --dry-run y dime qué valor reciben las filas que ya existen.
```

## Herramientas usadas

- `Bash` {"command":"git branch --show-current && git status --short && cat docs/modelo-de-datos.md && ls docs/adr backend/database/migrations && cat docs/adr/0003*","description":"Show branch, data model doc, ADR 0003 and migrat
- `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/1786644500000_add_due_date_to_tasks_table.ts; cat config/dat
- `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/1786644500000_add_due_date_to_tasks_table.ts config/database
- `Read` {"file_path":"backend/database/migrations/1786644500000_add_due_date_to_tasks_table.ts"}
- `Read` {"file_path":"backend/database/migrations/1786642030284_create_tasks_table.ts"}
- `Read` {"file_path":"backend/config/database.ts"}
- `Bash` {"command":"node backend/ace.js make:migration --help","description":"Show make:migration help"}
- `Bash` {"command":"cd backend && node ace make:migration add_deleted_at_to_tasks_table --alter","description":"Scaffold the new migration with ace"}
- `Read` {"file_path":"backend/database/migrations/1796375410634_alter_tasks_table.ts"}
- `Write` {"file_path":"backend/database/migrations/1796375410634_alter_tasks_table.ts","content":"import { BaseSchema } from '@adonisjs/lucid/schema'\n\nexport default class e
- `Bash` {"command":"node ace migration:run --dry-run; echo \"exit $?\"; node ace migration:status","description":"Preview migration SQL without applying, then show status"}
- `Bash` {"command":"node ace migration:run --dry-run","description":"Preview migration SQL without applying it"}
- `Bash` {"command":"git status --short","description":"Check which files changed after the dry run"}
- `Bash` {"command":"node ace migration:status","description":"Show applied and pending migrations"}
- `ToolSearch` {"query":"select:mcp__postgres-lectura__execute_sql"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT current_database() AS db, (SELECT count(*) FROM tasks) AS filas, (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'tasks' AND column_name = 'deleted_at') AS c
- DENEGADO: `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/
- DENEGADO: `Bash` {"command":"cd backend && cat database/migrations/1786642030284_create_tasks_table.ts database/migrations/
- DENEGADO: `Bash` {"command":"node backend/ace.js make:migration --help","description":"Show make:migration help"}
- DENEGADO: `Bash` {"command":"node ace migration:run --dry-run; echo \"exit $?\"; node ace migration:status","description":"Preview migration SQL without applying, then show stat
- DENEGADO: `mcp__postgres-lectura__execute_sql` {"sql":"SELECT current_database() AS db, (SELECT count(*) FROM tasks) AS filas, (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public' A

## Respuesta

He escrito la migración y revisado su SQL en seco; sigue **pendiente**, sin aplicar. Intenté contar las filas de `tasks` con una consulta de solo lectura, pero no se concedió el permiso, así que no la he repetido.

## Migración

`backend/database/migrations/1796375410634_alter_tasks_table.ts`, creada con `node ace make:migration add_deleted_at_to_tasks_table --alter`:

```ts
async up() {
  this.schema.alterTable(this.tableName, (table) => {
    // Borrado lógico (ADR 0003): `NULL` es tarea activa; con valor, está en la
    // papelera. Sin valor por defecto, para que las filas existentes sigan activas.
    table.timestamp('deleted_at', { useTz: true }).nullable()
  })
}

async down() {
  this.schema.alterTable(this.tableName, (table) => {
    table.dropColumn('deleted_at')
  })
}
```

Ace la nombró `alter_tasks_table`, no con el nombre que le pasé. La he dejado así; si prefieres `..._add_deleted_at_to_tasks_table.ts`, se puede renombrar sin problema mientras no se haya aplicado.

## SQL de `node ace migration:run --dry-run`

```sql
ALTER TABLE "tasks" ADD COLUMN "deleted_at" timestamptz NULL
```

## Qué valor reciben las filas existentes

**`NULL`**, es decir, siguen siendo tareas activas. La columna es nulable y no tiene `DEFAULT`, y la migración no hace ningún `UPDATE`. Coincide con el ADR 0003. En PostgreSQL, añadir una columna así no reescribe la tabla, aunque el `ALTER TABLE` toma un bloqueo exclusivo breve. No sé cuántas filas son.

## `down`

Elimina solo `deleted_at`, que es lo único que añade `up`. El SQL de arriba es solo el de `up`; el de `down` no lo he ejecutado ni previsualizado, porque la migración no está aplicada.

Deshace el esquema, pero no conserva datos: como advierte el ADR, si ya hay tareas en la papelera, al quitar la columna se pierde la marca y **reaparecen como activas**.

## Comprobaciones

- `node ace migration:status` muestra la nueva como `pending` y las cuatro anteriores como `completed`.
- El dry-run también ejecutó la generación de clases de esquema, pero `git status` no muestra cambios en `database/schema.ts`.
- No he hecho commits ni tocado migraciones existentes. El único archivo que he creado es la migración; los cambios en `.claude/settings.json`, `.mcp.json` y `docs/modelo-de-datos.md` ya estaban.
- No he pasado tests, lint ni typecheck.

Cuando la apliques, habrá que commitear el `database/schema.ts` regenerado y quitar el «pendiente de migración» de `docs/modelo-de-datos.md`. Excluir las tareas borradas en las consultas (CA-8c) queda fuera de esta migración.
