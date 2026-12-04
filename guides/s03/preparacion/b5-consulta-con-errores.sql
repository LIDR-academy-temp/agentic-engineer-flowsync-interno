-- Vencidas por responsable. Se ejecuta sin errores y los números están mal.
SELECT u.full_name AS responsable, COUNT(*) AS vencidas
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
WHERE t.due_date <= now() AND t.status <> 'done'
GROUP BY u.full_name
ORDER BY vencidas DESC, responsable;
