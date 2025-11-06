import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";
import { Role } from "@/lib/types";

export async function POST(
  req: Request,
  { params }: { params: { id: string; exerciseId: string } }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.virtualClassroomExercise.delete({
    where: { id: params.exerciseId },
  });

  return NextResponse.json({ success: true });
}