CREATE TABLE "ExerciseComment" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ExerciseComment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ExerciseCommentLike" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "commentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExerciseCommentLike_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ExerciseComment_exerciseId_createdAt_idx"
ON "ExerciseComment"("exerciseId", "createdAt");

CREATE INDEX "ExerciseComment_parentId_idx"
ON "ExerciseComment"("parentId");

CREATE UNIQUE INDEX "ExerciseCommentLike_userId_commentId_key"
ON "ExerciseCommentLike"("userId", "commentId");

CREATE INDEX "ExerciseCommentLike_commentId_idx"
ON "ExerciseCommentLike"("commentId");

ALTER TABLE "ExerciseComment"
ADD CONSTRAINT "ExerciseComment_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ExerciseComment"
ADD CONSTRAINT "ExerciseComment_exerciseId_fkey"
FOREIGN KEY ("exerciseId") REFERENCES "VirtualClassroomExercise"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ExerciseComment"
ADD CONSTRAINT "ExerciseComment_parentId_fkey"
FOREIGN KEY ("parentId") REFERENCES "ExerciseComment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ExerciseCommentLike"
ADD CONSTRAINT "ExerciseCommentLike_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ExerciseCommentLike"
ADD CONSTRAINT "ExerciseCommentLike_commentId_fkey"
FOREIGN KEY ("commentId") REFERENCES "ExerciseComment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
