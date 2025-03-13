-- CreateTable
CREATE TABLE "Reponse" (
    "id" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "exerciceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reponse_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Reponse" ADD CONSTRAINT "Reponse_exerciceId_fkey" FOREIGN KEY ("exerciceId") REFERENCES "Exercice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
