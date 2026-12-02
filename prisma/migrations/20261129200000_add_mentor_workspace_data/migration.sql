ALTER TABLE "ChatConversation"
ADD COLUMN "virtualClassroomId" TEXT;

ALTER TABLE "ChatMessage"
ADD COLUMN "metadata" JSONB;

CREATE INDEX "ChatConversation_clerkId_virtualClassroomId_updatedAt_idx"
ON "ChatConversation"("clerkId", "virtualClassroomId", "updatedAt");

ALTER TABLE "ChatConversation"
ADD CONSTRAINT "ChatConversation_virtualClassroomId_fkey"
FOREIGN KEY ("virtualClassroomId") REFERENCES "VirtualClassroom"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
