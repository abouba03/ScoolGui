/*
  Warnings:

  - Made the column `title` on table `ChatConversation` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "ChatConversation" ALTER COLUMN "title" SET NOT NULL;
