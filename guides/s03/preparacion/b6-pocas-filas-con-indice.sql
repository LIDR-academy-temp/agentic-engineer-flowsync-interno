-- La trampa de las pocas filas: con 13 tareas, ni creando el índice cambia el
-- plan. Todo ocurre dentro de una transacción que se deshace.
BEGIN;
CREATE INDEX probe_pocas_filas ON tasks (assignee_id, due_date) INCLUDE (id)
  WHERE deleted_at IS NULL AND status <> 'done';
ANALYZE tasks;
EXPLAIN ANALYZE
SELECT id, title, due_date
FROM tasks
WHERE assignee_id = (SELECT id FROM users WHERE email = 'ana@example.com')
  AND deleted_at IS NULL AND status <> 'done' AND due_date < CURRENT_DATE
ORDER BY due_date;
ROLLBACK;
