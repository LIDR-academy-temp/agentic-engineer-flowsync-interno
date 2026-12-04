-- database/migrations/1999999999999_zz_temporal_un_paso
ALTER TABLE "tasks" ALTER COLUMN "due_date" DROP DEFAULT;
ALTER TABLE "tasks" ALTER COLUMN "due_date" DROP NOT NULL;
ALTER TABLE "tasks" ALTER COLUMN "due_date" type timestamptz USING ("due_date"::timestamptz);
CREATE INDEX "tasks_due_date_index" ON "tasks" ("due_date");
