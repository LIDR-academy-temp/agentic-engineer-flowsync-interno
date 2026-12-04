# Ensayo · b2-auditoria

Modelo: claude-sonnet-5-5 · modo: default
Duración: 325 s · turnos: 46

## Prompt

```text
Audita el esquema de la base de datos de FlowSync usando el servidor MCP postgres-lectura. No cambies nada: ni la base ni ningún archivo.

Revisa: claves primarias y foráneas; índices de las claves foráneas; índices duplicados o sin uso; columnas que admiten NULL y no deberían; restricciones CHECK que faltan; tipos (fechas con o sin zona horaria, longitudes); nombres; y datos sensibles.

Reglas:
- Cada hallazgo va respaldado por una consulta al catálogo (pg_constraint, pg_index, pg_attribute o information_schema) y su resultado. Un hallazgo sin consulta no cuenta.
- Ignora las tablas adonis_schema y adonis_schema_versions.
- Esta base es local y con datos de prueba: dilo cuando un hallazgo dependa de estadísticas de uso.
- Para cada hallazgo propón una clasificación: corregir, documentar o descartar, con el motivo en una línea.

Entrega una tabla con los hallazgos y debajo las consultas de evidencia.
```

## Herramientas usadas

- `ToolSearch` {"query":"select:mcp__postgres-lectura__execute_sql,mcp__postgres-lectura__list_schemas,mcp__postgres-lectura__list_objects,mcp__postgres-lectura__get_object_details,mcp__postgres-lectura__analyze_db_health"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT current_database() db, current_user usr, version() v, current_setting('transaction_read_only') ro, current_setting('TimeZone') tz, (SELECT stats_reset FROM pg_stat_database WHERE datname=current_database()
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT n.nspname, c.relname, c.relkind, c.reltuples, s.n_live_tup FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace LEFT JOIN pg_stat_user_tables s ON s.relid=c.oid WHERE n.nspname NOT IN ('pg_catalog',
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_schema, table_name, ordinal_position pos, column_name, data_type, udt_name, character_maximum_length len, numeric_precision, datetime_precision, is_nullable, column_default, is_identity FROM informat
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT c.conrelid::regclass::text tbl, c.conname, c.contype, c.convalidated, pg_get_constraintdef(c.oid) def FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace WHERE n.nspname NOT IN ('pg_catalog','
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT i.indrelid::regclass::text tbl, i.indexrelid::regclass::text idx, i.indisprimary pk, i.indisunique uq, i.indisvalid valid, i.indkey::text indkey, pg_get_indexdef(i.indexrelid) def, s.idx_scan, pg_relation_
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT a.attrelid::regclass::text tbl, a.attname, format_type(a.atttypid,a.atttypmod) tipo, a.attnotnull FROM pg_attribute a WHERE a.attrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.auth_acc
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT c.conrelid::regclass::text tbl, c.conname, a.attname col, EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid=c.conrelid AND i.indisvalid AND i.indpred IS NULL AND i.indkey[0]=c.conkey[1]) tiene_indice, c.co
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT relname, seq_scan, seq_tup_read, idx_scan, n_live_tup, n_dead_tup, n_tup_ins, n_tup_upd, n_tup_del, last_analyze, last_autoanalyze FROM pg_stat_user_tables WHERE relname IN ('users','tasks','auth_access_to
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_name, grantee, privilege_type FROM information_schema.role_table_grants WHERE table_schema='public' AND table_name IN ('users','tasks','auth_access_tokens') ORDER BY 1,2,3"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT c.relname, a.attname, has_column_privilege(current_user,c.oid,a.attnum,'SELECT') puede_leer, c.relrowsecurity rls, col_description(c.oid,a.attnum) comentario, a.attacl::text acl FROM pg_class c JOIN pg_att
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT sequencename, data_type, max_value, last_value FROM pg_sequences WHERE schemaname='public' ORDER BY 1"}
- `mcp__postgres-lectura__analyze_db_health` {"health_type":"index,constraint,sequence"}
- `Bash` {"command":"git ls-files backend/database backend/app docs/adr docs/capabilities backend/config/auth.ts; git diff --stat","description":"List database, app and doc files"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_name, column_name, privilege_type, grantee FROM information_schema.column_privileges WHERE table_schema='public' AND table_name IN ('users','auth_access_tokens','tasks') AND privilege_type='SELECT' O
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT c.relname, a.attname, col_description(c.oid, a.attnum) AS comentario, c.relrowsecurity AS rls FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid WHERE c.relname IN ('users','auth_access_tokens','tas
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT rolname, rolsuper, rolbypassrls, pg_has_role(rolname,'pg_read_all_data','member') AS read_all FROM pg_roles WHERE rolname = current_user"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT count(*) total, count(*) FILTER (WHERE updated_at IS NULL) upd_null, count(*) FILTER (WHERE due_date IS NULL) due_null, count(*) FILTER (WHERE btrim(title)='') titulo_vacio, count(*) FILTER (WHERE updated_
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT count(*) total, count(*) FILTER (WHERE full_name IS NULL) nombre_null, count(*) FILTER (WHERE btrim(full_name)='') nombre_vacio, count(*) FILTER (WHERE updated_at IS NULL) upd_null, count(*) FILTER (WHERE 
- `Bash` {"command":"cd backend && cat database/migrations/*.ts app/validators/*.ts app/models/*.ts config/auth.ts database/schema_rules.ts ../docs/adr/0003-borrado-logico-de-tareas.md database/init/*.sql","description":"Read mig
- `Grep` {"pattern":"due_?[dD]ate|full_?[nN]ame|NULL|null|status|índice|index","path":"docs/capabilities/tasks/README.md","output_mode":"content"}
- `Read` {"file_path":"backend/database/migrations/1761885935168_create_users_table.ts"}
- `Read` {"file_path":"backend/database/migrations/1768620764696_create_access_tokens_table.ts"}
- `Read` {"file_path":"backend/database/migrations/1786642030284_create_tasks_table.ts"}
- `Read` {"file_path":"backend/database/migrations/1786644500000_add_due_date_to_tasks_table.ts"}
- `Read` {"file_path":"backend/app/validators/task.ts"}
- `Read` {"file_path":"backend/app/validators/user.ts"}
- `Read` {"file_path":"backend/app/models/task.ts"}
- `Read` {"file_path":"backend/app/controllers/tasks_controller.ts"}
- `Read` {"file_path":"docs/adr/0003-borrado-logico-de-tareas.md"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT c.relname, c.relrowsecurity AS rls, has_table_privilege('agente_lectura', c.oid, 'SELECT') AS agente_select, has_table_privilege('agente_lectura', c.oid, 'INSERT') AS agente_insert FROM pg_class c WHERE c.
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT r.rolname AS miembro, g.rolname AS grupo FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.member JOIN pg_roles g ON g.oid = m.roleid WHERE r.rolname = 'agente_lectura'"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT c.relname, d.objsubid, d.description FROM pg_description d JOIN pg_class c ON c.oid = d.objoid WHERE c.relname IN ('users','auth_access_tokens','tasks')"}
- `Read` {"file_path":"backend/app/models/user.ts"}
- `Read` {"file_path":"backend/app/controllers/access_tokens_controller.ts"}
- `Grep` {"pattern":"tokensGuard|accessTokens|expiresIn|DbAccessTokensProvider|autoCreate|autoUpdate","path":"backend","glob":"{app,config,database}/**/*.ts","output_mode":"co
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT count(*) AS total, count(*) FILTER (WHERE expires_at IS NULL) AS sin_caducidad, count(*) FILTER (WHERE created_at IS NULL) AS sin_created_at FROM auth_access_tokens"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_name, column_name, data_type, character_maximum_length FROM information_schema.columns WHERE table_schema='public' AND ((table_name='users' AND column_name IN ('email','password','full_name')) OR (ta
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_name, column_name, is_nullable, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='deleted_at'"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT t.conrelid::regclass::text AS tabla, count(*) FILTER (WHERE t.contype='p') AS pk, count(*) FILTER (WHERE t.contype='f') AS fk, count(*) FILTER (WHERE t.contype='u') AS uq, count(*) FILTER (WHERE t.contype=
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT i.indrelid::regclass::text AS tabla, i.indkey::text AS columnas, count(*) AS indices FROM pg_index i WHERE i.indrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.auth_access_tokens'::regc
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT a.attrelid::regclass::text AS tabla, a.attname AS columna, d.description AS comentario, has_table_privilege('agente_lectura', a.attrelid, 'SELECT') AS agente_puede_leer FROM pg_attribute a LEFT JOIN pg_des
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_name, column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('users','tasks','auth_access_tokens') AND (data_type LIKE 'tim
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT i.indexrelid::regclass::text AS indice, pg_get_indexdef(i.indexrelid) AS def FROM pg_index i WHERE i.indrelid='public.users'::regclass AND i.indisunique AND NOT i.indisprimary"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT i.indexrelid::regclass::text AS indice, s.idx_scan FROM pg_index i JOIN pg_stat_user_indexes s ON s.indexrelid=i.indexrelid WHERE i.indrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.au
- DENEGADO: `Bash` {"command":"cd backend && cat database/migrations/*.ts app/validators/*.ts app/models/*.ts config/auth.ts database/schema_rules.ts ../docs/adr/0003-borrado-logi

## Respuesta

# Auditoría del esquema de FlowSync (`public`: `users`, `tasks`, `auth_access_tokens`)

Consulté la base `flowsync` (PostgreSQL 18.7) por `postgres-lectura`, con el rol `agente_lectura` y la transacción en solo lectura. No cambié la base ni ningún archivo. Los cambios que ya había en `.claude/settings.json` y `.mcp.json` no son de esta auditoría.

**Es una base local con datos de prueba** (5 usuarios, 13 tareas, 0 tokens). Los hallazgos que dependen de datos o de estadísticas de uso no dicen nada sobre producción.

## Hallazgos

| # | Área | Hallazgo | Severidad | Clasificación | Motivo | Evidencia |
|---|---|---|---|---|---|---|
| H1 | Datos sensibles | `agente_lectura` puede leer `users.password` y `auth_access_tokens.hash`, además de `email` y `full_name`; las tablas no tienen RLS | Alta | **Corregir** | Un rol de auditoría no necesita hashes; habría que sustituir `pg_read_all_data` por permisos por columna | Q8, Q9 |
| H2 | NULL / seguridad | `auth_access_tokens.expires_at` admite NULL, y el código crea el proveedor sin `expiresIn` (`backend/app/models/user.ts:8`): los tokens no caducan | Alta | **Corregir** | Un token filtrado vale hasta que se borre; se arregla primero en la aplicación | Q4 |
| H3 | CHECK | `tasks.status` es `varchar(255)` sin CHECK sobre `pending`, `in_progress`, `done` | Media | **Corregir** | El dominio es cerrado y solo lo protege la aplicación; los datos actuales cumplen | Q1, Q6, D1 |
| H4 | Unicidad | La unicidad de `users.email` distingue mayúsculas, y el validador de registro no normaliza | Media | **Corregir** | Permitiría dos cuentas para el mismo buzón; hoy hay 0 duplicados | Q7, D2 |
| H5 | NULL | `tasks.updated_at` y `users.updated_at` admiten NULL y están a NULL en 13/13 y 5/5 filas (dato de prueba) | Media | **Corregir** | Rellenar con `created_at` y poner NOT NULL | Q4, D1, D2 |
| H6 | Índices de FK | `auth_access_tokens.tokenable_id` no tiene índice | Media | **Corregir** | Los tokens se acumulan (H2) y el borrado en cascada recorrería la tabla entera | Q2 |
| H7 | Longitudes | `users.full_name` es `varchar(255)`, pero el validador no pone máximo (`backend/app/validators/user.ts:13`) | Media | **Corregir** | Un nombre más largo llegaría a la base y previsiblemente daría un 500 en vez de un 422 (no lo probé) | Q6 |
| H8 | CHECK | `tasks.title` no tiene CHECK contra el título vacío o de solo espacios | Baja | **Corregir** | Es barato y protege inserciones que no pasen por la API; hoy hay 0 casos | Q1, Q6, D1 |
| H9 | Índices de FK | `tasks.assignee_id` no tiene índice | Baja | **Documentar** | No vi consultas de tareas por responsable en el listado y el producto no borra usuarios; revisar si cambia | Q2 |
| H10 | FK | `tasks.assignee_id` tiene `ON DELETE CASCADE`: borrar un usuario borra sus tareas | Media | **Documentar** | Ya está asumido en el ADR 0003; revisar antes de permitir el borrado de usuarios | Q2 |
| H11 | NULL | `auth_access_tokens.created_at` y `updated_at` admiten NULL | Baja | **Documentar** | Así los define la migración de la tabla de tokens; con 0 filas no hay datos que lo contrasten | Q4 |
| H12 | NULL | `users.full_name` admite NULL | Baja | **Documentar** | Es intencionado: el registro acepta `null` y `initials` usa el email en su lugar | Q3 |
| H13 | Datos sensibles | Las columnas sensibles no tienen comentario que las marque | Baja | **Documentar** | Conviene dejar clasificados los datos personales y las credenciales | Q8 |
| H14 | Nombres | `users.password` guarda un hash, no la contraseña | Baja | **Documentar** | Es la convención de la autenticación de AdonisJS; renombrar no compensa | Q6, D2 |
| H15 | NULL | `tasks.due_date`, `auth_access_tokens.name` y `last_used_at` admiten NULL | Info | **Descartar** | La ausencia de valor es un estado legítimo | Q3 |
| H16 | CHECK | No hay CHECK `updated_at >= created_at` | Info | **Descartar** | Las marcas las pone el ORM y la restricción aporta poco; hay 0 casos en tareas | Q1, D1 |
| H17 | Índices sin uso | `tasks_pkey`, `auth_access_tokens_pkey` y `users_email_unique` tienen `idx_scan = 0` (**depende de estadísticas de una base local**) | Info | **Descartar** | Sostienen la clave primaria y la unicidad, y la muestra no es representativa | Q10 |

## Revisado sin hallazgo

- **Claves primarias:** las tres tablas tienen una (Q1).
- **Claves foráneas:** existen las dos esperadas (Q2) y en la consulta inicial de `pg_constraint` figuraban como validadas.
- **Índices duplicados:** no hay dos índices sobre las mismas columnas (Q5).
- **Zonas horarias:** todas las marcas de tiempo son `timestamptz`, y `due_date` es `date`, correcto para un día de calendario (Q4).
- **`deleted_at`:** el ADR 0003 la decide y todavía no existe (Q11). Lo considero trabajo pendiente, no un defecto del esquema.

## Consultas de evidencia

Los resultados están resumidos.

**Q1. Restricciones por tabla**
```sql
SELECT t.conrelid::regclass::text AS tabla, count(*) FILTER (WHERE t.contype='p') AS pk, count(*) FILTER (WHERE t.contype='f') AS fk, count(*) FILTER (WHERE t.contype='u') AS uq, count(*) FILTER (WHERE t.contype='c') AS checks
FROM pg_constraint t WHERE t.conrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.auth_access_tokens'::regclass) GROUP BY 1 ORDER BY 1;
```
| tabla | pk | fk | uq | checks |
|---|---|---|---|---|
| auth_access_tokens | 1 | 1 | 0 | 0 |
| tasks | 1 | 1 | 0 | 0 |
| users | 1 | 0 | 1 | 0 |

**Q2. Claves foráneas y su índice**
```sql
SELECT c.conrelid::regclass::text tbl, c.conname, a.attname col, EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid=c.conrelid AND i.indisvalid AND i.indpred IS NULL AND i.indkey[0]=c.conkey[1]) tiene_indice, c.confdeltype, c.confupdtype
FROM pg_constraint c JOIN pg_attribute a ON a.attrelid=c.conrelid AND a.attnum=c.conkey[1] WHERE c.contype='f' AND c.connamespace='public'::regnamespace ORDER BY 1;
```
| tabla | columna | tiene_indice | al borrar |
|---|---|---|---|
| auth_access_tokens | tokenable_id | **false** | `c` (cascade) |
| tasks | assignee_id | **false** | `c` (cascade) |

**Q3. Columnas que admiten NULL**
```sql
SELECT a.attrelid::regclass::text tbl, a.attname, format_type(a.atttypid,a.atttypmod) tipo, a.attnotnull
FROM pg_attribute a WHERE a.attrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.auth_access_tokens'::regclass) AND a.attnum>0 AND NOT a.attisdropped AND NOT a.attnotnull ORDER BY 1,a.attnum;
```
- `auth_access_tokens`: `name`, `created_at`, `updated_at`, `last_used_at`, `expires_at`
- `tasks`: `updated_at`, `due_date`
- `users`: `full_name`, `updated_at`

**Q4. Fechas: tipo, nulabilidad y valor por defecto**
```sql
SELECT table_name, column_name, data_type, is_nullable, column_default FROM information_schema.columns
WHERE table_schema='public' AND table_name IN ('users','tasks','auth_access_tokens') AND (data_type LIKE 'timestamp%' OR data_type='date') ORDER BY 1,2;
```
| columnas | tipo | admite NULL | por defecto |
|---|---|---|---|
| tokens: `created_at`, `updated_at`, `last_used_at`, `expires_at` | timestamptz | YES | ninguno |
| `tasks.created_at`, `users.created_at` | timestamptz | NO | ninguno |
| `tasks.updated_at`, `users.updated_at` | timestamptz | YES | ninguno |
| `tasks.due_date` | date | YES | ninguno |

**Q5. Índices por conjunto de columnas**
```sql
SELECT i.indrelid::regclass::text AS tabla, i.indkey::text AS columnas, count(*) AS indices FROM pg_index i
WHERE i.indrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.auth_access_tokens'::regclass) GROUP BY 1,2 ORDER BY 1,2;
```
Salen 4 combinaciones y cada una tiene `indices = 1`.

**Q6. Longitudes**
```sql
SELECT table_name, column_name, data_type, character_maximum_length FROM information_schema.columns
WHERE table_schema='public' AND ((table_name='users' AND column_name IN ('email','password','full_name')) OR (table_name='auth_access_tokens' AND column_name='hash') OR (table_name='tasks' AND column_name IN ('status','title'))) ORDER BY 1,2;
```
Todas son `character varying`: `hash` 255, `status` 255, `title` 200, `email` 254, `full_name` 255, `password` 255.

**Q7. Unicidad del email**
```sql
SELECT i.indexrelid::regclass::text AS indice, pg_get_indexdef(i.indexrelid) AS def FROM pg_index i
WHERE i.indrelid='public.users'::regclass AND i.indisunique AND NOT i.indisprimary;
```
`CREATE UNIQUE INDEX users_email_unique ON public.users USING btree (email)`: sin `lower()`.

**Q8. Columnas sensibles: comentario y lectura**
```sql
SELECT a.attrelid::regclass::text AS tabla, a.attname AS columna, d.description AS comentario, has_table_privilege('agente_lectura', a.attrelid, 'SELECT') AS agente_puede_leer
FROM pg_attribute a LEFT JOIN pg_description d ON d.objoid=a.attrelid AND d.objsubid=a.attnum
WHERE a.attrelid IN ('public.users'::regclass,'public.auth_access_tokens'::regclass) AND a.attname IN ('email','full_name','password','hash') ORDER BY 1,2;
```
`hash`, `email`, `full_name` y `password`: `comentario = NULL` y `agente_puede_leer = true`.

**Q9. Origen del permiso y RLS** (`pg_auth_members` y `pg_class`, como apoyo de Q8)
```sql
SELECT r.rolname AS miembro, g.rolname AS grupo FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.member JOIN pg_roles g ON g.oid = m.roleid WHERE r.rolname = 'agente_lectura';

SELECT c.relname, c.relrowsecurity AS rls, has_table_privilege('agente_lectura', c.oid, 'SELECT') AS agente_select, has_table_privilege('agente_lectura', c.oid, 'INSERT') AS agente_insert
FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' AND c.relname IN ('users','auth_access_tokens','tasks') ORDER BY 1;
```
El rol es miembro de `pg_read_all_data`. En las tres tablas: `rls = false`, `select = true`, `insert = false`.

**Q10. Uso de índices** (estadísticas locales; `pg_stat_database.stats_reset` es NULL)
```sql
SELECT i.indexrelid::regclass::text AS indice, s.idx_scan FROM pg_index i JOIN pg_stat_user_indexes s ON s.indexrelid=i.indexrelid
WHERE i.indrelid IN ('public.users'::regclass,'public.tasks'::regclass,'public.auth_access_tokens'::regclass) ORDER BY 1;
```
`auth_access_tokens_pkey` 0, `tasks_pkey` 0, `users_email_unique` 0, `users_pkey` 13.

**Q11. `deleted_at`**
```sql
SELECT table_name, column_name, is_nullable, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='deleted_at';
```
Sin filas.

### Comprobaciones de datos (complementan al catálogo; solo agregados, sin volcar valores personales ni hashes)

**D1**
```sql
SELECT count(*) total, count(*) FILTER (WHERE updated_at IS NULL) upd_null, count(*) FILTER (WHERE due_date IS NULL) due_null, count(*) FILTER (WHERE btrim(title)='') titulo_vacio, count(*) FILTER (WHERE updated_at < created_at) upd_antes, array_agg(DISTINCT status) estados FROM tasks;
```
`total` 13, `upd_null` 13, `due_null` 2, `titulo_vacio` 0, `upd_antes` 0, estados `done`, `in_progress`, `pending`.

**D2**
```sql
SELECT count(*) total, count(*) FILTER (WHERE full_name IS NULL) nombre_null, count(*) FILTER (WHERE btrim(full_name)='') nombre_vacio, count(*) FILTER (WHERE updated_at IS NULL) upd_null, count(*) FILTER (WHERE email<>lower(email)) email_mayus, count(*)-count(DISTINCT lower(email)) dup_ci, count(*) FILTER (WHERE password NOT LIKE '$%') password_sin_formato_hash FROM users;
```
`total` 5, `upd_null` 5; el resto de contadores, 0.

## Fuera del esquema

Al leer el código vi que `listTasksValidator` acepta cualquier texto como `status` (`backend/app/validators/task.ts:29-31`). Un estado inventado devuelve una lista vacía, aunque los comentarios dicen que da 422. La descripción OpenAPI del controlador ya reconoce el comportamiento real. Merece una corrección aparte.
