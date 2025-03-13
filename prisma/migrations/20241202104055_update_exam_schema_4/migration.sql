/*
  Warnings:

  - Added the required column `classe` to the `Examen` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "TypeExamen" ADD VALUE 'STANDART';

-- AlterTable
ALTER TABLE "Examen" ADD COLUMN     "classe" TEXT NOT NULL;
