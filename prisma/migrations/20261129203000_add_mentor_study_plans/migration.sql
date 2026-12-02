CREATE TABLE "StudyPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StudyPlan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StudyPlanTask" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "dayOffset" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL DEFAULT 25,
    "resourceId" TEXT,
    "resourceTitle" TEXT,
    "resourceHref" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StudyPlanTask_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StudyPlan_userId_classroomId_createdAt_idx"
ON "StudyPlan"("userId", "classroomId", "createdAt");

CREATE UNIQUE INDEX "StudyPlanTask_planId_dayOffset_position_key"
ON "StudyPlanTask"("planId", "dayOffset", "position");

CREATE INDEX "StudyPlanTask_planId_dayOffset_idx"
ON "StudyPlanTask"("planId", "dayOffset");

ALTER TABLE "StudyPlan"
ADD CONSTRAINT "StudyPlan_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StudyPlan"
ADD CONSTRAINT "StudyPlan_classroomId_fkey"
FOREIGN KEY ("classroomId") REFERENCES "VirtualClassroom"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StudyPlanTask"
ADD CONSTRAINT "StudyPlanTask_planId_fkey"
FOREIGN KEY ("planId") REFERENCES "StudyPlan"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
