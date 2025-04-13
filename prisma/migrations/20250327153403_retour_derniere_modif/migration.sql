/*
  Warnings:

  - You are about to drop the column `imagePublicId` on the `Course` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `Course` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Course" DROP COLUMN "imagePublicId",
DROP COLUMN "price",
ADD COLUMN     "imageUrl" TEXT;
