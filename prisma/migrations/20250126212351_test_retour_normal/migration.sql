-- AlterTable
ALTER TABLE "UserReponse" ADD COLUMN     "commentaire" TEXT,
ADD COLUMN     "note" INTEGER,
ADD COLUMN     "userEvaluationId" TEXT;

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_userEvaluationId_fkey" FOREIGN KEY ("userEvaluationId") REFERENCES "UserEvaluation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
