-- La base pasa a exigirlo. NOT VALID evita revisar la tabla mientras se tiene el
-- bloqueo fuerte; VALIDATE la revisa después sin parar lecturas ni escrituras.
-- En el repo serían dos migraciones: en la misma transacción se pierde la ventaja.
\timing on
ALTER TABLE tasks ADD CONSTRAINT tasks_due_at_con_due_date
  CHECK (due_date IS NULL OR due_at IS NOT NULL) NOT VALID;
ALTER TABLE tasks VALIDATE CONSTRAINT tasks_due_at_con_due_date;
