# Hechos del repo · Sesión 03

Cada dato que usa el guion, con ruta, línea y rama. Rama de referencia: **`s3/start`** (`43350bd`), salvo que se indique otra. Comprobado el 04-12-2026.

`s3/end` **no existe**. `s4/start` (`beb7eb6`) se consultó solo como referencia.

Abreviaturas de la columna «Rama»: **clase** = no está en `s3/start`; se crea en la preparación o en directo sobre `clase/s03`. Las rutas `preparacion/…` son del material (rama `clase/s03-ensayo`, `guides/s03/`).

## 1. Base de datos y stack

| Dato | Ruta y línea | Rama | Valor comprobado |
|---|---|---|---|
| Imagen de PostgreSQL | `compose.yaml:25,44` | s3/start | `pgvector/pgvector:pg18`; `SELECT version()` da 18.7 |
| Servicios y puertos | `compose.yaml:32,50` | s3/start | `db` en 54410, `db-test` en 54411, solo en la máquina local |
| `pg_stat_statements` precargada | `compose.yaml:26` | s3/start | `shared_preload_libraries=pg_stat_statements` |
| Extensión creada | `backend/database/init/01-pg-stat-statements.sql:3` | s3/start | `CREATE EXTENSION IF NOT EXISTS pg_stat_statements` |
| Conexión `pg` | `backend/config/database.ts:19,28` | s3/start | `connection: 'pg'` |
| Lectura de `date` como texto | `backend/config/database.ts:13` | s3/start | `pg.types.setTypeParser(...DATE...)` |
| Variables de conexión | `backend/start/env.ts:29-33`, `backend/.env.example:24-28`, `backend/.env.test:4-8` | s3/start | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE`. La aplicación conecta como `flowsync`, que es superusuario en este contenedor (consulta del ensayo) |
| Atajos | `Makefile:32,70,75,81,87,116,137` | s3/start | `setup`, `db-up`, `db-down`, `migrate`, `test`, `start`, `clean` |
| Versiones | `backend/package.json:64,66` y lock | s3/start | `@adonisjs/core` 7.3.5, `@adonisjs/lucid` 22.4.2 |
| Comandos de Lucid | paquete instalado 22.4.2 | s3/start | `make:migration` (`--alter`, `--create`), `migration:run`, `migration:rollback`, `migration:status`; `--dry-run`, `--no-schema-generate` |
| Opciones de migración | paquete instalado 22.4.2 | s3/start | `static disableTransactions`, `disableRollbacksInProduction`, tabla `adonis_schema` (`name`, `batch`, `migration_time`) |
| Estado de las pruebas | `backend/package.json:15` | s3/start | `npm test`: 24 de 24; typecheck y lint en verde |
| API | `backend/start/routes.ts:34,53-57,61` | s3/start | `/api/v1/auth/signup`, `/api/v1/tasks`, `/api/v1/tasks/:id/due-date` |

## 2. Esquema

| Dato | Ruta y línea | Rama | Valor comprobado |
|---|---|---|---|
| `users` | `backend/database/migrations/1761885935168_create_users_table.ts:8-14` | s3/start | `id`, `full_name` nulable, `email` único (`users_email_unique`), `password`, `created_at`, `updated_at` nulable |
| `auth_access_tokens` | `…/1768620764696_create_access_tokens_table.ts:10-24` | s3/start | FK `tokenable_id`; `hash`; sin índice en la FK |
| `tasks` | `…/1786642030284_create_tasks_table.ts:9-20` | s3/start | `title` (200), `status` sin `CHECK`, `assignee_id` `NOT NULL` con `CASCADE`, `created_at`, `updated_at` |
| `tasks.due_date` | `…/1786644500000_add_due_date_to_tasks_table.ts:11` | s3/start | `date` nulable |
| Tipos de las fechas | catálogo (ensayo) | s3/start | `created_at` y `updated_at` son `timestamptz` |
| `deleted_at`, `due_at` | — | s3/start | No existen |
| Tabla de proyectos | — | s3/start | No existe |
| Esquema generado | `backend/database/schema.ts:35-43` | s3/start | `TaskSchema`; `CLAUDE.md:75-82` prohíbe editarlo |
| Reglas de tipos | `backend/database/schema_rules.ts:16-30` | s3/start | `status` y `due_date` como texto |
| Estados | `backend/app/models/task.ts:10`, `backend/app/validators/task.ts:39` | s3/start | `pending`, `in_progress`, `done` |
| «Vencida» | `backend/app/models/task.ts:35-36,52-55` | s3/start | El comentario excluye las hechas; el código no |
| Filtro de la lista | `backend/app/validators/task.ts:29-30` | s3/start | `status` admite cualquier texto |
| Lecturas de tareas | `tasks_controller.ts:70,128`, `task_statuses_controller.ts:54`, `task_due_dates_controller.ts:57` | s3/start | Las cuatro que tendrán que excluir la papelera |
| Escritura de la fecha | `backend/app/controllers/task_due_dates_controller.ts:62,70` | s3/start | Asigna `dueDate` y hace `save()` |

## 3. Producto y decisiones

| Dato | Ruta y línea | Rama | Valor comprobado |
|---|---|---|---|
| E2-10 | `docs/backlog/E2-gestion-tareas/us-borrar-tarea.md:3,62-73,111` | s3/start | CA-8, CA-8b, CA-8c; sin tickets en el backlog |
| «T1 · Borrar tarea (E2-10)» | `guides/s02/guion.md:1,5` | local, sin versionar | La tarea de la sesión 02 |
| Borrado físico en la sesión 02 | `guides/s02/guion.md:55,58,254-260` | local, sin versionar | ADR `0003-borrado-fisico-de-tareas.md`, creado en clase; no está en `s3/start` |
| RF-12 y PA-2 | `docs/prd/flowsync-mvp.md:185,319-320` | s3/start | Borrar manda a la papelera |
| PA-8, PA-10 | `docs/prd/flowsync-mvp.md:337,343` | s3/start | Abiertas |
| ADR 0003 | `docs/adr/0003-borrado-logico-de-tareas.md:1-45` | s3/start | Borrado lógico con `deleted_at` |
| «Fechas con hora» fuera de alcance | `openspec/changes/archive/2026-08-13-add-task-due-date/design.md:24,29,53` | s3/start | La fecha es un día; el día de referencia lo envía el cliente |
| Copia de producción | `docs/incidencias/INC-0412-tareas-que-no-salen.md:18-20`, `backups/produccion-2026-10-02.dump` | s3/start | Descrita con datos personales reales. No abierta |
| Diagrama existente | `docs/architecture.md:14-15` | s3/start | `C4Container`. No hay ER |

## 4. Harness

| Pieza | Ruta y línea | Rama | Valor comprobado |
|---|---|---|---|
| `.mcp.json` | `.mcp.json:3-6` | s3/start | Solo `atlassian` |
| Hooks | `.claude/settings.json` (`PreToolUse`, `PostToolUse`) | s3/start | `datos-que-no-salen.sh` y Prettier. **Sin bloque `permissions`** |
| `revisor.yml` | `.github/workflows/revisor.yml:10-13` | s3/start | Existe, sobre pull requests |
| Skill `revisar-migracion` | — | solo `s4/start` y posteriores | No está |
| Hook `sin-borrar-datos` | — | solo `s4/start` y posteriores | No está |
| Semillas, factories, Squawk | `git ls-files` | s3/start | No hay |
| `CLAUDE.md` sobre la base | `CLAUDE.md:9,18-27,34-35,55,57,75-82` | s3/start | PostgreSQL 18, atajos, base de pruebas y flujo de migración |

## 5. Piezas de la clase

| Pieza | Origen | Rama |
|---|---|---|
| `permissions` (`deny` `.env` y `backups`; `ask` `psql`, `pg_dump`, `docker compose exec`) | `preparacion/permisos.diff` | clase (preparación) |
| Servidor `postgres-lectura`, variable `FLOWSYNC_LECTURA_URI` → `DATABASE_URI`, `--access-mode=restricted` | `preparacion/mcp-postgres-lectura.diff` | clase (preparación) |
| Rol `agente_lectura`, variable `AGENTE_LECTURA_PASSWORD` | `preparacion/rol-agente-lectura.sql:10-15` | clase (bloque 1) |
| `GRANT pg_read_all_stats` | guion, bloque 8 | clase (bloque 8) |
| Cuentas `ana@`, `bruno@`, `carla@`, `diego@`, `elena@example.com` y 13 tareas `[prueba]` | `preparacion/semilla-casos.sql` | clase (preparación) |
| 200 cuentas `volumenN@example.com` y 500 000 tareas | `preparacion/semilla-volumen.sql` | clase (bloque 6) |
| `docs/modelo-de-datos.md` | bloque 3; plan B en `preparacion/modelo-de-datos.md` | clase |
| Migración de `deleted_at` | bloque 4; `preparacion/migraciones-plan-b/1796375410634_alter_tasks_table.ts` | clase |
| Índice `tasks_open_assignee_due_date_idx` | bloque 6; `…/1796378865068_alter_tasks_table.ts` | clase |
| `tasks.due_at` | bloque 7; `…/1796379139893_alter_tasks_table.ts` | clase |
| Doble escritura | `preparacion/b7-escritura-en-las-dos.diff` | clase |
| Backfill (`LOTE`, `PAUSA`, nombre `backfill-due-at`) | `preparacion/b7-backfill.sh` | clase |
| Restricción `tasks_due_at_con_due_date` | `preparacion/b7-restriccion.sql` | clase (bloque 8) |
| `psql-mentor` (`PGAPPNAME`) | guion, bloque 8 | clase |
| Índice de prueba `probe_pocas_filas`, índice inválido `tasks_demo_invalido` | `preparacion/b6-pocas-filas-con-indice.sql`, `b6-indice-invalido.sql` | clase (se deshacen) |
| Borrador del ADR 0004 | `preparacion/adr-0004-hora-de-la-fecha-limite.md` | clase (no se añade al repo) |
| Scripts de apoyo | `preparacion/preparar-repo.sh`, `reset-base.sh`, `estado-hasta.sh`, `b7-escritura-comprobacion.sh`, `b8-dry-run-a-sql.sh` | material |
| SQL de las demos | `preparacion/auditoria-evidencias.sql`, `b5-*.sql`, `b6-*.sql`, `b7-validacion.sql`, `b8-*.sql` | material |

## 6. Herramientas y datos externos

| Dato | Cómo se comprobó (04-12-2026) |
|---|---|
| Postgres MCP Pro, commit `03c9b316` (30-11-2026), herramientas `list_schemas`, `list_objects`, `get_object_details`, `execute_sql`, `explain_query`, `get_top_queries`, `analyze_workload_indexes`, `analyze_query_indexes`, `analyze_db_health` | Instalado y llamado en el ensayo |
| Modo restringido: rechaza `DELETE`, `SET` y `EXPLAIN ANALYZE` | Ensayo (`ensayo/b1-mcp-restringido.txt`) |
| Squawk 2.74.0 y sus reglas | Ensayo (`ensayo/b8-squawk.txt`) |
| `ALTER COLUMN TYPE` reescribe; `ACCESS EXCLUSIVE` por defecto; `VALIDATE CONSTRAINT` toma `SHARE UPDATE EXCLUSIVE`; `NOT VALID` comprueba las filas nuevas | postgresql.org/docs/current/sql-altertable.html |
| `CONCURRENTLY` sin transacción; un fallo deja un índice inválido (borrar o `REINDEX INDEX CONCURRENTLY`) | postgresql.org/docs/current/sql-createindex.html y ensayo |
| `BUFFERS` por defecto con `ANALYZE` | postgresql.org/docs/current/sql-explain.html |
| `pg_read_all_data`, `pg_read_all_stats`, `pg_signal_backend` | postgresql.org/docs/current/predefined-roles.html |
| Quién ve consultas ajenas; `total_exec_time`, `mean_exec_time` | …/monitoring-stats.html, …/pgstatstatements.html y ensayo |
| Lucid: cada migración en transacción; `--dry-run` | lucid.adonisjs.com/docs/migrations |
| Modos de Claude Code (`default`, `acceptEdits`, `plan`) | code.claude.com/docs/en/permission-modes |
| Alcance de las reglas de permisos | code.claude.com/docs/en/permissions |
| Aprobación de servidores de `.mcp.json` y expansión de `${VAR}` | code.claude.com/docs/en/mcp (confirmado por resumen, no por cita literal); la expansión funcionó en el ensayo |

## 7. Sin verificar

| Dato | Por qué |
|---|---|
| Solicitudes de permiso, aprobación del plan y `psql` interactivo | El ensayo fue sin interfaz |
| Render del diagrama Mermaid | No se abrió |
| Desde qué versión hay skip scan | La página consultada no lo dice |
| pgAdmin 9.13 y 9.16, CVE-2026-12045, pgBadger, pgroll, MCP Toolbox for Databases | Datos del contenido asíncrono, no comprobados |
| `total_time` sustituida en PostgreSQL 13 | Dato del contenido asíncrono |
| Reglas `ban-*` y `require-*` en su documentación | Se comprobó su comportamiento, y el texto de `ban-concurrent-index-creation-in-transaction` |
