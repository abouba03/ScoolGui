// app/api/courses/[courseId]/quizzes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: { params: { courseId: string } }) {
  const { courseId } = params;

  if (!courseId) {
    return NextResponse.json({ message: 'Invalid courseId' }, { status: 400 });
  }

  try {
    const quizzes = await prisma.quiz.findMany({
      where: {
        courseId,
      },
    });

    return NextResponse.json(quizzes, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { courseId: string } }) {
  const { courseId } = params;
  const { title, description, questions } = await req.json();

  if (!courseId) {
    return NextResponse.json({ message: 'Invalid courseId' }, { status: 400 });
  }

  try {
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        courseId,
        questions: {
          create: questions.map((question: any) => ({
            text: question.text,
            answers: {
              create: question.options.map((option: any) => ({
                text: option.text,
                isCorrect: option.isCorrect,
              })),
            },
          })),
        },
      },
    });

    return NextResponse.json(quiz, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
