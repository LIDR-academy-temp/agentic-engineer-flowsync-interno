-- La migración del bloque 6, que va SIN transacción.
CREATE INDEX CONCURRENTLY tasks_open_assignee_due_date_idx
  ON tasks (assignee_id, due_date) INCLUDE (id)
  WHERE deleted_at IS NULL AND status <> 'done';
