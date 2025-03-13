/*
  Warnings:

  - A unique constraint covering the columns `[clerkId,examenId]` on the table `Purchase` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Purchase" DROP CONSTRAINT "Purchase_courseId_fkey";

-- AlterTable
ALTER TABLE "Purchase" ADD COLUMN     "examenId" TEXT,
ALTER COLUMN "courseId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Purchase_clerkId_examenId_key" ON "Purchase"("clerkId", "examenId");

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_examenId_fkey" FOREIGN KEY ("examenId") REFERENCES "Examen"("id") ON DELETE SET NULL ON UPDATE CASCADE;
