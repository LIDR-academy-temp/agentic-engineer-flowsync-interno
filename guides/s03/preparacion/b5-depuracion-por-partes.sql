-- Paso 1. ¿Cuántos responsables hay? (5)
SELECT count(*) AS responsables FROM users;

-- Paso 2. Las filas antes de agrupar, con la condición que se está aplicando.
SELECT u.full_name, t.title, t.status, t.due_date, t.deleted_at IS NOT NULL AS en_papelera,
       t.due_date <= now() AS entra_con_now, t.due_date < CURRENT_DATE AS entra_con_hoy
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id
ORDER BY u.full_name, t.due_date;

-- Paso 3. La condición en el ON: vuelven todos, pero COUNT(*) cuenta 1 donde no hay tareas.
SELECT u.full_name, COUNT(*) AS con_asterisco, COUNT(t.id) AS con_columna
FROM users u
LEFT JOIN tasks t ON t.assignee_id = u.id AND t.due_date < CURRENT_DATE
     AND t.status <> 'done' AND t.deleted_at IS NULL
GROUP BY u.id, u.full_name
ORDER BY u.full_name;
