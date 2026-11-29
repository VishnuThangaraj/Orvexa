-- AlterTable
ALTER TABLE "calendar_tasks" ADD COLUMN     "priority" VARCHAR(20) NOT NULL DEFAULT 'MEDIUM';

-- CreateIndex
CREATE INDEX "calendar_tasks_user_id_is_completed_due_date_idx" ON "calendar_tasks"("user_id", "is_completed", "due_date");
