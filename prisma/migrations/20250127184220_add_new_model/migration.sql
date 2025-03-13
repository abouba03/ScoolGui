/*
  Warnings:

  - You are about to drop the column `clerkId` on the `UserEvaluation` table. All the data in the column will be lost.
  - You are about to drop the `UserReponse` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_evaluationId_fkey";

-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_exerciceId_fkey";

-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_userEvaluationId_fkey";

-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_userId_fkey";

-- AlterTable
ALTER TABLE "UserEvaluation" DROP COLUMN "clerkId",
ADD COLUMN     "completedAt" TIMESTAMP(3);

-- DropTable
DROP TABLE "UserReponse";

-- CreateTable
CREATE TABLE "EvaluationReponse" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "evaluationId" TEXT NOT NULL,
    "exerciceId" TEXT NOT NULL,
    "userEvaluationId" TEXT,
    "texte" TEXT,
    "fichierUrl" TEXT,
    "isCorrect" BOOLEAN,
    "note" INTEGER,
    "commentaire" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvaluationReponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EvaluationReponse_userId_idx" ON "EvaluationReponse"("userId");

-- CreateIndex
CREATE INDEX "EvaluationReponse_evaluationId_idx" ON "EvaluationReponse"("evaluationId");

-- CreateIndex
CREATE INDEX "EvaluationReponse_exerciceId_idx" ON "EvaluationReponse"("exerciceId");

-- CreateIndex
CREATE INDEX "EvaluationReponse_userEvaluationId_idx" ON "EvaluationReponse"("userEvaluationId");

-- AddForeignKey
ALTER TABLE "EvaluationReponse" ADD CONSTRAINT "EvaluationReponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvaluationReponse" ADD CONSTRAINT "EvaluationReponse_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "Evaluation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvaluationReponse" ADD CONSTRAINT "EvaluationReponse_exerciceId_fkey" FOREIGN KEY ("exerciceId") REFERENCES "Exercice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvaluationReponse" ADD CONSTRAINT "EvaluationReponse_userEvaluationId_fkey" FOREIGN KEY ("userEvaluationId") REFERENCES "UserEvaluation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
