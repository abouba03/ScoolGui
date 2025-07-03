-- DropForeignKey
ALTER TABLE "VirtualClassroom" DROP CONSTRAINT "VirtualClassroom_adminId_fkey";

-- AlterTable
ALTER TABLE "VirtualClassroom" ALTER COLUMN "adminId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "VirtualClassroom" ADD CONSTRAINT "VirtualClassroom_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
