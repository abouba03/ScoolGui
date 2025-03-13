//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\examens\[examId]\matieres\[matiereId]\evaluations\route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
    req: Request,
    { params }: { params: { examId: string; matiereId: string; evaluationId?: string } }
) {
    try {
        const { examId, matiereId, evaluationId } = params;

        // Validation des paramètres
        if (!examId || !matiereId) {
            return NextResponse.json({ error: "Paramètres manquants." }, { status: 400 });
        }

        if (evaluationId) {
            const evaluation = await prisma.evaluation.findUnique({
                where: { id: evaluationId },
                include: {
                    exercices: {
                        include: { options: true },
                    },
                },
            });

            if (!evaluation) {
                return NextResponse.json({ error: "Évaluation introuvable." }, { status: 404 });
            }

            return NextResponse.json(evaluation);
        }

        const evaluations = await prisma.evaluation.findMany({
            where: { matiereId },
            include: {
                exercices: {
                    include: { options: true }, // Inclure les options dans les exercices
                },
            },
        });

        console.log("Évaluations récupérées :", JSON.stringify(evaluations, null, 2));
        return NextResponse.json(evaluations);
    } catch (error) {
        console.error("Erreur lors de la récupération des évaluations :", error);
        return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
    }
}

export async function POST(
    req: Request,
    { params }: { params: { examId: string; matiereId: string } }
) {
    try {
        const { examId, matiereId } = params;

        if (!examId || !matiereId) {
            return NextResponse.json({ error: "Les paramètres sont manquants." }, { status: 400 });
        }

        const body = await req.json();
        const { title, description, duration, questions } = body;

        if (!title || !duration || !Array.isArray(questions)) {
            return NextResponse.json({ error: "Données invalides." }, { status: 400 });
        }

        const newEvaluation = await prisma.evaluation.create({
            data: {
                nom: title,
                description,
                duree: duration,
                matiereId,
                exercices: {
                    create: questions.map((q: any) => ({
                        texte: q.text,
                        type: q.type,
                        points: q.points,
                        isTrue: q.type === "TRUE_FALSE" ? q.isTrue : undefined,
                        matiere: {
                            connect: { id: matiereId },
                        },
                        options:
                            q.type === "QCM" && q.options
                                ? {
                                      create: q.options.map((opt: any) => ({
                                          texte: opt.text,
                                          isCorrect: opt.isCorrect,
                                      })),
                                  }
                                : undefined, // Gérer uniquement pour QCM
                    })),
                },
            },
        });

        console.log("Nouvelle évaluation créée :", JSON.stringify(newEvaluation, null, 2));
        return NextResponse.json(newEvaluation, { status: 201 });
    } catch (error) {
        console.error("Erreur lors de la création de l'évaluation :", error);
        return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
    }
}
