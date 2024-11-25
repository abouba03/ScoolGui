//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\quizzes\route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { courseId: string } }) {
  try {
    const { title, description, questions } = await req.json();

    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        courseId: params.courseId,
        questions: {
          create: questions.map((q: any) => ({
            text: q.text,
            points: q.points,
            questionType: q.questionType,
            answers: {
              create: q.questionType === "multiple"
                ? q.options?.map((opt: any) => ({
                    text: opt.text,
                    isCorrect: opt.isCorrect,
                    feedback: opt.feedback,
                  }))
                : [
                    // Gérer le cas True/False
                    {
                      text: "Vrai",
                      isCorrect: q.isTrue === true,
                      feedback: q.isTrue === true ? "Bonne réponse" : "Faux",
                    },
                    {
                      text: "Faux",
                      isCorrect: q.isTrue === false,
                      feedback: q.isTrue === false ? "Bonne réponse" : "Faux",
                    },
                  ],
            },
          })),
        },
      },
    });
    

    return NextResponse.json(quiz);
  } catch (error) {
    console.error("Erreur API :", error); // Ajoutez ce log pour capturer les erreurs Prisma
    return NextResponse.json({ error: "Erreur lors de la création du quiz." }, { status: 500 });
  }
}

export async function GET(req: Request, { params }: { params: { courseId: string } }) {
  try {
    const quiz = await prisma.quiz.findFirst({
      where: { courseId: params.courseId },
      include: {
        questions: {
          include: { answers: true },
        },
      },
    });

    return NextResponse.json(quiz || null);
  } catch (error) {
    console.error("Erreur lors de la récupération du quiz :", error);
    return NextResponse.json({ error: "Erreur lors de la récupération du quiz." }, { status: 500 });
  }
}

