-- AlterTable
ALTER TABLE "VirtualClassroomExercise" ADD COLUMN     "courseId" TEXT;

-- AddForeignKey
ALTER TABLE "VirtualClassroomExercise" ADD CONSTRAINT "VirtualClassroomExercise_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "VirtualCourse"("id") ON DELETE SET NULL ON UPDATE CASCADE;
