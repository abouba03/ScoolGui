-- CreateEnum
CREATE TYPE "PaymentProofStatus" AS ENUM ('PENDING', 'VALIDATED', 'REJECTED');

-- CreateTable
CREATE TABLE "PaymentProof" (
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "proofUrl" TEXT NOT NULL,
    "status" "PaymentProofStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validatedAt" TIMESTAMP(3),

    CONSTRAINT "PaymentProof_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PaymentProof" ADD CONSTRAINT "PaymentProof_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "VirtualClassroomEnrollment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
