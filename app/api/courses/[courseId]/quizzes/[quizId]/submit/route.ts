//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\quizzes\[quizId]\submit\route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { quizId: string } }) {
  try {
    const { clerkId, questions } = await req.json();

    // Trouvez l'utilisateur via clerkId
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: params.quizId },
      include: {
        questions: {
          include: { answers: true },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz introuvable." }, { status: 404 });
    }

    // Calcul du score
    let userScore = 0;
    let maxScore = 0;

    for (const question of quiz.questions) {
      maxScore += question.points;
      const userAnswer = questions.find((q: { id: string; selectedAnswerId: string }) => q.id === question.id)?.selectedAnswerId;
      const correctAnswer = question.answers.find((a: { id: string; isCorrect: boolean }) => a.isCorrect)?.id;

      if (userAnswer && userAnswer === correctAnswer) {
        userScore += question.points;
      }
    }

    console.log("Total des points obtenus :", userScore);
    console.log("Total des points disponibles :", maxScore);

    // Vérifiez si un résultat existe déjà pour cet utilisateur et ce quiz
    const existingResult = await prisma.userQuizResult.findFirst({
      where: {
        clerkId,
        quizId: params.quizId,
      },
    });

    if (existingResult) {
      // Mettre à jour le résultat existant
      const updatedResult = await prisma.userQuizResult.update({
        where: { id: existingResult.id },
        data: {
          score: userScore, // Points obtenus
          maxScore, // Points totaux
        },
      });

      return NextResponse.json(updatedResult);
    } else {
      // Créer un nouveau résultat
      const newResult = await prisma.userQuizResult.create({
        data: {
          userId: user.id, // ID de l'utilisateur
          clerkId, // Gardez trace du `clerkId`
          quizId: params.quizId,
          score: userScore,
          maxScore,
        },
      });

      return NextResponse.json(newResult);
    }
  } catch (error) {
    console.error("Erreur API :", error);
    return NextResponse.json({ error: "Erreur lors de la soumission du quiz." }, { status: 500 });
  }
}
