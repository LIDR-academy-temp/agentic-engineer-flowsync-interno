# 4. La fecha límite pasa a ser un instante: fin del día en Europe/Madrid

- **Estado:** Propuesto (lo decide producto)
- **Ámbito:** capability `tasks`, columnas `due_date` y `due_at`

## Contexto

`due_date` es un día sin hora, y el cambio `add-task-due-date` dejó «fechas con hora» fuera de
alcance: el vencimiento se decide contra el día de quien mira. Producto pide ahora un instante,
`due_at` (`timestamptz`). Las fechas que ya existen no tienen hora y hay que darles una.

## Opciones

1. Comienzo del día: una tarea vence antes de que empiece su fecha límite.
2. Fin del día en una zona fija (`Europe/Madrid`).
3. Fin del día en la zona de cada responsable: hoy no se guarda.

## Decisión

Opción 2. `due_at` es el instante en que termina el día de `due_date` en `Europe/Madrid`:
`(due_date + 1)::timestamp AT TIME ZONE 'Europe/Madrid'`. Una tarea no hecha está vencida cuando
`due_at <= now()`.

## Consecuencias

- Deja de cumplirse «el día de quien mira»: dos personas en husos distintos ven lo mismo. La spec de
  `tasks` tiene que enmendarse antes de leer de `due_at`.
- Mientras conviven las dos columnas, toda escritura rellena ambas.
- Contraer (eliminar `due_date`) no se puede deshacer sin restaurar una copia.
