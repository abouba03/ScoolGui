import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function GET(
  req: Request,
  { params }: { params: { id: string; challengeId: string } }
) {
  const classroomId = params.id;
  const challengeId = params.challengeId;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  // Vérifie si l'utilisateur a déjà tenté ce challenge
  const attempt = await prisma.challengeAttempt.findFirst({
    where: { challengeId, userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

  if (!attempt) {
    return NextResponse.json({ error: "Aucune tentative trouvée" }, { status: 404 });
  }

  return NextResponse.json({ attempt });
}