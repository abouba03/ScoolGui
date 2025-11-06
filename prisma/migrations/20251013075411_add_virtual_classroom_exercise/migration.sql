-- CreateTable
CREATE TABLE "VirtualClassroomExercise" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "instructions" TEXT,
    "points" INTEGER,
    "classroomId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VirtualClassroomExercise_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "VirtualClassroomExercise" ADD CONSTRAINT "VirtualClassroomExercise_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "VirtualClassroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;
