#!/usr/bin/env bash
# Deja el repositorio de clase como al empezar la sesión: s3/start más los
# permisos y el servidor MCP. DESCARTA los cambios sin commitear que dejen las
# demos. Se lanza desde el repositorio de clase.
set -euo pipefail
MATERIAL="$(cd "$(dirname "$0")" && pwd)"
cd "$(git rev-parse --show-toplevel)"
case "$(git branch --show-current)" in
  clase/*) ;;
  *) echo "Solo en una rama clase/*. Estás en $(git branch --show-current)." >&2; exit 1 ;;
esac
git status --short
read -r -p "Se descartan estos cambios. Escribe 'si' para seguir: " ok
[ "$ok" = si ] || exit 1
git restore --staged --worktree .
git clean -fdq backend/database/migrations docs/modelo-de-datos.md
git apply "$MATERIAL/permisos.diff" "$MATERIAL/mcp-postgres-lectura.diff"
git status --short
