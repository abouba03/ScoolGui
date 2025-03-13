/*
  Warnings:

  - You are about to drop the column `startedAt` on the `UserEvaluation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserEvaluation" DROP COLUMN "startedAt";

-- RenameForeignKey
ALTER TABLE "UserReponse" RENAME CONSTRAINT "UserReponse_evaluationId_fkey" TO "UserReponse_evaluationId_fk";

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_userEvaluation_fk" FOREIGN KEY ("evaluationId") REFERENCES "UserEvaluation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
