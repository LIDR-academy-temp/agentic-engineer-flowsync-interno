-- Quién está bloqueado, por quién y desde cuándo. Solo lee.
SELECT a.pid, a.application_name AS aplicacion, a.state, a.wait_event_type, a.wait_event,
       pg_blocking_pids(a.pid) AS bloqueado_por,
       date_trunc('second', now() - a.xact_start) AS transaccion_abierta,
       left(regexp_replace(a.query, '\s+', ' ', 'g'), 70) AS consulta
FROM pg_stat_activity a
WHERE a.datname = current_database() AND a.pid <> pg_backend_pid() AND a.xact_start IS NOT NULL
ORDER BY a.xact_start;
