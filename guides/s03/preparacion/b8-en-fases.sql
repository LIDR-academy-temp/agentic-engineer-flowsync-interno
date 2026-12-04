-- La versión en fases, tal como se ha aplicado en clase. Sentencias de las
-- migraciones y del paso de validación.
SET lock_timeout = '2s';
SET statement_timeout = '5min';
ALTER TABLE "tasks" ADD COLUMN "due_at" timestamptz NULL;
ALTER TABLE "tasks" ADD CONSTRAINT tasks_due_at_con_due_date
  CHECK (due_date IS NULL OR due_at IS NOT NULL) NOT VALID;
ALTER TABLE "tasks" VALIDATE CONSTRAINT tasks_due_at_con_due_date;
