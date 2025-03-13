/*
  Warnings:

  - Added the required column `clerkId` to the `UserEvaluation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `clerkId` to the `UserReponse` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserEvaluation" ADD COLUMN     "clerkId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "UserReponse" ADD COLUMN     "clerkId" TEXT NOT NULL;
