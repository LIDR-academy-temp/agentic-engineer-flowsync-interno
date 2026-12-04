-- Rol de solo lectura para el agente (bloque 1). La contraseña llega por la
-- variable de entorno AGENTE_LECTURA_PASSWORD; no se escribe en ningún archivo.
\set ON_ERROR_STOP on
\getenv clave AGENTE_LECTURA_PASSWORD
SELECT coalesce(:'clave', '') = '' AS sin_clave \gset
\if :sin_clave
  DO $$ BEGIN RAISE EXCEPTION 'AGENTE_LECTURA_PASSWORD está vacía'; END $$;
\endif

CREATE ROLE agente_lectura LOGIN PASSWORD :'clave';
-- Lectura de todas las tablas, también de las que se creen después.
GRANT pg_read_all_data TO agente_lectura;
-- Red de seguridad, no candado: la propia conexión puede desactivarlo.
ALTER ROLE agente_lectura SET default_transaction_read_only = on;
-- Una consulta del agente no puede quedarse colgada.
ALTER ROLE agente_lectura SET statement_timeout = '5s';

\du agente_lectura
