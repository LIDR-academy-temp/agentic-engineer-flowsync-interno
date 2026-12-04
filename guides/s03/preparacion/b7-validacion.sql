-- Las dos columnas tienen que contar lo mismo. Todo a cero para seguir adelante.
SELECT count(*) FILTER (WHERE due_date IS NOT NULL AND due_at IS NULL)  AS sin_rellenar,
       count(*) FILTER (WHERE due_date IS NULL AND due_at IS NOT NULL)  AS sobrantes,
       count(*) FILTER (WHERE due_at IS NOT NULL
         AND due_at IS DISTINCT FROM (due_date + 1)::timestamp AT TIME ZONE 'Europe/Madrid') AS distintas,
       count(*) FILTER (WHERE due_at IS NOT NULL) AS rellenas
FROM tasks;
