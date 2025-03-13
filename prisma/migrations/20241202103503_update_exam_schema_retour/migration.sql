/*
  Warnings:

  - You are about to drop the `ExamenQuestion` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "ExerciceType" AS ENUM ('QCM', 'SHORT_ANSWER', 'MATH_PROBLEM');

-- DropForeignKey
ALTER TABLE "ExamenQuestion" DROP CONSTRAINT "ExamenQuestion_matiereId_fkey";

-- DropTable
DROP TABLE "ExamenQuestion";

-- DropEnum
DROP TYPE "TypeQuestion";

-- CreateTable
CREATE TABLE "Exercice" (
    "id" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "type" "ExerciceType" NOT NULL,
    "matiereId" TEXT NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 1,
    "createAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Exercice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Option" (
    "id" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "exerciceId" TEXT NOT NULL,
    "createAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Option_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Exercice" ADD CONSTRAINT "Exercice_matiereId_fkey" FOREIGN KEY ("matiereId") REFERENCES "Matiere"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Option" ADD CONSTRAINT "Option_exerciceId_fkey" FOREIGN KEY ("exerciceId") REFERENCES "Exercice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
