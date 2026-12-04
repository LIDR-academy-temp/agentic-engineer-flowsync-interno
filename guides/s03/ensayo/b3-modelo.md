# Ensayo · b3-modelo

Modelo: claude-sonnet-5-5 · modo: plan
Duración: 62 s · turnos: 27

## Prompt

```text
Quiero implementar la historia de docs/backlog/E2-gestion-tareas/us-borrar-tarea.md (E2-10), con la decisión de docs/adr/0003-borrado-logico-de-tareas.md. El primer ticket, T1 · Borrar tarea, necesita el modelo de datos.

Compara la historia con el esquema actual (míralo con el servidor MCP postgres-lectura) y propón los cambios del modelo. No escribas ninguna migración ni modifiques archivos.

Entrega: entidades y relaciones afectadas con su cardinalidad, y si cada lado es opcional; columnas nuevas con tipo, nulabilidad y restricciones; qué datos serían derivados y no se guardan; datos sensibles; qué consultas existentes tendrán que cambiar; y las preguntas que la historia deja abiertas.
```

## Herramientas usadas

- `Read` {"file_path":"docs/backlog/E2-gestion-tareas/us-borrar-tarea.md"}
- `Read` {"file_path":"docs/adr/0003-borrado-logico-de-tareas.md"}
- `Grep` {"pattern":"Task\\b|tasks|task_","path":"backend","glob":"!node_modules/**"}
- `Glob` {"pattern":"docs/{backlog,adr,capabilities}/**/*.md"}
- `ToolSearch` {"query":"select:mcp__postgres-lectura__list_schemas,mcp__postgres-lectura__list_objects,mcp__postgres-lectura__get_object_details,mcp__postgres-lectura__execute_sql"}
- `mcp__postgres-lectura__list_objects` {"schema_name":"public"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT table_name, column_name, data_type, is_nullable, column_default, character_maximum_length, datetime_precision FROM information_schema.columns WHERE table_schema='public' ORDER BY table_name, ordinal_positi
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT conrelid::regclass AS tabla, conname, pg_get_constraintdef(oid) AS def FROM pg_constraint WHERE connamespace='public'::regnamespace ORDER BY 1,2"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname='public' ORDER BY 1,2"}
- `Read` {"file_path":"backend/app/controllers/tasks_controller.ts"}
- `Read` {"file_path":"backend/app/controllers/task_statuses_controller.ts"}
- `Read` {"file_path":"backend/app/controllers/task_due_dates_controller.ts"}
- `Read` {"file_path":"backend/app/models/task.ts"}
- `Read` {"file_path":"backend/database/migrations/1786642030284_create_tasks_table.ts"}
- `Read` {"file_path":"backend/app/transformers/task_transformer.ts"}
- `Read` {"file_path":"backend/app/transformers/task_detail_transformer.ts"}
- `Read` {"file_path":"backend/start/routes.ts"}
- `Read` {"file_path":"backend/database/schema_rules.ts"}
- `Grep` {"pattern":"PA-2|PA-8|RF-12|papelera|PA-[0-9]+.*(borr|papelera|retenc)","path":"docs/prd/flowsync-mvp.md","output_mode":"content"}
- `Grep` {"pattern":"Task\\.|related\\('task|\\.from\\('tasks'\\)|tasks","path":"backend","glob":"{app,tests,database,start,commands,scripts}/**/*.ts","output_mode":"content"}
- `Read` {"file_path":"docs/prd/flowsync-mvp.md"}
- `Read` {"file_path":"backend/app/transformers/task_assignee_transformer.ts"}
- `Read` {"file_path":"backend/database/schema.ts"}
- `Read` {"file_path":"backend/app/validators/task.ts"}
- `Grep` {"pattern":"[Pp]apelera|[Bb]orra|deleted","path":"<repo>","glob":"{openspec,docs/capabilities,docs/backlog,frontend/src}/**/*","output_mode":"content"}
- `mcp__postgres-lectura__execute_sql` {"sql":"SELECT (SELECT count(*) FROM tasks) AS tareas, (SELECT count(*) FROM users) AS usuarios, (SELECT count(*) FROM users WHERE full_name IS NULL) AS sin_nombre, (SELECT string_agg(name, ', ' ORDER BY id) FROM adonis_

## Respuesta

# E2-10 · T1 Borrar tarea: cambios de modelo propuestos

No he escrito migraciones ni modificado archivos. El esquema lo he leído con `postgres-lectura`: la base consultada tiene 4 migraciones, 13 tareas y 5 usuarios.

**En resumen:** hace falta una sola columna, `tasks.deleted_at`. No hay tablas, relaciones ni claves foráneas nuevas.

## Historia frente a esquema actual

| Criterio | Qué pide al modelo | Hoy |
|---|---|---|
| CA-1, CA-2 | Marcar la tarea como borrada para todos | **Falta** |
| CA-3 | Borrar tareas ajenas | No requiere nada: no hay permisos |
| CA-4 a CA-7 | Confirmación y distancia entre gestos | Nada en el modelo; es comportamiento de producto e interfaz |
| CA-8 | Quién la llevaba y cuándo se borró | `assignee_id` existe; **falta el cuándo** |
| CA-8b | Restaurar título, estado, responsable y fecha | Las columnas existen y el borrado lógico no las toca |
| CA-8c | Lo borrado no sale ni se modifica | Sin columna; hay que cambiar consultas |
| CA-9 | Borrar es distinto de «Hecho» | `deleted_at` es independiente de `status` |
| CA-10 | Exigir sesión | Se resuelve en la ruta, con `middleware.auth()` |
| CA-11 | Borrar dos veces | Basta con `deleted_at` |

## Entidades y relaciones

| Relación | Cardinalidad | Opcionalidad | Cambio |
|---|---|---|---|
| `users` → `tasks` (responsable, `assignee_id`) | 1 : N | La tarea tiene **exactamente 1** responsable (obligatorio). El usuario tiene **0..N** tareas (opcional) | Ninguno. También vale para las tareas en la papelera |
| `users` → `auth_access_tokens` | 1 : N | El token tiene exactamente 1 usuario; el usuario, 0..N tokens | Ninguno; solo interviene en la autenticación |

- **La papelera no es una entidad:** son las filas de `tasks` con `deleted_at IS NOT NULL`.
- **No existe relación de creador.** CA-3 habla de una tarea que «creó» otra persona, pero no se guarda quién la creó. Como no hay permisos, el criterio se cumple sin ese dato.
- **No propongo relación «borrada por»:** ningún criterio la pide.
- **La cascada se queda como está.** `tasks_assignee_id_foreign` tiene `ON DELETE CASCADE`, así que borrar un usuario destruiría también sus tareas en la papelera. El ADR 0003 lo acepta.

## Columnas nuevas

| Tabla | Columna | Tipo | Nulabilidad | Default | Restricciones |
|---|---|---|---|---|---|
| `tasks` | `deleted_at` | `timestamptz` (precisión 6, como `created_at`) | `NULL` | ninguno | Sin FK, `UNIQUE` ni `CHECK` |

- `NULL` significa activa; con valor, está en la papelera desde ese instante.
- Las filas existentes quedan en `NULL`, sin reescribir datos.
- **Índices:** ninguno por ahora. El ADR pide medir antes de crear el parcial `WHERE deleted_at IS NULL`, y el techo previsto es de unas 200 tareas (RNF-5).
- **Efecto en el código generado:** `database/schema.ts` debería ganar `deletedAt: DateTime | null` al migrar. No parece necesitar regla en `schema_rules.ts`.

## Datos derivados, que no se guardan

| Dato | Se obtiene de |
|---|---|
| Está en la papelera | `deleted_at IS NOT NULL` (sin booleano `is_deleted` ni un cuarto estado) |
| Tiempo que lleva borrada | ahora − `deleted_at` |
| Número de tareas en la papelera | `COUNT` |
| Nombre del responsable | `users.full_name`, por la relación |
| Iniciales | calculadas a partir del usuario |
| Vencida (`isOverdue`) | `due_date`, `status` y el día de quien mira |

Tampoco hace falta guardar una copia de los valores previos al borrado ni la confirmación de CA-4.

## Datos sensibles

| Dato | Riesgo | Tratamiento propuesto |
|---|---|---|
| `tasks.title` | Texto libre que puede contener datos personales. «Borrar» no lo elimina y hoy se conserva indefinidamente | Decidir retención o purga |
| `tasks.assignee_id` y `users.full_name` | Datos personales visibles en la papelera | Usar `TaskAssigneeTransformer` (`id`, `fullName`, `initials`) |
| `users.email`, `users.password` (hash) | No deben salir por la papelera | No usar `UserTransformer` ni devolver modelos crudos |
| `auth_access_tokens.hash` | Credencial | Sin cambios |
| `tasks.deleted_at` | Registro de actividad; hoy no se atribuye a nadie | Añadir `deleted_by` sí lo atribuiría (ver RNF-7) |

## Consultas que cambian

| Dónde | Hoy | Cambio |
|---|---|---|
| `tasks_controller.ts:70`, lista y filtros | `Task.query().preload('assignee')` | Añadir `whereNull('deleted_at')` en las dos ramas, con y sin `status` |
| `tasks_controller.ts:128`, tarea suelta | `Task.findOrFail(id)` | Buscar solo activas; borrada → 404 |
| `task_statuses_controller.ts:54`, cambio de estado | `Task.findOrFail(id)` | Igual |
| `task_due_dates_controller.ts:56`, cambio de fecha | `Task.findOrFail(id)` | Igual |
| `tasks_controller.ts:167`, creación | `Task.create(...)` | Sin cambio |

Consultas nuevas:
- **Borrar:** `UPDATE … SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL`. Si no afecta filas, 404 (CA-11); así dos borrados simultáneos no pisan la primera marca.
- **Listar la papelera:** `deleted_at IS NOT NULL`, con el responsable precargado.
- **Restaurar:** `SET deleted_at = NULL`, solo sobre tareas que estén en la papelera.

Recomiendo un *query scope* explícito en `Task` para «activas», reutilizado en las cuatro lecturas. Un hook global obligaría a saltárselo en la papelera y al restaurar. En los cambios de estado y fecha queda además una carrera: la tarea puede borrarse entre la lectura y el `save()`. Cerrarla exige bloquear la fila o condicionar el `UPDATE` a `deleted_at IS NULL`.

## Preguntas abiertas

| # | Pregunta | Mi propuesta |
|---|---|---|
| 1 | ¿Hay que saber **quién** borró? CA-8 solo pide quién la llevaba | No guardarlo |
| 2 | ¿Qué entra en T1? La historia dice «Todavía sin descomponer», y su nota advierte que entregar solo la API deja sin construir la confirmación | La columna sirve para todo; fijar el alcance del ticket antes de implementarlo |
| 3 | ¿Borrar y restaurar actualizan `updated_at`? CA-6 y CA-8b no lo mencionan | No tocarlo; ojo, `save()` lo cambia automáticamente |
| 4 | ¿«Ya borrada» y «nunca existió» responden igual (CA-11)? | Mismo 404, con un mensaje que no parezca un fallo |
| 5 | ¿Qué pasa al restaurar una tarea que otra persona ya restauró? | Un aviso equivalente al de CA-11 |
| 6 | ¿En qué orden sale la papelera, y muestra estado, fecha o vencimiento? | `deleted_at` descendente; sin marca de vencida |
| 7 | ¿Cuánto se guarda lo borrado y quién puede vaciar la papelera? | Abierto en el PRD; fuera de este corte |
| 8 | Si algún día se borran usuarios, ¿vale perder su papelera? | Revisar la FK en ese momento |
| 9 | ¿Qué ve quien tiene abierta una tarea que otro borra (PA-8)? | Decisión de producto pendiente |
| 10 | ¿Debe limitarse quién borra o restaura? PA-10 (registro abierto) se escribió pensando en un borrado irreversible | Mantener roles planos y reevaluar PA-10 antes de desplegar |

## Observaciones fuera del modelo

- **Documentos desfasados:** `us-abrir-tarea.md:79` habla de «borrado sin papelera», y `us-fechas-vencimiento.md:110` y PA-10 siguen llamando irreversible al borrado.
- **Posible bug de vencimiento:** `isOverdueOn` (`task.ts:52`) no comprueba `status`, aunque su comentario y RF-14 dicen que una tarea hecha no está vencida.
- **Posible bug del filtro:** `listTasksValidator` (`validators/task.ts:29`) acepta cualquier texto, así que un estado inventado devuelve una lista vacía en vez de un 422.

Estos dos los he visto leyendo el código, sin ejecutar pruebas; conviene tratarlos aparte de E2-10.
