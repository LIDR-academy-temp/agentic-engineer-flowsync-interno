#!/usr/bin/env bash
# Deja la base (y los archivos que hagan falta) como al terminar un bloque, para
# ensayar un bloque suelto o recuperarte en clase. Parte siempre de una base vacía.
#   uso: estado-hasta.sh <0|1|4|5|6|7>
#     0  base recreada con los datos de prueba
#     1  + rol agente_lectura
#     4  + migración de deleted_at (la de plan B) aplicada
#     5  + la tarea de Ana en la papelera
#     6  + datos de volumen e índice aplicado
#     7  + due_at, escritura en las dos columnas y backfill a medias
# Antes de usarlo, el repositorio tiene que estar como lo deja preparar-repo.sh.
# A partir del estado 1 necesita AGENTE_LECTURA_PASSWORD en el entorno.
set -euo pipefail
MATERIAL="$(cd "$(dirname "$0")" && pwd)"
hasta=${1:?indica 0, 1, 4, 5, 6 o 7}
cd "$(git rev-parse --show-toplevel)"
q() { docker compose exec -T db psql -U flowsync -d flowsync -q -v ON_ERROR_STOP=1 "$@"; }
migrar() { cp "$MATERIAL"/migraciones-plan-b/"$1"_*.ts backend/database/migrations/ && (cd backend && node ace migration:run >/dev/null); }

"$MATERIAL/reset-base.sh"
if [ "$hasta" -ge 1 ]; then docker compose exec -T -e AGENTE_LECTURA_PASSWORD db psql -U flowsync -d flowsync -q < "$MATERIAL/rol-agente-lectura.sql"; fi
if [ "$hasta" -ge 4 ]; then migrar 1796375410634; cp "$MATERIAL/modelo-de-datos.md" docs/; fi
if [ "$hasta" -ge 5 ]; then q < "$MATERIAL/b5-papelera.sql"; fi
if [ "$hasta" -ge 6 ]; then q < "$MATERIAL/semilla-volumen.sql"; migrar 1796378865068; fi
if [ "$hasta" -ge 7 ]; then
  migrar 1796379139893
  git apply "$MATERIAL/b7-escritura-en-las-dos.diff"
  q -c "UPDATE tasks SET due_at = (due_date + 1)::timestamp AT TIME ZONE 'Europe/Madrid'
        WHERE due_date IS NOT NULL AND id <= 171219"
fi
echo "Estado $hasta listo."
