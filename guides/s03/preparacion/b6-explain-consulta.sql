EXPLAIN ANALYZE
WITH vencidas AS (
  SELECT id, assignee_id, due_date
  FROM tasks
  WHERE deleted_at IS NULL
    AND status <> 'done'
    AND due_date < CURRENT_DATE
)
SELECT u.id, u.full_name AS responsable,
       COUNT(v.id) AS vencidas,
       MIN(v.due_date) AS la_mas_antigua
FROM users u
LEFT JOIN vencidas v ON v.assignee_id = u.id
GROUP BY u.id, u.full_name
ORDER BY vencidas DESC, u.id;
