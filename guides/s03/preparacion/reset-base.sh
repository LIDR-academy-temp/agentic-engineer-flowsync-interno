#!/usr/bin/env bash
# Recrea desde cero las bases del ensayo: borra el volumen, migra y carga los casos.
# Se lanza desde cualquier carpeta del repositorio de clase; este script puede
# estar fuera de él. Solo actúa sobre los contenedores de ese repositorio.
set -euo pipefail
MATERIAL="$(cd "$(dirname "$0")" && pwd)"
cd "$(git rev-parse --show-toplevel)"
docker compose down -v
make migrate
docker compose exec -T db psql -U flowsync -d flowsync -q < "$MATERIAL/semilla-casos.sql"
docker compose exec -T db psql -U flowsync -d flowsync -Atc 'SELECT count(*) AS tareas FROM tasks'
