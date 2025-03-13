-- AlterTable
ALTER TABLE "UserEvaluation" ADD COLUMN     "examenId" TEXT;

-- CreateIndex
CREATE INDEX "UserEvaluation_examenId_idx" ON "UserEvaluation"("examenId");

-- AddForeignKey
ALTER TABLE "UserEvaluation" ADD CONSTRAINT "UserEvaluation_examenId_fkey" FOREIGN KEY ("examenId") REFERENCES "Examen"("id") ON DELETE CASCADE ON UPDATE CASCADE;
