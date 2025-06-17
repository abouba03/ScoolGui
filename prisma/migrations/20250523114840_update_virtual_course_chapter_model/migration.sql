-- CreateTable
CREATE TABLE "VirtualCourseChapter" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "videoUrl" TEXT,
    "position" INTEGER NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isFree" BOOLEAN NOT NULL DEFAULT false,
    "displayType" "ChapterDisplayType" NOT NULL DEFAULT 'VIDEO',
    "slideContent" JSONB,
    "courseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VirtualCourseChapter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VirtualCourseChapter_courseId_idx" ON "VirtualCourseChapter"("courseId");

-- AddForeignKey
ALTER TABLE "VirtualCourseChapter" ADD CONSTRAINT "VirtualCourseChapter_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "VirtualCourse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
