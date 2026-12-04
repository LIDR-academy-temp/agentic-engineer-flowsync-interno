# Pendientes · Sesión 03

Estado al 04-12-2026, después del ensayo.

## A. Para confirmar con Antonio

1. **Ensayo en interactivo.** Los prompts se lanzaron sin interfaz. Faltan por ver las solicitudes de permiso, la aprobación en modo plan, el `psql` interactivo del bloque 8 y tu ritmo. Hace falta un ensayo general tuyo.
2. **Pausa.** Los 120 minutos no la incluyen y el ensayo no permite saber si cabe. El guion indica de qué bloques sacar 5 minutos.
3. **Postgres MCP Pro desde un commit sin publicar.** La 0.3.0 no se instala; el guion fija `03c9b316` de `main`. ¿Te vale? Los alumnos que sigan el contenido asíncrono se van a encontrar el error.
4. **Hora de `due_at`.** El borrador del ADR 0004 propone fin del día en `Europe/Madrid`, en estado «Propuesto». No lo he añadido a ningún repo.
5. **Escritura en las dos columnas.** Acordamos hacerla en la aplicación. En el ensayo, el plan del agente propuso un trigger; el guion lo usa como discusión.
6. **Permisos del rol.** `pg_read_all_data` permite leer hashes de contraseñas y de tokens; las dos auditorías lo señalaron. ¿Lo dejamos como decisión discutida o pasamos a `GRANT SELECT` por columnas?
7. **Copia de producción.** `backups/produccion-2026-10-02.dump` está versionada y la incidencia dice que lleva datos reales. Si son reales, hay que sacarla del repo y del historial; si no, conviene decirlo en la incidencia.
8. **`s4/start` ya no continúa `s3/start`.** No incluye `f016f6d` ni `43350bd`: sigue en PostgreSQL 17, corrige las fechas en el modelo, usa `flowsync_ro` y DBHub y no tiene el ADR 0003.
9. **`s6/start` está fuera de secuencia:** usa SQLite y su último commit es anterior al de `s3/start`.
10. **Nombre de la rama de clase:** he usado `clase/s03`.
11. **Una palabra cambiada tras el ensayo:** en el prompt del bloque 8, «sesión» pasó a «conexión», por la regla de vocabulario.

## B. Cambios propuestos en el repo (no aplicados)

Los diffs completos están en `preparacion/` y `preparacion/propuestas/`. Los dos primeros se aplican en la preparación de la clase, sin commitear.

### B1. Permisos de Claude Code (`preparacion/permisos.diff`)

```diff
--- a/.claude/settings.json
+++ b/.claude/settings.json
@@ -1,4 +1,18 @@
 {
+  "permissions": {
+    "deny": [
+      "Read(**/.env)",
+      "Edit(**/.env)",
+      "Read(**/backups/**)",
+      "Edit(**/backups/**)",
+      "Bash(*backups*)"
+    ],
+    "ask": [
+      "Bash(psql *)",
+      "Bash(pg_dump *)",
+      "Bash(docker compose exec *)"
+    ]
+  },
   "hooks": {
     "PreToolUse": [
       {
```

### B2. Servidor MCP de solo lectura (`preparacion/mcp-postgres-lectura.diff`)

```diff
--- a/.mcp.json
+++ b/.mcp.json
@@ -3,6 +3,18 @@
     "atlassian": {
       "type": "http",
       "url": "https://mcp.atlassian.com/v1/mcp/authv2"
+    },
+    "postgres-lectura": {
+      "command": "uvx",
+      "args": [
+        "--from",
+        "git+https://github.com/crystaldba/postgres-mcp@03c9b31684c178dff0a4139811626411083cebf6",
+        "postgres-mcp",
+        "--access-mode=restricted"
+      ],
+      "env": {
+        "DATABASE_URI": "${FLOWSYNC_LECTURA_URI}"
+      }
     }
   }
 }
```

### B3. Rol y semillas (`propuestas/propuesta-rol-y-semillas.diff`)

Añade `backend/database/agente-lectura.sql`, `backend/database/semillas/casos.sql` y `volumen.sql`.

### B4. Backfill (`propuestas/propuesta-backfill.diff`)

Añade `backend/database/backfill-due-at.sh`. Como mejora, un `lock_timeout` con reintentos: hoy, si está bloqueado y se corta con `Ctrl+C`, la sentencia sigue esperando en el servidor.

### B5. Squawk (`propuestas/propuesta-squawk.diff`)

```diff
--- /dev/null
+++ b/.squawk.toml
@@ -0,0 +1,4 @@
+# Configuración de Squawk para FlowSync. Las migraciones de Lucid van en
+# transacción salvo que declaren lo contrario.
+pg_version = "18.0"
+assume_in_transaction = true
```

### B6. `openapi:check` falla en `s3/start` (ya fallaba antes de la migración)

Probado en una copia: con este cambio pasa. Falta el diff del lockfile, que genera `npm install`.

```diff
--- a/backend/package.json
+++ b/backend/package.json
@@ -80,5 +80,8 @@
       "./app/middleware/*.ts"
     ]
   },
-  "prettier": "@adonisjs/prettier-config"
+  "prettier": "@adonisjs/prettier-config",
+  "overrides": {
+    "jsonschema": "1.4.1"
+  }
 }
```

### B7. Una tarea hecha sale vencida

El guion lo deja sin corregir porque lo usa en el bloque 5. En la copia solo se comprobó el typecheck; su test es del módulo 6.

```diff
--- a/backend/app/models/task.ts
+++ b/backend/app/models/task.ts
@@ -50,7 +50,7 @@
   isOverdueOn(referenceDay: string): boolean {
-    if (this.dueDate === null) return false
+    if (this.status === 'done' || this.dueDate === null) return false
 
     return this.dueDate < referenceDay
   }
```

### B8. `CLAUDE.md:45` desactualizado

Dice que la capability `tasks` no tiene ni un test; hoy hay `assignee.spec.ts` y `due_date.spec.ts`. Sin diff propuesto hasta que decidas cuánto detalle quieres ahí.

## C. Contradicciones del repo y datos que han cambiado

### Lo que el repo contradice

| Contenido o prompt | Repo (`s3/start`) |
|---|---|
| Skill `revisar-migracion`, hook `sin-borrar-datos`, MCP de base de datos y permisos «existentes» | No están. Skill y hook solo en `s4/start` |
| Tablas de proyectos | No existen |
| ADR del módulo 2 con borrado lógico | La sesión 02 decide borrado físico (`guides/s02/guion.md:254-260`). El 0003 de `s3/start` decide borrado lógico y el bloque 3 explica el cambio. Los dos ADR llevan el número 0003 |
| «T1 · Borrar tarea» | Es la tarea de la sesión 02; en el backlog, E2-10 no tiene tickets |
| Caso «tareas sin responsable» | `assignee_id` es `NOT NULL` |
| `due_at` | El diseño de la fecha límite deja «fechas con hora» fuera de alcance |
| `README.md` de la rama | Pide migrar de SQLite a PostgreSQL desde `s10/start` de otro repositorio. No se ha tocado, por tu indicación |
| `listTasksValidator` | Acepta cualquier texto como estado, aunque el comentario dice que da 422 (módulo 4) |

### Datos que han cambiado respecto al contenido asíncrono (consultado el 04-12-2026)

| Asíncrono | Comprobado | Fuente |
|---|---|---|
| Las reglas no cubren un `cat .env` | Un `deny` de lectura sí cubre `cat` y órdenes de archivo reconocidas; no un subproceso de Python o Node | code.claude.com/docs/en/permissions y ensayo |
| Postgres MCP Pro con `uvx postgres-mcp` | Falla: la 0.3.0 (16-05-2025) exige `pglast==7.2.0`, que no se resuelve; forzando otra versión, rompe con `mcp` 2. `main` ya fija las versiones | PyPI, github.com/crystaldba/postgres-mcp y ensayo |
| Pedir un borrado enseña el error de permiso | En modo restringido lo rechaza antes el servidor (`Error validating query`). El error de PostgreSQL se enseña a mano | Ensayo |
| El agente puede pedir `EXPLAIN ANALYZE` | El modo restringido lo rechaza | Ensayo |
| PostgreSQL 18 y 19 | La documentación «current» es la 19; el ensayo es en 18.7 | postgresql.org/docs/current/ |
| `--alter` | Es un flag sin valor en 22.4.2 (acepta `--alter=tabla`); el archivo se llama `alter_tasks_table` sea cual sea el nombre | Ensayo (`b4-make-migration-variantes.txt`) |
| `--dry-run` solo enseña SQL | También regenera las clases del esquema salvo `--no-schema-generate`; la salida no es SQL limpio | Ensayo |
| Squawk sobre la migración | Necesita filtrar la salida de `--dry-run`. `ban-concurrent-index-creation-in-transaction` no salta si el archivo tiene una sola sentencia | Ensayo y documentación de la regla |
| Índice inválido: hay que borrarlo | La documentación admite también `REINDEX INDEX CONCURRENTLY` | sql-createindex.html |
| `pg_read_all_data` basta para diagnosticar | No deja ver consultas ajenas: hace falta `pg_read_all_stats` | monitoring-stats.html y ensayo |
| `ALTER COLUMN` de Lucid (knex) | `table.timestamp(...).alter()` añade `DROP DEFAULT` y `DROP NOT NULL` | Ensayo (`b8-dry-run-un-paso.sql`) |
| Catálogo de restricciones | En PostgreSQL 18, `NOT NULL` aparece en `pg_constraint` (`contype = 'n'`) | Ensayo |
