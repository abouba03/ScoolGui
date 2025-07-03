/*
  Warnings:

  - You are about to drop the column `icon` on the `Challenge` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Challenge" DROP COLUMN "icon",
ADD COLUMN     "expiresAt" TIMESTAMP(3);
