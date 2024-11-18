/*
  Warnings:

  - You are about to drop the column `userId` on the `StripeCustomer` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[clerkId]` on the table `StripeCustomer` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `clerkId` to the `StripeCustomer` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "StripeCustomer" DROP CONSTRAINT "StripeCustomer_userId_fkey";

-- DropIndex
DROP INDEX "StripeCustomer_userId_key";

-- AlterTable
ALTER TABLE "StripeCustomer" DROP COLUMN "userId",
ADD COLUMN     "clerkId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "StripeCustomer_clerkId_key" ON "StripeCustomer"("clerkId");

-- AddForeignKey
ALTER TABLE "StripeCustomer" ADD CONSTRAINT "StripeCustomer_clerkId_fkey" FOREIGN KEY ("clerkId") REFERENCES "User"("clerkId") ON DELETE CASCADE ON UPDATE CASCADE;
