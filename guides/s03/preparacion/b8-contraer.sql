-- La fase de contraer. NO se aplica en clase.
SET lock_timeout = '2s';
SET statement_timeout = '5min';
ALTER TABLE "tasks" DROP COLUMN "due_date";
