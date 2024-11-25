//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\quizzes\[quizId]\route.ts

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: { quizId: string } }) {
  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id: params.quizId },
      include: {
        questions: {
          include: {
            answers: true,
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz introuvable." }, { status: 404 });
    }

    return NextResponse.json(quiz);
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la récupération du quiz." }, { status: 500 });
  }
}


export async function PATCH(req: Request, { params }: { params: { quizId: string } }) {
  try {
    const { title, description, questions } = await req.json();

    const updatedQuiz = await prisma.quiz.update({
      where: { id: params.quizId },
      data: {
        title,
        description,
        questions: {
          deleteMany: {}, // Supprime les anciennes questions pour éviter les conflits
          create: questions.map((q: any) => ({
            text: q.text,
            points: q.points,
            questionType: q.questionType,
            answers: {
              create: q.options?.map((opt: any) => ({
                text: opt.text,
                isCorrect: opt.isCorrect,
                feedback: opt.feedback,
              })),
            },
          })),
        },
      },
    });

    return NextResponse.json(updatedQuiz);
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la modification du quiz." }, { status: 500 });
  }
}


export async function DELETE(req: Request, { params }: { params: { quizId: string } }) {
  try {
    await prisma.quiz.delete({
      where: { id: params.quizId },
    });

    return NextResponse.json({ message: "Quiz supprimé avec succès." });
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la suppression du quiz." }, { status: 500 });
  }
}


export async function PUT(req: Request, { params }: { params: { courseId: string; quizId: string } }) {
  try {
    const { title, description, questions } = await req.json();

    // Vérifiez si le quiz existe
    const existingQuiz = await prisma.quiz.findUnique({
      where: { id: params.quizId },
    });

    if (!existingQuiz || existingQuiz.courseId !== params.courseId) {
      return NextResponse.json({ error: "Quiz introuvable pour ce cours." }, { status: 404 });
    }

    // Mettre à jour le quiz
    const updatedQuiz = await prisma.quiz.update({
      where: { id: params.quizId },
      data: {
        title,
        description,
        questions: {
          deleteMany: {}, // Supprime toutes les anciennes questions pour éviter les conflits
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

    return NextResponse.json(updatedQuiz);
  } catch (error) {
    console.error("Erreur lors de la mise à jour du quiz :", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour du quiz." }, { status: 500 });
  }
}
