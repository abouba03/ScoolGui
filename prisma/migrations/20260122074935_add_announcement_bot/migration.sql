-- DropIndex
DROP INDEX "_CourseClasses_AB_unique";

-- AlterTable
ALTER TABLE "_CourseClasses" ADD CONSTRAINT "_CourseClasses_AB_pkey" PRIMARY KEY ("A", "B");

-- CreateTable
CREATE TABLE "BotPayment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "receiptUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validatedAt" TIMESTAMP(3),
    "validatedBy" TEXT,

    CONSTRAINT "BotPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcement_bot" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "imageUrl" TEXT,
    "targetType" TEXT NOT NULL,
    "targetIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "totalRecipients" INTEGER NOT NULL DEFAULT 0,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "scheduledFor" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,

    CONSTRAINT "announcement_bot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BotPayment_classroomId_idx" ON "BotPayment"("classroomId");

-- CreateIndex
CREATE INDEX "BotPayment_status_idx" ON "BotPayment"("status");

-- CreateIndex
CREATE INDEX "BotPayment_userId_idx" ON "BotPayment"("userId");

-- CreateIndex
CREATE INDEX "announcement_bot_createdBy_idx" ON "announcement_bot"("createdBy");

-- CreateIndex
CREATE INDEX "announcement_bot_status_idx" ON "announcement_bot"("status");

-- AddForeignKey
ALTER TABLE "BotPayment" ADD CONSTRAINT "BotPayment_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "VirtualClassroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BotPayment" ADD CONSTRAINT "BotPayment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BotPayment" ADD CONSTRAINT "BotPayment_validatedBy_fkey" FOREIGN KEY ("validatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_bot" ADD CONSTRAINT "announcement_bot_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
