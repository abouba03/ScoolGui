import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";
import { gradeTextAnswer } from "@/lib/actions/grade-text-answer";

export async function POST(req: Request, { params }: { params: { id: string; challengeId: string } }) {
  const classroomId = params.id;
  const challengeId = params.challengeId;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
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

  const existingAttempt = await prisma.challengeAttempt.findFirst({
    where: { challengeId, userId: user.id },
    select: { id: true },
  });

  if (existingAttempt) {
    return NextResponse.json({ error: "Vous avez déjà tenté ce défi." }, { status: 409 });
  }

  // Every question must be answered before a submission is accepted
  const unanswered = challenge.questions.filter((q) => !answers[q.id]?.trim());
  if (unanswered.length > 0) {
    return NextResponse.json(
      { error: "Merci de répondre à toutes les questions avant de valider." },
      { status: 400 }
    );
  }

  let score = 0;
  const answerRecords = [];
  for (const q of challenge.questions) {
    const userAnswer = answers[q.id];
    let correct = false;
    if (q.type === "texte") {
      correct = await gradeTextAnswer(q.text, q.answer, userAnswer);
    } else {
      correct = userAnswer === q.answer;
    }
    if (correct) score++;
    answerRecords.push({
      questionId: q.id,
      answer: userAnswer ?? "",
      isCorrect: correct,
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

  return NextResponse.json({
    success: true,
    redirectTo: `/classes-virtuelles/${classroomId}/challenges/${challengeId}/resultat`,
  });
}