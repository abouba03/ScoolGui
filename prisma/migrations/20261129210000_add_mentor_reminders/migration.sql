CREATE TABLE "MentorReminder" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "studyPlanTaskId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "remindAt" TIMESTAMP(3) NOT NULL,
    "link" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "dismissedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MentorReminder_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MentorReminder_userId_classroomId_remindAt_idx"
ON "MentorReminder"("userId", "classroomId", "remindAt");

CREATE INDEX "MentorReminder_userId_remindAt_deliveredAt_idx"
ON "MentorReminder"("userId", "remindAt", "deliveredAt");

ALTER TABLE "MentorReminder"
ADD CONSTRAINT "MentorReminder_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MentorReminder"
ADD CONSTRAINT "MentorReminder_classroomId_fkey"
FOREIGN KEY ("classroomId") REFERENCES "VirtualClassroom"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MentorReminder"
ADD CONSTRAINT "MentorReminder_studyPlanTaskId_fkey"
FOREIGN KEY ("studyPlanTaskId") REFERENCES "StudyPlanTask"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
