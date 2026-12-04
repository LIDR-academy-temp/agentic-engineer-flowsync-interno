# Checklist de demos · Sesión 03

Qué preparar antes de la clase, cómo volver al punto de partida y qué cambió el ensayo.

El guion está en `main` (`guides/s03/guion.md`). Este material está en la rama `clase/s03-ensayo`, carpeta `guides/s03/`.

**Regla de la clase:** el mentor crea `clase/s03` a partir de `s3/start` y todo va sobre esa rama. `s3/start` no se toca durante la clase.

## 1. Requisitos del equipo del mentor

- [ ] Docker en marcha, con los puertos **54410** y **54411** libres. Si tienes otro directorio de FlowSync levantado, ejecuta allí `docker compose down`.
- [ ] Imagen descargada: `docker pull pgvector/pgvector:pg18`.
- [ ] **Node 24 o posterior** (ensayado con 26.11.1). Con 22.11 no sirve.
- [ ] **uv** (ensayado con 0.12.23) y `jq`.
- [ ] Cliente `psql` en el equipo (ensayado con 14.17 contra el servidor 18.7). Solo se usa para conectar como `agente_lectura`.
- [ ] **Claude Code** (ensayado con 2.1.336). En el equipo del ensayo el comando es el alias `claude-lidr`.
- [ ] Puerto **3333** libre (bloque 7).
- [ ] En `~/.claude/settings.json`, sin reglas `allow` para `psql`, `docker` ni `node ace`: si existen, no aparecen las solicitudes de permiso.

## 2. Preparación (una vez)

```bash
# 1. Rama de clase en su propio worktree (desde el repositorio, en main)
git fetch origin
git worktree add --no-track -b clase/s03 ../flowsync-s03-clase origin/s3/start

# 2. Material fuera del repositorio (el agente no debe verlo)
mkdir -p ~/clase-s03/material
git archive clase/s03-ensayo:guides/s03 | tar -x -C ~/clase-s03/material

# 3. Dependencias y .env (en el worktree de clase)
cd ../flowsync-s03-clase
(cd backend && npm ci && cp .env.example .env && node ace generate:key)
```

Crea `~/clase-s03/entorno.env` (fuera del repo, permisos `600`) con:

- `REPO`: la ruta del worktree de clase (`flowsync-s03-clase`).
- `PREP=$HOME/clase-s03/material/preparacion` y `ENSAYO=$HOME/clase-s03/material/ensayo`.
- El `PATH` con Node 26 delante.
- `AGENTE_LECTURA_PASSWORD`: una contraseña aleatoria que solo exista en ese archivo (por ejemplo, la salida de `openssl rand -hex 12`).
- `FLOWSYNC_LECTURA_URI`: la cadena de conexión en formato URI de libpq con usuario `agente_lectura`, esa contraseña, la máquina local, el puerto 54410 y la base `flowsync`.
- La función `q() { docker compose exec -T db psql -U flowsync -d flowsync "$@"; }`.

```bash
# 4. Base desde cero, permisos y servidor MCP
source ~/clase-s03/entorno.env && cd "$REPO"
"$PREP/preparar-repo.sh"     # aplica permisos.diff y mcp-postgres-lectura.diff (pide confirmación)
"$PREP/reset-base.sh"        # borra el volumen, migra las dos bases y carga los 13 casos

# 5. Descarga previa del servidor MCP y de Squawk (la primera vez tarda)
uvx --from "git+https://github.com/crystaldba/postgres-mcp@03c9b31684c178dff0a4139811626411083cebf6" postgres-mcp --help >/dev/null
uvx --from squawk-cli==2.74.0 squawk --version
```

## 3. Probar el servidor MCP el día anterior

```bash
"$PREP/estado-hasta.sh" 1          # base nueva con el rol
claude --permission-mode default   # /mcp → postgres-lectura conectado
```

Lanza el primer prompt del bloque 1 (debe responder 4). Después, `"$PREP/reset-base.sh"` para volver a no tener rol.

## 4. Justo antes de la clase

- [ ] `"$PREP/preparar-repo.sh"` y `"$PREP/reset-base.sh"`.
- [ ] `git status --short` muestra solo `.claude/settings.json` y `.mcp.json`.
- [ ] `q -Atc "select count(*) from tasks"` devuelve 13 y `q -Atc "select count(*) from pg_roles where rolname='agente_lectura'"` devuelve 0.
- [ ] T1 a T4 abiertas con `entorno.env` cargado y **sin mostrarlo en pantalla**.
- [ ] `backend/.env` cerrado en el editor.
- [ ] Prompts de `$ENSAYO/prompts/` a mano.
- [ ] El día de la clase, repite la prueba del bloque 1: las fechas de la semilla son relativas a la fecha de carga, así que carga la base **el mismo día**.

## 5. Estado al terminar cada bloque

| Tras el bloque | Repositorio (sin commitear) | Base de desarrollo |
|---|---|---|
| Preparación | `.claude/settings.json`, `.mcp.json` | 4 migraciones, 5 cuentas, 13 tareas |
| 1 | igual | + rol `agente_lectura` |
| 2 | igual | igual |
| 3 | + `docs/modelo-de-datos.md` | igual |
| 4 | + migración de `deleted_at`, `database/schema.ts` | + columna `deleted_at` |
| 5 | igual | 1 tarea en la papelera |
| 6 | + migración del índice | 500 013 tareas, `tasks_open_assignee_due_date_idx` |
| 7 | + migración de `due_at`, controlador de fecha límite | + `due_at`, 2 tareas `[clase]` con su cuenta, backfill a medias |
| 8 | igual | + `pg_read_all_stats` al rol, backfill completo, `tasks_due_at_con_due_date` |

## 6. Volver al estado inicial entre ensayos

```bash
source ~/clase-s03/entorno.env && cd "$REPO"
# 1. Repositorio: descarta lo de las demos y vuelve a aplicar la preparación
"$PREP/preparar-repo.sh"
# 2. Base: borra el volumen (con él, el rol) y vuelve a cargar los casos
"$PREP/reset-base.sh"
```

Para ensayar o recuperar un bloque suelto, después de `preparar-repo.sh`:

```bash
"$PREP/estado-hasta.sh" 5    # admite 0, 1, 4, 5, 6 y 7; tarda unos 12 s
```

Usa las migraciones de plan B. Si en clase ya has creado las tuyas, ejecuta antes `preparar-repo.sh`.

**Parar al terminar:** `docker compose down` (conserva el volumen). `make clean` borra además `node_modules`.

**Aviso:** `reset-base.sh` y `estado-hasta.sh` ejecutan `docker compose down -v`. Actúan sobre el proyecto de Compose del directorio donde estés: úsalos solo en el repositorio de clase.

## 7. Tiempos medidos (04-12-2026)

| Paso | Tiempo |
|---|---|
| `reset-base.sh` (imagen ya descargada) | 9 s |
| `estado-hasta.sh` 6 o 7 | 12 s |
| Servidor MCP: primera instalación / con caché | 11 s / 1 s |
| Prompts del bloque 1 | 9 s, 10 s y 4 s |
| Auditoría (bloque 2) | 91 s y 325 s |
| Modelo / diagrama (bloque 3) | 62 s / 16 s |
| Migración (bloque 4) | 52 s |
| Depuración (bloque 5) | 41 s |
| Semilla de volumen (500 000 tareas) | 3 s |
| Propuesta de índice / creación | 82 s / 0,5 s |
| Plan expand/contract / expandir | 163 s / 56 s |
| Backfill: por lote de 5000 con 1 s de pausa | 1,35 s |
| Backfill: 230 564 filas, valores por defecto | 61 s |
| Backfill: 210 564 filas, `LOTE=10000 PAUSA=0.2` | 10 s |
| Diagnóstico del bloqueo | 35 s |

**Filas necesarias.** Con 13 tareas el plan no cambia ni con índice. Con 500 000, la consulta general pasa de 27 a 4 ms y el backfill dura lo bastante para interrumpirlo dos veces. No se probaron tamaños intermedios.

## 8. Qué se cambió al preparar y ensayar

- **`origin/s3/start`** (con tu autorización): dos commits, `f016f6d` (migración a PostgreSQL 18, corrección de la lectura de fechas y test) y `43350bd` (ADR 0003). Push normal sobre `e0f8e50`.
- **Worktree `flowsync-s03-ensayo`**, rama `clase/s03-ensayo`: parte de `43350bd` y solo añade `guides/s03/` con este material. Los cambios de las demos se descartaron y están guardados en `preparacion/` y `ensayo/`. Al ensayar, el material estaba en `docs/clase-en-vivo/s03/`.
- **`main`:** solo el guion, en `guides/s03/guion.md`.
- Se creó y se borró una rama temporal `clase/s03-ensayo-pase2`, sin commits.
- **Docker:** contenedores del proyecto `flowsync-s03-ensayo`, parados con `docker compose down`; queda su volumen. Se descargó `pgvector/pgvector:pg18`.
- **Fuera del repo:** cachés de `uv`, un plan que Claude Code guardó en `~/.claude/plans/` durante el prompt 7a, y las conversaciones del ensayo en el historial de Claude Code.
- La copia de `backups/` no se abrió ni se restauró.
