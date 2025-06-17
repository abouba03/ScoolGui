import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { id: string; challengeId: string } }
) {
  const classroomId = params.id;
  const challengeId = params.challengeId;

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId, classroomId },
    include: { questions: true },
  });

  if (!challenge) {
    return NextResponse.json({ error: "Challenge introuvable" }, { status: 404 });
  }

  return NextResponse.json({ challenge });
}