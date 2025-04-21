-- AlterTable
ALTER TABLE "Classe" ADD COLUMN     "courseId" TEXT;

-- CreateTable
CREATE TABLE "_CourseClasses" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_CourseClasses_AB_unique" ON "_CourseClasses"("A", "B");

-- CreateIndex
CREATE INDEX "_CourseClasses_B_index" ON "_CourseClasses"("B");

-- AddForeignKey
ALTER TABLE "Classe" ADD CONSTRAINT "Classe_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CourseClasses" ADD CONSTRAINT "_CourseClasses_A_fkey" FOREIGN KEY ("A") REFERENCES "Classe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CourseClasses" ADD CONSTRAINT "_CourseClasses_B_fkey" FOREIGN KEY ("B") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
