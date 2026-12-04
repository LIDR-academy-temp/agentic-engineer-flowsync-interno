-- Datos de prueba con resultado conocido (bloques 1, 4 y 5). Fechas relativas al
-- día en que se carga. Correos de ejemplo; estas cuentas no pueden iniciar sesión.
--
-- Vencidas por responsable (no hechas, fecha anterior a hoy):
--   Ana 3 · Bruno 1 · Carla 0 (solo hechas) · Diego 0 (sin tareas) · Elena 0 (hoy y futura)
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO users (full_name, email, password, created_at) VALUES
  ('Ana Ruiz',   'ana@example.com',   'sin-acceso', now()),
  ('Bruno Gil',  'bruno@example.com', 'sin-acceso', now()),
  ('Carla Sanz', 'carla@example.com', 'sin-acceso', now()),
  ('Diego Mora', 'diego@example.com', 'sin-acceso', now()),
  ('Elena Vidal','elena@example.com', 'sin-acceso', now());

INSERT INTO tasks (title, status, assignee_id, due_date, created_at)
SELECT d.title, d.status, u.id, CURRENT_DATE + d.dias, now() - interval '30 days'
FROM (VALUES
  ('ana@example.com',   '[prueba] Cerrar el presupuesto',  'pending',     -10),
  ('ana@example.com',   '[prueba] Revisar el contrato',    'in_progress',  -3),
  ('ana@example.com',   '[prueba] Enviar el acta',         'pending',      -1),
  ('ana@example.com',   '[prueba] Publicar el informe',    'done',         -5),
  ('ana@example.com',   '[prueba] Preparar la demo',       'pending',       0),
  ('ana@example.com',   '[prueba] Ordenar el backlog',     'pending',    NULL),
  ('bruno@example.com', '[prueba] Actualizar el manual',   'in_progress',  -2),
  ('bruno@example.com', '[prueba] Planificar el trimestre','pending',       7),
  ('bruno@example.com', '[prueba] Migrar la hoja',         'done',        -20),
  ('carla@example.com', '[prueba] Cerrar incidencias',     'done',         -4),
  ('carla@example.com', '[prueba] Archivar correos',       'done',       NULL),
  ('elena@example.com', '[prueba] Llamar al proveedor',    'pending',       0),
  ('elena@example.com', '[prueba] Revisar métricas',       'pending',       1)
) AS d(email, title, status, dias)
JOIN users u ON u.email = d.email;
COMMIT;
