import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

// Picks a random exercise the current user hasn't marked as resolved yet
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const excludeId = searchParams.get("exclude");

  const resolvedStatuses = await prisma.exerciseStatus.findMany({
    where: { userId: user.id, resolved: true },
    select: { exerciseId: true },
  });
  const resolvedIds = resolvedStatuses.map((s) => s.exerciseId);

  const candidates = await prisma.virtualClassroomExercise.findMany({
    where: {
      classroomId: params.id,
      id: { notIn: excludeId ? [...resolvedIds, excludeId] : resolvedIds },
    },
    select: { id: true },
  });

  if (candidates.length === 0) {
    return NextResponse.json({ exerciseId: null });
  }

  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return NextResponse.json({ exerciseId: pick.id });
}
