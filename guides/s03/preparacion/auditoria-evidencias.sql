-- Evidencia 1: claves foráneas sin un índice que empiece por su columna.
SELECT c.conrelid::regclass AS tabla, a.attname AS columna,
       EXISTS (SELECT 1 FROM pg_index i
               WHERE i.indrelid = c.conrelid AND i.indkey[0] = c.conkey[1]) AS tiene_indice
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
WHERE c.contype = 'f'
ORDER BY 1;

-- Evidencia 2: restricciones de la tabla tasks (no hay ningún CHECK sobre status).
SELECT conname, contype, pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE conrelid = 'tasks'::regclass
ORDER BY contype, conname;
