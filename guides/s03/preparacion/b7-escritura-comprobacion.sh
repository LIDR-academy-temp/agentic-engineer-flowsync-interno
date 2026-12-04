#!/usr/bin/env bash
# Con la API en marcha, fija fechas límite (una en horario de invierno y otra de
# verano) y comprueba que due_at coincide con la expresión que usa el backfill.
#   uso: b7-escritura-comprobacion.sh [url-base-de-la-api]  (por defecto, el puerto 3333 local)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
API="${1:-localhost:${PORT:-3333}}/api/v1"
correo="clase$RANDOM$RANDOM@example.com"; clave=$(openssl rand -hex 12)
token=$(curl -sS "$API/auth/signup" -H 'Content-Type: application/json' \
  -d "{\"fullName\":null,\"email\":\"$correo\",\"password\":\"$clave\",\"passwordConfirmation\":\"$clave\"}" | jq -r .data.token)
for dia in 2027-01-15 2027-07-15; do
  id=$(curl -sS "$API/tasks" -H "Authorization: Bearer $token" -H 'Content-Type: application/json' \
    -d "{\"title\":\"[clase] doble escritura $dia\"}" | jq -r .data.id)
  curl -sS -X PUT "$API/tasks/$id/due-date" -H "Authorization: Bearer $token" -H 'Content-Type: application/json' \
    -d "{\"today\":\"$(date +%F)\",\"dueDate\":\"$dia\"}" | jq -c '.data | {id, dueDate}'
done
docker compose exec -T db psql -U flowsync -d flowsync -c "
  SELECT id, due_date, due_at AT TIME ZONE 'UTC' AS due_at_utc,
         due_at = (due_date + 1)::timestamp AT TIME ZONE 'Europe/Madrid' AS coincide
  FROM tasks WHERE title LIKE '[clase]%' ORDER BY id DESC LIMIT 2"
