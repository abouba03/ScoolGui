import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: NextRequest, { params }: { params: { courseId: string, quizId: string } }) {
  const { courseId, quizId } = params;
  const { questions, userId } = await req.json();

  if (!courseId || !quizId || !userId) {
    console.error('Paramètres invalides:', { courseId, quizId, userId });
    return NextResponse.json({ message: 'Invalid parameters' }, { status: 400 });
  }

  try {
    let score = 0;
    const correctAnswers = await prisma.question.findMany({
      where: { quizId },
      select: {
        id: true,
        answers: {
          where: { isCorrect: true },
          select: { id: true }
        }
      }
    });

    questions.forEach((question: any) => {
      const correctAnswer = correctAnswers.find((q) => q.id === question.id);
      if (correctAnswer && correctAnswer.answers.some((a) => a.id === question.selectedAnswerId)) {
        score += 1;
      }
    });

    const totalQuestions = correctAnswers.length;
    const finalScore = (score / totalQuestions) * 100;

    const userQuizResult = await prisma.userQuizResult.create({
      data: {
        userId,
        quizId,
        score: finalScore
      }
    });

    return NextResponse.json(userQuizResult, { status: 201 });
  } catch (error) {
    console.error('Erreur interne du serveur:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
