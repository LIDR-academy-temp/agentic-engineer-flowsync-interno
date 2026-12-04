-- Se pega en un psql interactivo y la transacción se deja SIN cerrar.
BEGIN;
UPDATE tasks SET title = title
WHERE id = (SELECT min(id) FROM tasks WHERE due_date IS NOT NULL AND due_at IS NULL);
-- ... y aquí no se escribe COMMIT ni ROLLBACK.
