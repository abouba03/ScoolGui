// app/api/courses/[courseId]/quizzes/[quizId]/result/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: { params: { courseId: string, quizId: string } }) {
  const { courseId, quizId } = params;
  
  try {
    const result = await prisma.userQuizResult.findFirst({
      where: {
        quizId,
      },
      orderBy: {
        createAt: 'desc', // Assurez-vous de récupérer le dernier résultat
      },
    });

    if (!result) {
      return NextResponse.json({ message: 'Result not found' }, { status: 404 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Error fetching quiz result:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
