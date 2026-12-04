-- Para enseñar qué deja una creación concurrente que falla: un índice único
-- sobre una columna con repetidos. Termina con error a propósito.
CREATE UNIQUE INDEX CONCURRENTLY tasks_demo_invalido ON tasks (assignee_id);
SELECT indexrelid::regclass AS indice, indisvalid FROM pg_index WHERE NOT indisvalid;
DROP INDEX CONCURRENTLY tasks_demo_invalido;
