# Ensayo · b5-depurar

Modelo: claude-sonnet-5-5 · modo: default
Duración: 41 s · turnos: 15

## Prompt

```text
Pregunta: ¿cuántas tareas vencidas tiene cada responsable? Quiero ver a todas las personas, también las que tienen cero. Vencida: no está en la papelera, no está hecha y su fecha límite es anterior a hoy.

Caso de prueba, con los datos que hay ahora: Ana Ruiz 2, Bruno Gil 1, Carla Sanz 0, Diego Mora 0, Elena Vidal 0.

Esta consulta no cumple el caso:

SELECT u.full_name AS responsable, COUNT(*) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
WHERE t.due_date <= now() AND t.status <> 'done'
GROUP BY u.full_name
ORDER BY vencidas DESC, responsable;

Depúrala por partes con el servidor MCP postgres-lectura: en cada paso enseña la consulta, su resultado y qué error descubre. Termina con una versión con CTE que dé exactamente el caso de prueba. Esquema y reglas del repo: docs/modelo-de-datos.md y backend/app/models/task.ts. No modifiques archivos.
```

## Herramientas usadas

- `Read` {"file_path":"docs/modelo-de-datos.md"}
- `Read` {"file_path":"backend/app/models/task.ts"}
- `ToolSearch` {"query":"select:mcp__postgres-lectura__execute_sql,mcp__postgres-lectura__get_object_details"}
- `mcp__postgres-lectura__get_object_details` {"schema_name":"public","object_name":"tasks"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.full_name AS responsable, COUNT(*) AS vencidas\nFROM users u\nLEFT JOIN tasks t ON t.assignee_id = u.id\nWHERE t.due_date <= now() AND t.status <> 'done'\nGROUP BY u.full_name\nORDER BY vencidas DESC, re
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.id AS user_id, u.full_name, t.id AS task_id, t.status, t.due_date, t.deleted_at,\n       current_date AS hoy, now() AS ahora, current_setting('TimeZone') AS zona\nFROM users u\nLEFT JOIN tasks t ON t.ass
- `Grep` {"pattern":"isOverdueOn|deletedAt|deleted_at","path":"backend","glob":"!node_modules/**","output_mode":"content"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.full_name AS responsable, t.id AS task_id, t.status, t.due_date,\n       t.due_date <= now() AS entra_original,\n       t.due_date < current_date AS anterior_a_hoy,\n       t.deleted_at IS NOT NULL AS en
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.full_name AS responsable, COUNT(*) AS vencidas\nFROM users u\nLEFT JOIN tasks t ON t.assignee_id = u.id\nWHERE t.due_date < current_date AND t.status <> 'done'\nGROUP BY u.full_name\nORDER BY vencidas DE
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.full_name AS responsable, COUNT(*) AS vencidas\nFROM users u\nLEFT JOIN tasks t ON t.assignee_id = u.id\nWHERE t.due_date < current_date AND t.status <> 'done' AND t.deleted_at IS NULL\nGROUP BY u.full_n
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.full_name AS responsable, COUNT(*) AS vencidas\nFROM users u\nLEFT JOIN tasks t ON t.assignee_id = u.id\n  AND t.due_date < current_date AND t.status <> 'done' AND t.deleted_at IS NULL\nGROUP BY u.full_n
- `mcp__postgres-lectura__execute_sql` {"sql":"WITH parametros AS (\n  SELECT current_date AS hoy\n),\nvencidas_por_usuario AS (\n  SELECT t.assignee_id, COUNT(*) AS vencidas\n  FROM tasks t\n  CROSS JOIN parametros p\n  WHERE t.deleted_at IS NULL\n    AND t.
- `Read` {"file_path":"backend/app/transformers/task_detail_transformer.ts"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT u.full_name AS responsable, COUNT(t.id) AS vencidas\nFROM users u\nLEFT JOIN tasks t ON t.assignee_id = u.id\n  AND t.due_date < current_date AND t.status <> 'done' AND t.deleted_at IS NULL\nGROUP BY u.id,

## Respuesta

Cada responsable tiene estas tareas vencidas a 2026-12-04, y la versión final con CTE coincide con tu caso de prueba:

| responsable | vencidas |
|---|---|
| Ana Ruiz | 2 |
| Bruno Gil | 1 |
| Carla Sanz | 0 |
| Diego Mora | 0 |
| Elena Vidal | 0 |

Todas las consultas se ejecutaron con `postgres-lectura`, con la sesión en UTC. No modifiqué archivos.

## Paso 0: la consulta original

```sql
SELECT u.full_name AS responsable, COUNT(*) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
WHERE t.due_date <= now() AND t.status <> 'done'
GROUP BY u.full_name
ORDER BY vencidas DESC, responsable;
```

| responsable | vencidas |
|---|---|
| Ana Ruiz | 4 |
| Bruno Gil | 1 |
| Elena Vidal | 1 |

Ana y Elena salen infladas, y faltan Carla y Diego.

## Paso 1: ver las filas que se cuentan

```sql
SELECT u.full_name AS responsable, t.id AS task_id, t.status, t.due_date,
       t.due_date <= now() AS entra_original,
       t.due_date < current_date AS anterior_a_hoy,
       t.deleted_at IS NOT NULL AS en_papelera
FROM users u
JOIN tasks t ON t.assignee_id = u.id
WHERE t.due_date <= now() AND t.status <> 'done'
ORDER BY u.id, t.id;
```

| responsable | task_id | status | due_date | entra_original | anterior_a_hoy | en_papelera |
|---|---|---|---|---|---|---|
| Ana Ruiz | 2 | pending | 2026-12-04 | true | **false** | false |
| Ana Ruiz | 4 | pending | 2026-12-03 | true | true | false |
| Ana Ruiz | 5 | in_progress | 2026-12-01 | true | true | false |
| Ana Ruiz | 6 | pending | 2026-11-24 | true | true | **true** |
| Bruno Gil | 9 | in_progress | 2026-12-02 | true | true | false |
| Elena Vidal | 13 | pending | 2026-12-04 | true | **false** | false |

**Errores:** entran las tareas que vencen hoy (2 y 13) y una que está en la papelera (6).

## Paso 2: corregir la fecha

```sql
SELECT u.full_name AS responsable, COUNT(*) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
WHERE t.due_date < current_date AND t.status <> 'done'
GROUP BY u.full_name
ORDER BY vencidas DESC, responsable;
```

| responsable | vencidas |
|---|---|
| Ana Ruiz | 3 |
| Bruno Gil | 1 |

**Error corregido:** `due_date` es un `date`. Al compararlo con `now()`, hoy a las 00:00 ya es anterior al instante actual. Lo correcto es `< current_date`. Ana sigue en 3.

## Paso 3: excluir la papelera

```sql
SELECT u.full_name AS responsable, COUNT(*) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
WHERE t.due_date < current_date AND t.status <> 'done' AND t.deleted_at IS NULL
GROUP BY u.full_name
ORDER BY vencidas DESC, responsable;
```

| responsable | vencidas |
|---|---|
| Ana Ruiz | 2 |
| Bruno Gil | 1 |

**Error corregido:** faltaba `deleted_at IS NULL`. Las cifras ya son correctas, pero faltan tres personas.

## Paso 4: mover los filtros al `ON`

```sql
SELECT u.full_name AS responsable, COUNT(*) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
  AND t.due_date < current_date AND t.status <> 'done' AND t.deleted_at IS NULL
GROUP BY u.full_name
ORDER BY vencidas DESC, responsable;
```

| responsable | vencidas |
|---|---|
| Ana Ruiz | 2 |
| Bruno Gil | 1 |
| Carla Sanz | **1** |
| Diego Mora | **1** |
| Elena Vidal | **1** |

**Error corregido:** el `WHERE` sobre columnas de `tasks` descartaba las filas con `NULL` y convertía el `LEFT JOIN` en un `INNER JOIN`.

**Error que queda a la vista:** `COUNT(*)` cuenta también la fila vacía de quien no tiene ninguna tarea vencida.

## Paso 5: contar tareas y agrupar por persona

```sql
SELECT u.full_name AS responsable, COUNT(t.id) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
  AND t.due_date < current_date AND t.status <> 'done' AND t.deleted_at IS NULL
GROUP BY u.id, u.full_name
ORDER BY vencidas DESC, responsable, u.id;
```

El resultado es 2, 1, 0, 0, 0, igual que el caso de prueba.

Agrupar por `u.id` es preventivo: `full_name` admite nulos y el modelo no lo marca como único, así que dos homónimos se sumarían en una sola fila. Con los datos actuales no cambia el resultado.

## Versión final con CTE

```sql
WITH parametros AS (
  SELECT current_date AS hoy
),
vencidas_por_usuario AS (
  SELECT t.assignee_id, COUNT(*) AS vencidas
  FROM tasks t
  CROSS JOIN parametros p
  WHERE t.deleted_at IS NULL
    AND t.status <> 'done'
    AND t.due_date < p.hoy
  GROUP BY t.assignee_id
)
SELECT u.full_name AS responsable, COALESCE(v.vencidas, 0) AS vencidas
FROM users u
LEFT JOIN vencidas_por_usuario v ON v.assignee_id = u.id
ORDER BY vencidas DESC, responsable, u.id;
```

Su resultado es la tabla del principio. La CTE filtra y cuenta antes del cruce, así que `COUNT(*)` es correcto ahí, y `COALESCE` pone los ceros.

`current_date` depende de la zona horaria de la sesión. El modelo recibe el día de quien mira, así que para reproducirlo o usar otro día puedes cambiarlo por `DATE '2026-12-04'`. Con otra fecha o con otros datos, las cifras pueden variar.

## Discrepancias en el repo

- **Posible bug en `backend/app/models/task.ts:52`:** el comentario exige que la tarea no esté hecha, pero `isOverdueOn` solo comprueba que haya fecha y que sea anterior al día de referencia. `TaskDetailTransformer` usa ese resultado tal cual, así que una tarea hecha con fecha pasada saldría con `isOverdue: true`. La consulta sí aplica la condición.
- **Documentación desfasada:** `docs/modelo-de-datos.md` marca `deleted_at` como pendiente de migración, pero la columna ya existe en la base consultada. En tu copia de trabajo hay una migración sin commitear que la añade.
