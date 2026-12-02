import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";
import { gradeTextAnswer } from "@/lib/actions/grade-text-answer";
import { CHALLENGE_DURATION_SECONDS } from "@/lib/challenge-timer";
import { calculateChallengePoints } from "@/lib/challenge-scoring";

export async function POST(req: Request, { params }: { params: { id: string; challengeId: string } }) {
  const classroomId = params.id;
  const challengeId = params.challengeId;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const formData = await req.formData();
  const timedOut = formData.get("timedOut") === "true";
  const answers: { [questionId: string]: string } = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("question_") && typeof value === "string") {
      const questionId = key.replace("question_", "");
      answers[questionId] = value;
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

  const session = await prisma.challengeSession.findUnique({
    where: {
      userId_challengeId: {
        userId: user.id,
        challengeId,
      },
    },
    select: { startedAt: true },
  });

  if (!session) {
    return NextResponse.json({ error: "Veuillez démarrer le défi avant de répondre." }, { status: 409 });
  }

  const deadline = session.startedAt.getTime() + CHALLENGE_DURATION_SECONDS * 1000;
  const timeExpired = Date.now() >= deadline;
  const unanswered = challenge.questions.filter((q) => !answers[q.id]?.trim());
  if (unanswered.length > 0 && !timeExpired) {
    if (timedOut) {
      return NextResponse.json(
        { error: "Le temps est presque écoulé. Réessayez dans un instant." },
        { status: 425 }
      );
    }

    return NextResponse.json(
      { error: "Merci de répondre à toutes les questions avant de valider." },
      { status: 400 }
    );
  }

  let score = 0;
  const answerRecords = [];
  const submittedAt = Date.now();
  for (const q of challenge.questions) {
    const userAnswer = answers[q.id] ?? "";
    let correct = false;
    if (userAnswer.trim() && q.type === "texte") {
      correct = await gradeTextAnswer(q.text, q.answer, userAnswer);
    } else if (userAnswer.trim()) {
      correct = userAnswer === q.answer;
    }
    if (correct) score++;
    answerRecords.push({
      questionId: q.id,
      answer: userAnswer ?? "",
      isCorrect: correct,
    });
  }

  const remainingSeconds = Math.max(
    0,
    Math.floor((deadline - submittedAt) / 1000)
  );
  const points = calculateChallengePoints({
    correctAnswers: score,
    totalQuestions: challenge.questions.length,
    remainingSeconds,
    durationSeconds: CHALLENGE_DURATION_SECONDS,
  });

  await prisma.challengeAttempt.create({
    data: {
      userId: user.id,
      challengeId,
      score,
      points: points.totalPoints,
      accuracyBonus: points.accuracyBonus,
      timeBonus: points.timeBonus,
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