SET lock_timeout = '2s';
SET statement_timeout = '5min';
CREATE INDEX CONCURRENTLY IF NOT EXISTS tasks_open_assignee_due_date_idx
  ON tasks (assignee_id, due_date) INCLUDE (id)
  WHERE deleted_at IS NULL AND status <> 'done';
