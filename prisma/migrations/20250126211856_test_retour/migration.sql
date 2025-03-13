/*
  Warnings:

  - You are about to drop the column `commentaire` on the `UserReponse` table. All the data in the column will be lost.
  - You are about to drop the column `note` on the `UserReponse` table. All the data in the column will be lost.
  - You are about to drop the column `userEvaluationId` on the `UserReponse` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_userEvaluationId_fkey";

-- AlterTable
ALTER TABLE "UserReponse" DROP COLUMN "commentaire",
DROP COLUMN "note",
DROP COLUMN "userEvaluationId";
