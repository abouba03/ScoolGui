/*
  Warnings:

  - You are about to drop the column `userId` on the `UserProgress` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserProgress" DROP COLUMN "userId",
ALTER COLUMN "clerkId" DROP DEFAULT;
