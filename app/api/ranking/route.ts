// app/api/ranking/route.ts
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type"); // exam | quiz | all (or null)

    // Pondération : examen = 1, quiz = 0.5
    const weightExam = 1;
    const weightQuiz = 0.5;

    const examResults = await prisma.userEvaluation.findMany({
      where: { score: { not: null } },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            academicLevel: true,
            image: true,
          },
        },
      },
    });

    const quizResults = await prisma.userQuizResult.findMany({
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            academicLevel: true,
            image: true,
          },
        },
      },
    });

    type UserScoreData = {
      id: string;
      name: string;
      class: string;
      avatar: string;
      examScores: number[];
      quizScores: number[];
    };

    const userScores: Record<string, UserScoreData> = {};

    // Regrouper les scores d'examens
    for (const entry of examResults) {
      const u = entry.user;
      if (!userScores[u.id]) {
        userScores[u.id] = {
          id: u.id,
          name: `${u.firstName ?? "Inconnu"} ${u.lastName ?? ""}`,
          class: u.academicLevel || "inconnu",
          avatar: u.image || "/default-avatar.png",
          examScores: [],
          quizScores: [],
        };
      }
      userScores[u.id].examScores.push(entry.score ?? 0);
    }

    // Regrouper les scores de quiz
    for (const entry of quizResults) {
      const u = entry.user;
      if (!userScores[u.id]) {
        userScores[u.id] = {
          id: u.id,
          name: `${u.firstName ?? "Inconnu"} ${u.lastName ?? ""}`,
          class: u.academicLevel || "inconnu",
          avatar: u.image || "/default-avatar.png",
          examScores: [],
          quizScores: [],
        };
      }
      userScores[u.id].quizScores.push(entry.score);
    }

    const ranking = Object.values(userScores)
      .map((user) => {
        const exams = user.examScores;
        const quizzes = user.quizScores;

        const totalExam = exams.reduce((sum, s) => sum + s, 0);
        const totalQuiz = quizzes.reduce((sum, s) => sum + s, 0);

        const weightedTotal = totalExam * weightExam + totalQuiz * weightQuiz;
        const weightedCount = exams.length * weightExam + quizzes.length * weightQuiz;

        let relevantScores: number[] = [];
        if (type === "exam") relevantScores = exams;
        else if (type === "quiz") relevantScores = quizzes;
        else relevantScores = [...exams, ...quizzes];

        return {
          ...user,
          averageScore: relevantScores.length > 0
            ? (relevantScores.reduce((sum, s) => sum + s, 0) / relevantScores.length).toFixed(2)
            : "0.00",
          bestScore: relevantScores.length > 0
            ? Math.max(...relevantScores).toFixed(2)
            : "0.00",
          examsCompleted: exams.length,
          quizzesCompleted: quizzes.length,
          totalCompleted: exams.length + quizzes.length,
          weightedAverage: weightedCount > 0
            ? (weightedTotal / weightedCount).toFixed(2)
            : "0.00",
        };
      })
      .sort((a, b) => parseFloat(b.weightedAverage) - parseFloat(a.weightedAverage))
      .map((user, index) => ({
        rank: index + 1,
        ...user,
      }));

    return NextResponse.json(ranking);
  } catch (error) {
    console.error("❌ Erreur API Classement :", error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}
