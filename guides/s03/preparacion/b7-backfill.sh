#!/usr/bin/env bash
# Backfill de tasks.due_at por lotes. Cada lote es una transacción propia, así que
# se puede interrumpir con Ctrl+C y volver a lanzar: sigue por lo que falta.
#   LOTE=5000 PAUSA=1 ./b7-backfill.sh
# Se lanza desde el repositorio de clase.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
LOTE=${LOTE:-5000}
PAUSA=${PAUSA:-1}
sql() { docker compose exec -T -e PGAPPNAME=backfill-due-at db psql -U flowsync -d flowsync -qAtX -v ON_ERROR_STOP=1 -c "$1"; }

pendientes() { sql "SELECT count(*) FROM tasks WHERE due_date IS NOT NULL AND due_at IS NULL"; }

trap 'echo; echo "Interrumpido. Pendientes: $(pendientes)"; exit 130' INT TERM
echo "Pendientes al empezar: $(pendientes)"
ultimo=0
total=0
while :; do
  salida=$(sql "
    WITH lote AS (
      SELECT id FROM tasks
      WHERE id > $ultimo AND due_date IS NOT NULL AND due_at IS NULL
      ORDER BY id
      LIMIT $LOTE
      FOR UPDATE
    ), hecho AS (
      UPDATE tasks t
      SET due_at = (t.due_date + 1)::timestamp AT TIME ZONE 'Europe/Madrid'
      FROM lote
      WHERE t.id = lote.id
      RETURNING t.id
    )
    SELECT count(*) || ' ' || coalesce(max(id), 0) FROM hecho")
  read -r filas ultimo_nuevo <<< "$salida"
  [ "$filas" -eq 0 ] && break
  ultimo=$ultimo_nuevo
  total=$((total + filas))
  echo "$(date +%T) lote de $filas filas, hasta id $ultimo (total $total)"
  sleep "$PAUSA"
done
echo "Terminado. Filas actualizadas: $total. Pendientes: $(pendientes)"
