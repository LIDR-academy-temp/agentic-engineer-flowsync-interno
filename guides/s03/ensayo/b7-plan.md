# Ensayo · b7-plan

Modelo: claude-sonnet-5-5 · modo: plan
Duración: 163 s · turnos: 34

## Prompt

```text
Producto pide que la fecha límite deje de ser un día (tasks.due_date, date) y pase a ser un instante (due_at, timestamptz), sin parar la aplicación. Decisión provisional sobre las fechas antiguas: vencen al terminar el día en Europe/Madrid.

Escribe el plan de expand/contract para este repo. No modifiques nada.

Para cada fase (expandir, escribir en las dos, backfill por lotes, validar, leer de la nueva, contraer): qué cambia (migración, SQL o archivo del repo con su ruta), qué bloqueo toma, cómo se comprueba, cómo se deshace y qué condición permite pasar a la siguiente. Señala qué contradice la spec o el código actual. El backfill tiene que poder interrumpirse y reanudarse. La tabla tiene unas 500 000 filas: compruébalo con el servidor MCP.
```

## Herramientas usadas

- `Bash` {"command":"git status --short && git log --oneline | head -5 && git diff && ls backend backend/database backend/database/migrations backend/app/* docs docs/* openspec openspec/* Makefile compose.yaml","description":"Ins
- `Grep` {"pattern":"due_date|dueDate|due_at|dueAt|fecha l[ií]mite|vencid|overdue","glob":"!**/node_modules/**"}
- `ToolSearch` {"query":"select:mcp__postgres-lectura__execute_sql,mcp__postgres-lectura__get_object_details,mcp__postgres-lectura__list_objects,mcp__postgres-lectura__explain_query,mcp__postgres-lectura__list_schemas,mcp__postgres-lec
- `mcp__postgres-lectura__execute_sql` {"sql":"select current_database(), current_user, version(), current_setting('server_version_num') v, current_setting('TimeZone') tz, current_setting('lock_timeout') lt, current_setting('statement_timeout') st, current_se
- `mcp__postgres-lectura__execute_sql` {"sql":"select count(*) total, count(due_date) con_fecha, count(*) filter (where due_date is null) sin_fecha, min(due_date) minimo, max(due_date) maximo, count(*) filter (where deleted_at is not null) borradas, count(*) 
- `mcp__postgres-lectura__get_object_details` {"schema_name":"public","object_name":"tasks"}
- `mcp__postgres-lectura__execute_sql` {"sql":"select c.relname, c.reltuples::bigint, pg_size_pretty(pg_relation_size(c.oid)) heap, pg_size_pretty(pg_total_relation_size(c.oid)) total, s.n_live_tup, s.n_dead_tup, s.last_analyze, s.last_autoanalyze, s.n_tup_up
- `mcp__postgres-lectura__execute_sql` {"sql":"select * from adonis_schema order by id"}
- `Bash` {"command":"cd backend && for f in database/migrations/*.ts database/schema_rules.ts config/database.ts app/models/task.ts app/controllers/task*.ts app/validators/tas
- `Bash` {"command":"cat docs/modelo-de-datos.md docs/adr/0003* openspec/specs/tasks/spec.md","description":"Read data model doc, ADR 0003, tasks spec"}
- `Bash` {"command":"cd <repo> && cat docs/modelo-de-datos.md docs/adr/0003* openspec/specs/tasks/spec.md","description":"Read data model doc, ADR 0003, tasks spec"}
- `Read` {"file_path":"~/.claude/projects/-Users-antonioperez-projects-lidr-flowsync-s03-ensayo/0692e69a-1861-4393-ae55-a5ecbf9bc8c2/tool-results/b1nkxlmf8.txt"}
- `Read` {"file_path":"openspec/specs/tasks/spec.md"}
- `Read` {"file_path":"docs/adr/0003-borrado-logico-de-tareas.md"}
- `Grep` {"pattern":"due_date|dueDate|fecha l[ií]mite|vencid|overdue|Europe/Madrid|zona horaria|medianoche","output_mode":"content","glob":"!{**/node_modules/**,openspec/**,**/.adonisjs/**,docs/api/openapi.json}"}
- `Bash` {"command":"cat Makefile compose.yaml backend/package.json openspec/config.yaml .claude/settings.json; ls backend/commands backend/database/init backend/bin openspec/changes/archive .github/workflows scripts 2>&1","descr
- `Bash` {"command":"cat compose.yaml .github/workflows/openapi.yml backend/tests/functional/tasks/due_date.spec.ts backend/tests/bootstrap.ts backend/database/init/*.sql openspec/changes/archive/2026-08-13-add-task-due-date/desi
- `Read` {"file_path":"backend/app/openapi/schemas.ts"}
- `Bash` {"command":"cat frontend/src/pages/task-page.tsx; cat frontend/src/lib/api.ts frontend/src/lib/types.ts; cat backend/start/validator.ts; cat backend/node_modules/@adonisjs/lucid/package.json | grep '\"version\"'; ls back
- `mcp__postgres-lectura__execute_sql` {"sql":"select to_char(due_date,'YYYY-MM') mes, count(*) from tasks where due_date between '2026-03-01' and '2026-11-30' and to_char(due_date,'MM') in ('03','10') group by 1 order by 1"}
- `mcp__postgres-lectura__execute_sql` {"sql":"select (due_date + 1)::timestamp at time zone 'Europe/Madrid' as fin_exclusivo, due_date from (values (date '2026-03-28'),(date '2026-03-29'),(date '2026-10-24'),(date '2026-10-25')) v(due_date)"}
- `mcp__postgres-lectura__execute_sql` {"sql":"select r.rolname, r.rolconfig from pg_roles r where rolname in ('agente_lectura','flowsync','postgres')"}
- `mcp__postgres-lectura__execute_sql` {"sql":"select tgname, pg_get_triggerdef(oid) from pg_trigger where tgrelid='public.tasks'::regclass and not tgisinternal"}
- `mcp__postgres-lectura__execute_sql` {"sql":"select conname, contype, pg_get_constraintdef(oid), convalidated from pg_constraint where conrelid='public.tasks'::regclass"}
- `Bash` {"command":"cat backend/node_modules/@adonisjs/lucid/build/src/migration/runner.d.ts; grep -n -i -E \"lock|transaction|generateSchema|schema:generate|disableLocks|dry\" backend/node_modules/@adonisjs/lucid/build/src/migr
- `mcp__postgres-lectura__execute_sql` {"sql":"select count(*) filter (where due_date is not null and updated_at is null) sin_updated, count(*) filter (where due_date is not null and status='done') hechas_con_fecha, pg_relation_size('tasks')/8192 paginas, (se
- `mcp__postgres-lectura__explain_query` {"sql":"select id from tasks where id > 250000 and id <= 255000 and due_date is not null"}
- `Read` {"file_path":"docs/capabilities/tasks/README.md","limit":130}
- `Grep` {"pattern":"fecha|venc|instante|hora|huso","path":"docs/prd/flowsync-mvp.md","output_mode":"content"}
- `mcp__postgres-lectura__execute_sql` {"sql":"select oid::regprocedure::text f, provolatile from pg_proc where oid in ('pg_catalog.timezone(text,timestamp without time zone)'::regprocedure,'pg_catalog.timezone(text,timestamp with time zone)'::regprocedure,'p
- `mcp__postgres-lectura__execute_sql` {"sql":"select count(*) n, count(*) filter (where ((((due_date+1)::timestamp at time zone 'Europe/Madrid') at time zone 'Europe/Madrid') - interval '1 microsecond')::date <> due_date) ida_y_vuelta_mal, count(*) filter (w
- `mcp__postgres-lectura__execute_sql` {"sql":"select pid, usename, state, now()-xact_start as xact_age from pg_stat_activity where datname=current_database() and xact_start is not null"}
- `Write` {"file_path":"~/.claude/plans/producto-pide-que-la-proud-pebble-of-0692e69a-1861-4393-ae55-a5ecbf9bc8c2.md","content":"# Plan expand/contract: `tasks.due_date` (date) → `tasks.due_at` (timestamptz)\n\n#
- DENEGADO: `Bash` {"command":"cd <repo> && cat docs/modelo-de-datos.md docs/adr/0003* openspec/specs/tasks/spec.md","description":"

## Respuesta

He escrito el plan de expand/contract. No he tocado el repo ni la base; solo he creado el fichero del plan:
`~/.claude/plans/producto-pide-que-la-proud-pebble-of-0692e69a-1861-4393-ae55-a5ecbf9bc8c2.md`

## Comprobación con el MCP
`tasks` tiene **500 013 filas**: 350 564 con fecha y 149 449 sin ella. Ocupa 43 MB de datos y 56 MB en total. Es la base a la que apunta el MCP, no una medida de producción. De las filas con fecha, 17 374 están en la papelera y también entran en el backfill.

## Las fases

| Fase | Qué hace | Bloqueo principal | Para pasar a la siguiente |
|---|---|---|---|
| 0. Previos | Commitear lo pendiente, corregir el bug de vencidas, abrir el change de OpenSpec | Ninguno | Árbol limpio y tests en verde |
| 1. Expandir | Añadir `due_at` nulable | `ACCESS EXCLUSIVE`, breve | La app funciona igual |
| 2. Escribir en las dos | Trigger que sincroniza ambas columnas | `SHARE ROW EXCLUSIVE`, breve | Cero discrepancias en lo escrito desde entonces |
| 3. Backfill | Comando por lotes, unos 101, reanudable | `ROW EXCLUSIVE` y filas del lote | Cero filas pendientes |
| 4. Validar | `CHECK` con `NOT VALID`, luego `VALIDATE`, e índice concurrente | El `VALIDATE` y el índice no paran lecturas ni escrituras | Restricción e índice válidos, spec aprobada |
| 5. Leer de la nueva | API compatible con clientes viejos y nuevos | Ninguno | Ningún cliente usa ya `dueDate` ni `today` |
| 6. Contraer | Primero la app, después `DROP` del trigger, índice y columna | `ACCESS EXCLUSIVE`, breve | Una release estable |

El plan detalla para cada fase los archivos o el SQL, la comprobación y cómo deshacerla.

**Cuidado al deshacer el backfill:** con el trigger activo, `UPDATE tasks SET due_at = NULL` borra también `due_date`. Hay que quitar antes el trigger.

## Lo que contradice la spec y el código
- **La spec:** dice que la fecha es «un día, no un instante», que vencer hoy no es estar vencida y que el día de referencia lo pone quien mira. Hay que cambiarla antes de la fase 5.
- **La decisión provisional:** una tarea del 10 de diciembre vencería en Ciudad de México ese mismo día a las 17:00, y en Tokio el 11 a las 08:00.
- **Bug actual:** `isOverdueOn()` (`backend/app/models/task.ts:52`) no excluye las tareas hechas. Hay 282 441 hechas, no borradas y con fecha pasada que saldrían como vencidas al abrirlas.
- **Borrado lógico:** el ADR 0003 exige ocultar las tareas borradas, pero ningún controlador filtra `deleted_at`.
- **Trabajo sin commitear:** las migraciones de `deleted_at` y del índice ya están aplicadas en la base, pero no están en git.
- **OpenAPI:** `CLAUDE.md` dice que no hay fichero que generar, pero CI compara `docs/api/openapi.json`.

## Preguntas para producto
1. ¿Se confirma «fin del día en Europe/Madrid», con su efecto en otros husos?
2. ¿El usuario podrá elegir la hora, o solo cambia cómo se guarda?
3. ¿El momento de referencia lo envía el cliente (lo que propongo) o lo pone el reloj del servidor?
4. ¿Qué significa «vencer hoy» cuando la fecha límite tiene hora?
