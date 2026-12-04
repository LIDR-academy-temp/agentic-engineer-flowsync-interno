# Ensayo · b6-indice

Modelo: claude-sonnet-5-5 · modo: acceptEdits
Duración: 82 s · turnos: 24

## Prompt

```text
La consulta de tareas vencidas por responsable, ya validada, y la de las vencidas de una persona van lentas. Debajo tienes su EXPLAIN ANALYZE medido ahora.

Propón un solo índice y justifícalo con el plan: columnas y su orden, si es parcial, qué consulta mejora y cuánto esperas, y qué cuesta. Compara con el hallazgo de la auditoría sobre tasks.assignee_id sin índice.

Después escribe la migración de Lucid que lo crea con CREATE INDEX CONCURRENTLY, sin transacción, con su down. Créala con node ace make:migration, no la apliques y enséñame el SQL con node ace migration:run --dry-run.

Consulta general:
WITH vencidas AS (
  SELECT id, assignee_id, due_date
  FROM tasks
  WHERE deleted_at IS NULL
    AND status <> 'done'
    AND due_date < CURRENT_DATE
)
SELECT u.id, u.full_name AS responsable,
       COUNT(v.id) AS vencidas,
       MIN(v.due_date) AS la_mas_antigua
FROM users u
LEFT JOIN vencidas v ON v.assignee_id = u.id
GROUP BY u.id, u.full_name
ORDER BY vencidas DESC, u.id;

                                                            QUERY PLAN                                                            
----------------------------------------------------------------------------------------------------------------------------------
 Sort  (cost=14789.17..14789.68 rows=205 width=27) (actual time=27.050..27.056 rows=205.00 loops=1)
   Sort Key: (count(tasks.id)) DESC, u.id
   Sort Method: quicksort  Memory: 34kB
   Buffers: shared hit=5575
   ->  HashAggregate  (cost=14779.25..14781.30 rows=205 width=27) (actual time=26.999..27.012 rows=205.00 loops=1)
         Group Key: u.id
         Batches: 1  Memory Usage: 48kB
         Buffers: shared hit=5569
         ->  Hash Right Join  (cost=9.61..14443.71 rows=44739 width=23) (actual time=0.049..25.547 rows=16831.00 loops=1)
               Hash Cond: (tasks.assignee_id = u.id)
               Buffers: shared hit=5569
               ->  Seq Scan on tasks  (cost=0.00..14314.23 rows=44739 width=12) (actual time=0.005..24.067 rows=16828.00 loops=1)
                     Filter: ((deleted_at IS NULL) AND ((status)::text <> 'done'::text) AND (due_date < CURRENT_DATE))
                     Rows Removed by Filter: 483185
                     Buffers: shared hit=5564
               ->  Hash  (cost=7.05..7.05 rows=205 width=15) (actual time=0.033..0.033 rows=205.00 loops=1)
                     Buckets: 1024  Batches: 1  Memory Usage: 18kB
                     Buffers: shared hit=5
                     ->  Seq Scan on users u  (cost=0.00..7.05 rows=205 width=15) (actual time=0.005..0.018 rows=205.00 loops=1)
                           Buffers: shared hit=5
 Planning:
   Buffers: shared hit=166
 Planning Time: 0.276 ms
 Execution Time: 27.092 ms
(24 rows)

Consulta de una persona:
EXPLAIN ANALYZE
SELECT id, title, due_date
FROM tasks
WHERE assignee_id = (SELECT id FROM users WHERE email = 'volumen1@example.com')
  AND deleted_at IS NULL
  AND status <> 'done'
  AND due_date < CURRENT_DATE
ORDER BY due_date;
                                                                      QUERY PLAN                                                                       
-------------------------------------------------------------------------------------------------------------------------------------------------------
 Gather Merge  (cost=10741.40..10767.37 rows=223 width=31) (actual time=10.601..12.090 rows=95.00 loops=1)
   Workers Planned: 2
   Workers Launched: 2
   Buffers: shared hit=5645
   InitPlan 1
     ->  Seq Scan on users  (cost=0.00..7.56 rows=1 width=4) (actual time=0.012..0.019 rows=1.00 loops=1)
           Filter: ((email)::text = 'volumen1@example.com'::text)
           Rows Removed by Filter: 204
           Buffers: shared hit=5
   ->  Sort  (cost=9733.82..9734.05 rows=93 width=31) (actual time=8.895..8.896 rows=31.67 loops=3)
         Sort Key: tasks.due_date
         Sort Method: quicksort  Memory: 26kB
         Buffers: shared hit=5640
         Worker 0:  Sort Method: quicksort  Memory: 26kB
         Worker 1:  Sort Method: quicksort  Memory: 26kB
         ->  Parallel Seq Scan on tasks  (cost=0.00..9730.78 rows=93 width=31) (actual time=0.239..8.869 rows=31.67 loops=3)
               Filter: ((deleted_at IS NULL) AND ((status)::text <> 'done'::text) AND (assignee_id = (InitPlan 1).col1) AND (due_date < CURRENT_DATE))
               Rows Removed by Filter: 166639
               Buffers: shared hit=5564
 Planning:
   Buffers: shared hit=141
 Planning Time: 0.201 ms
 Execution Time: 12.111 ms
(23 rows)

```

## Herramientas usadas

- `Bash` {"command":"git status --short && git diff --stat && git diff backend/database/schema.ts .mcp.json .claude/settings.json; ls backend/database/migrations docs docs/*/; cat backend/database/migrations/1796375410634_alter_t
- `Grep` {"pattern":"assignee_id|assigneeId","glob":"!**/node_modules/**","output_mode":"content","head_limit":80}
- `ToolSearch` {"query":"select:mcp__postgres-lectura__execute_sql,mcp__postgres-lectura__get_object_details,mcp__postgres-lectura__explain_query"}
- `mcp__postgres-lectura__get_object_details` {"schema_name":"public","object_name":"tasks"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT count(*) AS total,\n count(*) FILTER (WHERE deleted_at IS NULL) AS vivas,\n count(*) FILTER (WHERE deleted_at IS NULL AND status<>'done') AS abiertas,\n count(*) FILTER (WHERE deleted_at IS NULL AND status
- `Bash` {"command":"cat docs/adr/0003-borrado-logico-de-tareas.md; ls docs/seguridad docs/incidencias; grep -rniE \"sin índice|sin indice|auditor\" docs backend/app *.md 2>/dev/null | head -30; git log --all --oneline | grep -iE
- `mcp__postgres-lectura__explain_query` {"sql":"SELECT id, title, due_date FROM tasks WHERE assignee_id = (SELECT id FROM users WHERE email = 'volumen1@example.com') AND deleted_at IS NULL AND status <> 'done' AND due_date < CURRENT_DATE ORDER BY due_date","hy
- `mcp__postgres-lectura__execute_sql` {"sql":"WITH v AS (SELECT assignee_id, count(*) n, count(DISTINCT ctid::text::point::text) x FROM tasks WHERE deleted_at IS NULL AND status<>'done' AND due_date<CURRENT_DATE GROUP BY assignee_id)\nSELECT count(*) AS resp
- `Bash` {"command":"cd backend && ls node_modules >/dev/null && ls .env .env.test 2>&1; node ace migration:status 2>&1 | tail -15; grep -n \"disableTransactions\" -r node_modules/@adonisjs/lucid/build/src/schema/main.d.ts; grep 
- `Bash` {"command":"cd backend && node ace migration:status 2>&1 | tail -15; node ace make:migration --help 2>&1; grep -rn \"disableTransactions\" node_modules/@adonisjs/luci
- `Bash` {"command":"cd backend && node ace migration:status 2>&1 | tail -15; node ace make:migration --help 2>&1; grep -rn \"disableTransactions\" node_modules/@adonisjs/luci
- `Bash` {"command":"node ace migration:status","description":"Show migration status"}
- `Grep` {"pattern":"disableTransactions","path":"backend/node_modules/@adonisjs/lucid/build","output_mode":"content","head_limit":10}
- `Read` {"file_path":"backend/app/controllers/tasks_controller.ts","limit":100}
- `Bash` {"command":"node ace make:migration add_open_tasks_assignee_due_date_index_to_tasks","description":"Generate the new migration file"}
- `Bash` {"command":"cd backend","description":"Switch to the backend directory"}
- `Bash` {"command":"node ace make:migration add_open_tasks_assignee_due_date_index_to_tasks","description":"Generate the new migration file"}
- `Read` {"file_path":"backend/database/migrations/1796378865068_alter_tasks_table.ts"}
- `Write` {"file_path":"backend/database/migrations/1796378865068_alter_tasks_table.ts","content":"import { BaseSchema } from '@adonisjs/lucid/schema'\n\nexport default class e
- `Bash` {"command":"node ace migration:run --dry-run","description":"Preview pending migration SQL without applying"}
- `Bash` {"command":"git status --short; git diff --stat","description":"Check working tree after dry run"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT indexname FROM pg_indexes WHERE tablename='tasks'; "}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT name, batch FROM adonis_schema ORDER BY id"}
- DENEGADO: `Bash` {"command":"cd backend && ls node_modules >/dev/null && ls .env .env.test 2>&1; node ace migration:status 2>&1 | tail -15; grep -n \"disableTransactions\" -r no
- DENEGADO: `Bash` {"command":"cd backend && node ace migration:status 2>&1 | tail -15; node ace make:migration --help 2>&1; 
- DENEGADO: `Bash` {"command":"cd backend && node ace migration:status 2>&1 | tail -15; node ace make:migration --help 2>&1; 
- DENEGADO: `Bash` {"command":"node ace migration:status","description":"Show migration status"}

## Respuesta

He creado la migración y no la he aplicado: en `tasks` sigue existiendo solo `tasks_pkey`.

## El índice

```sql
CREATE INDEX CONCURRENTLY tasks_open_assignee_due_date_idx
ON tasks (assignee_id, due_date) INCLUDE (id)
WHERE deleted_at IS NULL AND status <> 'done'
```

| Decisión | Justificación con el plan y los datos |
|---|---|
| `assignee_id` primero | En la consulta de una persona es la igualdad. Hoy recorre las 500.013 filas para devolver 95. |
| `due_date` segundo | Acota el rango `< CURRENT_DATE` dentro de la persona y ya sale ordenado, así que sobra el `Sort`. |
| `INCLUDE (id)` | La general usa `COUNT(v.id)`. Las 16.828 vencidas están repartidas en 5.308 de las 5.564 páginas, así que si tiene que ir a la tabla la lee casi entera. |
| Parcial | Deja 71.818 filas de 500.013 (14 %). `CURRENT_DATE` no puede ir en el predicado porque no es inmutable. |

El orden inverso, `(due_date, assignee_id)`, favorecería a la general, pero para una persona obligaría a recorrer las 16.828 vencidas de todos para quedarse con 95.

## Mejora esperada

Son estimaciones: no he podido simular el índice porque el servidor no tiene `hypopg`.

| Consulta | Hoy (tu medición) | Esperado | Plan esperado |
|---|---|---|---|
| Una persona | 12,1 ms, 5.645 buffers, 2 workers | menos de 0,5 ms, unos 100 buffers | `Index Scan` o `Bitmap Heap Scan`, sin paralelismo. Con bitmap seguiría habiendo `Sort`, de solo 95 filas. |
| General | 27,1 ms, 5.575 buffers | 5–10 ms, unos 300 buffers | `Index Only Scan` en lugar del `Seq Scan`; el join y la agregación se quedan. |

La principal beneficiada es la de una persona. La general depende del `Index Only Scan`, que necesita el mapa de visibilidad al día: hoy lo está (5.564 de 5.564 páginas), pero con escrituras y poco `VACUUM` aparecerán `Heap Fetches`. Además, el planificador estima 44.739 vencidas cuando son 16.828, así que conviene confirmar el plan al aplicarlo.

## Coste

- **Espacio:** unos 2–2,5 MB estimados, frente a 43 MB de tabla.
- **Escritura:** cada tarea abierta que se inserte añade una entrada.
- **Actualizaciones:** cambiar `status`, `due_date`, `assignee_id` o `deleted_at` ya no podrá ser HOT, y habrá que tocar también los demás índices. Cambiar solo `title` o `updated_at` no se ve afectado por este índice.
- **Creación:** `CONCURRENTLY` no bloquea lecturas ni escrituras, pero recorre la tabla dos veces y espera a las transacciones abiertas.
- **Alcance:** solo sirve a consultas que incluyan las dos condiciones del predicado. El listado actual de la API (`tasks_controller.ts`) no filtra por `deleted_at`, así que no lo usará.

## Frente al hallazgo de la auditoría

No he encontrado el texto de la auditoría en `docs/`, así que comparo con el hallazgo tal como lo planteas. Es cierto: `assignee_id` no tiene ningún índice.

| | `(assignee_id)` simple | El propuesto |
|---|---|---|
| Vencidas de una persona | Mejora menos: lee todas sus tareas (unas 2.500 de media) y luego filtra | Va directo a las vencidas abiertas |
| General | No cabe esperar mejora | Mejora con `Index Only Scan` |
| Cualquier búsqueda por responsable | Sirve | Solo tareas abiertas y no borradas |
| `ON DELETE CASCADE` desde `users` | Sirve | **No sirve**: tiene que encontrar también las hechas y las borradas |

**Este índice no cierra el hallazgo.** Resuelve las dos consultas lentas, pero la clave foránea sigue sin un índice que la cubra. El ADR 0003 dice que hoy el producto no borra usuarios, así que yo no lo añadiría ahora y lo dejaría anotado como pendiente.

## Migración

Está en `backend/database/migrations/1796378865068_alter_tasks_table.ts`, creada con `node ace make:migration` (el nombre del fichero lo puso el generador). Lleva `static disableTransactions = true`, y su `down` es:

```sql
DROP INDEX CONCURRENTLY IF EXISTS tasks_open_assignee_due_date_idx
```

Salida de `node ace migration:run --dry-run`, sin los colores:

```sql
------------- database/migrations/1796378865068_alter_tasks_table -------------
      CREATE INDEX CONCURRENTLY tasks_open_assignee_due_date_idx
      ON tasks (assignee_id, due_date) INCLUDE (id)
      WHERE deleted_at IS NULL AND status <> 'done'
------------- END -------------
```

El dry-run muestra solo el `up`; el `down` no lo he ejecutado. También lanzó la generación de clases del esquema, y `schema.ts` sigue con el mismo tamaño de diff que antes.

Si la creación concurrente falla, queda un índice `INVALID`. Hay que borrarlo a mano con el SQL del `down` antes de reintentar; no puse `IF NOT EXISTS` para que ese caso no pase por bueno.

## Sin commit

No he hecho el commit que pide `CLAUDE.md`. Esta migración depende de `deleted_at`, cuya migración (`1796375410634`) está aplicada pero sin commitear, junto con `schema.ts`. Commitear solo la nueva dejaría un clon limpio que falla al migrar. Si quieres, commiteo las dos migraciones y `schema.ts`, dejando fuera `.mcp.json`, `.claude/settings.json` y `docs/modelo-de-datos.md`.
