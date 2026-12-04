-- Para ampliar: lo que más tiempo acumula según pg_stat_statements.
SELECT calls, round(total_exec_time::numeric, 1) AS total_ms, round(mean_exec_time::numeric, 1) AS media_ms,
       left(regexp_replace(query, '\s+', ' ', 'g'), 70) AS consulta
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;
