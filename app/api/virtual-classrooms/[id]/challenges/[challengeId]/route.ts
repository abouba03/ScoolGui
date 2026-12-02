import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";
import { CHALLENGE_DURATION_SECONDS } from "@/lib/challenge-timer";

export async function GET(
  _req: Request,
  { params }: { params: { id: string; challengeId: string } }
) {
  const classroomId = params.id;
  const challengeId = params.challengeId;
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId, classroomId },
    select: {
      id: true,
      title: true,
      description: true,
      questions: {
        select: {
          id: true,
          text: true,
          type: true,
          options: true,
        },
      },
    },
  });

  if (!challenge) {
    return NextResponse.json({ error: "Challenge introuvable" }, { status: 404 });
  }

  const session = await prisma.challengeSession.upsert({
    where: {
      userId_challengeId: {
        userId: user.id,
        challengeId,
      },
    },
    create: {
      userId: user.id,
      challengeId,
    },
    update: {},
    select: { startedAt: true },
  });

  return NextResponse.json({
    challenge,
    session: {
      startedAt: session.startedAt,
      durationSeconds: CHALLENGE_DURATION_SECONDS,
    },
    serverNow: Date.now(),
  });
}