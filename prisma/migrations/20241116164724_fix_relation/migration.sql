/*
  Warnings:

  - You are about to drop the column `createAt` on the `Purchase` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Purchase` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Purchase` table. All the data in the column will be lost.
  - Added the required column `clerkId` to the `Purchase` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Purchase" DROP CONSTRAINT "Purchase_userId_fkey";

-- DropIndex
DROP INDEX "Purchase_userId_courseId_key";

-- AlterTable
ALTER TABLE "Purchase" DROP COLUMN "createAt",
DROP COLUMN "updatedAt",
DROP COLUMN "userId",
ADD COLUMN     "clerkId" TEXT NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "Purchase_clerkId_idx" ON "Purchase"("clerkId");

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_clerkId_fkey" FOREIGN KEY ("clerkId") REFERENCES "User"("clerkId") ON DELETE CASCADE ON UPDATE CASCADE;
