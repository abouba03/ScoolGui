/*
  Warnings:

  - The values [MATH_PROBLEM] on the enum `ExerciceType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `createAt` on the `Exercice` table. All the data in the column will be lost.
  - You are about to drop the column `createAt` on the `Option` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ExerciceType_new" AS ENUM ('QCM', 'TRUE_FALSE', 'SHORT_ANSWER');
ALTER TABLE "Exercice" ALTER COLUMN "type" TYPE "ExerciceType_new" USING ("type"::text::"ExerciceType_new");
ALTER TYPE "ExerciceType" RENAME TO "ExerciceType_old";
ALTER TYPE "ExerciceType_new" RENAME TO "ExerciceType";
DROP TYPE "ExerciceType_old";
COMMIT;

-- AlterTable
ALTER TABLE "Exercice" DROP COLUMN "createAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "isTrue" BOOLEAN;

-- AlterTable
ALTER TABLE "Option" DROP COLUMN "createAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
