/*
  Warnings:

  - You are about to drop the column `clerkId` on the `UserReponse` table. All the data in the column will be lost.
  - Made the column `evaluationId` on table `UserReponse` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_evaluationId_fkey";

-- AlterTable
ALTER TABLE "UserReponse" DROP COLUMN "clerkId",
ALTER COLUMN "evaluationId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "UserReponse_evaluationId_idx" ON "UserReponse"("evaluationId");

-- CreateIndex
CREATE INDEX "UserReponse_userEvaluationId_idx" ON "UserReponse"("userEvaluationId");

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "Evaluation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
