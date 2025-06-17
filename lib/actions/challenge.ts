import { prisma } from "@/lib/db";

export async function getChallengesForClass(classroomId: string) {
  return prisma.challenge.findMany({
    where: { classroomId },
    orderBy: { createdAt: "desc" },
  });
}