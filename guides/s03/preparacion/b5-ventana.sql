-- Para ampliar: la tarea vencida más antigua de cada responsable.
SELECT DISTINCT ON (t.assignee_id) u.full_name AS responsable, t.title, t.due_date
FROM tasks t
JOIN users u ON u.id = t.assignee_id
WHERE t.deleted_at IS NULL AND t.status <> 'done' AND t.due_date < CURRENT_DATE
ORDER BY t.assignee_id, t.due_date, t.id;
