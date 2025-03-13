-- CreateEnum
CREATE TYPE "EvalStatus" AS ENUM ('EN_ATTENTE', 'EN_COURS', 'VALIDE');

-- CreateTable
CREATE TABLE "UserEvaluation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "evaluationId" TEXT NOT NULL,
    "status" "EvalStatus" NOT NULL DEFAULT 'EN_ATTENTE',
    "score" DOUBLE PRECISION,
    "commentaire" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserEvaluation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserEvaluation_userId_idx" ON "UserEvaluation"("userId");

-- CreateIndex
CREATE INDEX "UserEvaluation_evaluationId_idx" ON "UserEvaluation"("evaluationId");

-- AddForeignKey
ALTER TABLE "UserEvaluation" ADD CONSTRAINT "UserEvaluation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserEvaluation" ADD CONSTRAINT "UserEvaluation_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "Evaluation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
