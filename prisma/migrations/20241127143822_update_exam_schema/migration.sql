-- CreateEnum
CREATE TYPE "TypeExamen" AS ENUM ('CEP', 'BEPC', 'BAC');

-- CreateEnum
CREATE TYPE "TypeQuestion" AS ENUM ('QCM', 'REPONSE_COURTE', 'DISSERTATION');

-- CreateTable
CREATE TABLE "Examen" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "type" "TypeExamen" NOT NULL,
    "options" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Examen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Matiere" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "examenId" TEXT NOT NULL,
    "duree" INTEGER NOT NULL,

    CONSTRAINT "Matiere_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamenQuestion" (
    "id" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "type" "TypeQuestion" NOT NULL,
    "options" TEXT[],
    "reponseCorrecte" TEXT,
    "matiereId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamenQuestion_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Matiere" ADD CONSTRAINT "Matiere_examenId_fkey" FOREIGN KEY ("examenId") REFERENCES "Examen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamenQuestion" ADD CONSTRAINT "ExamenQuestion_matiereId_fkey" FOREIGN KEY ("matiereId") REFERENCES "Matiere"("id") ON DELETE CASCADE ON UPDATE CASCADE;
