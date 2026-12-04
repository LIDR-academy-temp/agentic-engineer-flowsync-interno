-- El cambio de tipo en un solo paso. NO se aplica: solo se analiza con Squawk.
ALTER TABLE "tasks" ALTER COLUMN "due_date" TYPE timestamptz
  USING (("due_date" + 1)::timestamp AT TIME ZONE 'Europe/Madrid');
ALTER TABLE "tasks" ADD CONSTRAINT tasks_due_date_futura CHECK ("due_date" > "created_at");
CREATE INDEX "tasks_due_date_idx" ON "tasks" ("due_date");
