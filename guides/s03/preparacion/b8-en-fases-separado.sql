-- La validación en su propia migración: así no comparte transacción con NOT VALID.
SET lock_timeout = '2s';
SET statement_timeout = '5min';
ALTER TABLE "tasks" VALIDATE CONSTRAINT tasks_due_at_con_due_date;
