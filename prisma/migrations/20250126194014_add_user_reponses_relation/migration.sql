-- DropForeignKey
ALTER TABLE "UserReponse" DROP CONSTRAINT "UserReponse_userEvaluation_fk";

-- AlterTable
ALTER TABLE "UserEvaluation" ADD COLUMN     "startedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "UserReponse" ADD COLUMN     "userEvaluationId" TEXT;

-- RenameForeignKey
ALTER TABLE "UserReponse" RENAME CONSTRAINT "UserReponse_evaluationId_fk" TO "UserReponse_evaluationId_fkey";

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_userEvaluationId_fkey" FOREIGN KEY ("userEvaluationId") REFERENCES "UserEvaluation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
