-- Manda una tarea vencida de Ana a la papelera: así el caso de prueba también
-- comprueba el filtro por deleted_at.
UPDATE tasks SET deleted_at = now() WHERE title = '[prueba] Cerrar el presupuesto';
