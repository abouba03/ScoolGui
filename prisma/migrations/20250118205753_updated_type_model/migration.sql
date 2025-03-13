/*
  Warnings:

  - The values [SHORT_ANSWER] on the enum `ExerciceType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ExerciceType_new" AS ENUM ('QCM', 'TRUE_FALSE', 'AUDIO', 'FICHIER');
ALTER TABLE "Exercice" ALTER COLUMN "type" TYPE "ExerciceType_new" USING ("type"::text::"ExerciceType_new");
ALTER TYPE "ExerciceType" RENAME TO "ExerciceType_old";
ALTER TYPE "ExerciceType_new" RENAME TO "ExerciceType";
DROP TYPE "ExerciceType_old";
COMMIT;
