-- CreateEnum
CREATE TYPE "ChapterDisplayType" AS ENUM ('VIDEO', 'SLIDES');

-- AlterTable
ALTER TABLE "Chapter" ADD COLUMN     "displayType" "ChapterDisplayType" NOT NULL DEFAULT 'VIDEO',
ADD COLUMN     "slideContent" JSONB;
