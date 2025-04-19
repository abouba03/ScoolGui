/*
  Warnings:

  - You are about to drop the column `isError` on the `ChatMessage` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ChatMessage" DROP COLUMN "isError";

-- CreateIndex
CREATE INDEX "ChatConversation_clerkId_idx" ON "ChatConversation"("clerkId");
