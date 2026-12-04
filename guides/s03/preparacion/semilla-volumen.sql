-- Datos de volumen (bloques 6, 7 y 8): 200 cuentas y 500 000 tareas, sin azar,
-- para que cada ensayo dé las mismas proporciones. Requiere la columna
-- `deleted_at` (bloque 4). Se carga una sola vez.
--
--   85 % hechas, 15 % abiertas · 70 % con fecha · 5 % en la papelera
\set ON_ERROR_STOP on
\timing on
BEGIN;
INSERT INTO users (full_name, email, password, created_at)
SELECT 'Volumen ' || g, 'volumen' || g || '@example.com', 'sin-acceso', now()
FROM generate_series(1, 200) AS g;

-- Cada reparto usa un hash con su propia sal: con módulos sobre el mismo contador
-- los repartos quedan correlacionados (ninguna tarea abierta con fecha).
INSERT INTO tasks (title, status, assignee_id, due_date, deleted_at, created_at, updated_at)
SELECT
  'Tarea de volumen ' || g,
  CASE WHEN h.estado < 85 THEN 'done' WHEN h.estado < 95 THEN 'pending' ELSE 'in_progress' END,
  u.primero + h.persona,
  CASE
    WHEN h.con_fecha >= 70 THEN NULL
    -- las hechas se reparten por los dos últimos años; las abiertas, alrededor de hoy
    WHEN h.estado < 85 THEN CURRENT_DATE - (h.dia % 720)::int
    ELSE CURRENT_DATE - 30 + (h.dia % 90)::int
  END,
  CASE WHEN h.papelera < 5 THEN now() - interval '1 day' END,
  now() - ((h.dia % 720) || ' days')::interval,
  now()
FROM generate_series(1, 500000) AS g
CROSS JOIN LATERAL (
  SELECT abs(hashint8(g::bigint * 10 + 1)::bigint) % 100  AS estado,
         abs(hashint8(g::bigint * 10 + 2)::bigint) % 200  AS persona,
         abs(hashint8(g::bigint * 10 + 3)::bigint) % 100  AS con_fecha,
         abs(hashint8(g::bigint * 10 + 4)::bigint) % 6480 AS dia,
         abs(hashint8(g::bigint * 10 + 5)::bigint) % 100  AS papelera
) AS h
CROSS JOIN (SELECT min(id) AS primero FROM users WHERE email LIKE 'volumen%') AS u;
COMMIT;
-- Estadísticas y mapa de visibilidad al día antes de mirar planes.
VACUUM (ANALYZE) users;
VACUUM (ANALYZE) tasks;
SELECT count(*) AS tareas, count(due_date) AS con_fecha, count(deleted_at) AS en_papelera,
       count(*) FILTER (WHERE status <> 'done' AND deleted_at IS NULL AND due_date < CURRENT_DATE) AS vencidas
FROM tasks;
