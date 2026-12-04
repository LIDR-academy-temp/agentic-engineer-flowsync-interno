# Ensayo · b1-vencidas

Modelo: claude-sonnet-5-5 · modo: default
Duración: 9 s · turnos: 5

## Prompt

```text
Con el servidor MCP postgres-lectura, dime cuántas tareas están vencidas ahora mismo. Una tarea está vencida si tiene fecha límite anterior a hoy y no está hecha. Enséñame la consulta que ejecutas. No modifiques ningún archivo.
```

## Herramientas usadas

- `ToolSearch` {"query":"select:mcp__postgres-lectura__execute_sql,mcp__postgres-lectura__list_objects,mcp__postgres-lectura__get_object_details"}
- `mcp__postgres-lectura__get_object_details` {"schema_name":"public","object_name":"tasks"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT count(*) AS vencidas, CURRENT_DATE AS hoy, current_setting('TimeZone') AS zona_horaria\nFROM public.tasks\nWHERE due_date < CURRENT_DATE\n  AND status <> 'done';"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT status, count(*) AS total, count(*) FILTER (WHERE due_date < CURRENT_DATE) AS con_fecha_pasada FROM public.tasks GROUP BY status ORDER BY status;"}

## Respuesta

Ahora mismo hay **4 tareas vencidas**, a fecha de 2026-12-04.

Consulta ejecutada con `postgres-lectura`:

```sql
SELECT count(*) AS vencidas, CURRENT_DATE AS hoy, current_setting('TimeZone') AS zona_horaria
FROM public.tasks
WHERE due_date < CURRENT_DATE
  AND status <> 'done';
```

También hice una consulta de comprobación con el desglose por estado:

```sql
SELECT status, count(*) AS total,
       count(*) FILTER (WHERE due_date < CURRENT_DATE) AS con_fecha_pasada
FROM public.tasks
GROUP BY status
ORDER BY status;
```

| Estado | Total | Con fecha pasada | ¿Cuenta como vencida? |
|---|---|---|---|
| `pending` | 7 | 2 | sí |
| `in_progress` | 2 | 2 | sí |
| `done` | 4 | 3 | no |

- **"Hoy":** es el `CURRENT_DATE` de la base de datos, que está en UTC. Cerca de medianoche podría no coincidir con tu fecha local.
- **Límites:** las tareas que vencen hoy y las que no tienen fecha límite no cuentan.
- **Borrado lógico:** la tabla `tasks` que he consultado no tiene ninguna columna de borrado, así que no he filtrado por ese concepto.

No he modificado ningún archivo.
