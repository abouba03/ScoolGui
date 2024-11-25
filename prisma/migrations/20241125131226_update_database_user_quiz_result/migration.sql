/*
  Warnings:

  - Added the required column `clerkId` to the `UserQuizResult` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maxScore` to the `UserQuizResult` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserQuizResult" ADD COLUMN     "clerkId" TEXT NOT NULL,
ADD COLUMN     "maxScore" DOUBLE PRECISION NOT NULL;
