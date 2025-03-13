-- CreateTable
CREATE TABLE "UserReponse" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "exerciceId" TEXT NOT NULL,
    "texte" TEXT,
    "fichierUrl" TEXT,
    "isCorrect" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "evaluationId" TEXT,

    CONSTRAINT "UserReponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserReponse_userId_idx" ON "UserReponse"("userId");

-- CreateIndex
CREATE INDEX "UserReponse_exerciceId_idx" ON "UserReponse"("exerciceId");

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_exerciceId_fkey" FOREIGN KEY ("exerciceId") REFERENCES "Exercice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserReponse" ADD CONSTRAINT "UserReponse_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "Evaluation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
