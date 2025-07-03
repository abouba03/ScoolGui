import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function POST(req: Request, { params }: { params: { id: string; challengeId: string } }) {
  const classroomId = params.id;
  const challengeId = params.challengeId;
  const user = await getCurrentUser();
  if (!user) {
    // Remplace "/login" par une URL absolue si besoin
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const formData = await req.formData();
  const answers: { [questionId: string]: string } = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("question_")) {
      const questionId = key.replace("question_", "");
      answers[questionId] = value as string;
    }
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId, classroomId },
    include: { questions: true },
  });

  if (!challenge) {
    return NextResponse.json({ error: "Challenge introuvable" }, { status: 404 });
  }

  let score = 0;
  const answerRecords = [];
  for (const q of challenge.questions) {
    const userAnswer = answers[q.id];
    let correct = false;
    if (q.type === "texte") {
      correct = userAnswer?.trim().toLowerCase() === q.answer?.trim().toLowerCase();
    } else {
      correct = userAnswer === q.answer;
    }
    if (correct) score++;
    answerRecords.push({
      questionId: q.id,
      answer: userAnswer ?? "",
    });
  }

  await prisma.challengeAttempt.create({
    data: {
      userId: user.id,
      challengeId,
      score,
      answers: {
        create: answerRecords,
      },
    },
  });

  // Correction ici : URL absolue
  const resultUrl = new URL(
    `/classes-virtuelles/${classroomId}/challenges/${challengeId}/resultat`,
    req.url
  );
  return NextResponse.redirect(resultUrl);
}