#!/usr/bin/env bash
# Convierte `node ace migration:run --dry-run` en SQL que Squawk pueda leer:
# se queda con lo que hay entre las cabeceras de cada migración y cierra cada
# sentencia con punto y coma. Sirve para sentencias sueltas separadas por una
# línea en blanco; no para SQL de varias líneas con líneas en blanco dentro.
#   node ace migration:run --dry-run --no-schema-generate | ./b8-dry-run-a-sql.sh | squawk ...
sed -E $'s/\x1b\\[[0-9;]*[A-Za-z]//g' | awk '
  function cierra() { if (s != "") { sub(/;[[:space:]]*$/, "", s); print s ";"; s = "" } }
  /^-+ END -+$/ { cierra(); dentro = 0; next }
  /^-+ .* -+$/  { dentro = 1; print "-- " $2; next }
  !dentro { next }
  /^[[:space:]]*$/ { cierra(); next }
  { s = (s == "" ? $0 : s "\n" $0) }
'
