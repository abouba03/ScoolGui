// /app/api/examens/[examId]/matieres/[matiereId]/evaluations/[evaluationId]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Récupérer une évaluation spécifique
export async function GET(
    req: Request,
    { params }: { params: { examId: string; matiereId: string; evaluationId: string } }
) {
    try {
        const { evaluationId } = params;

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
    } catch (error) {
        console.error("Erreur lors de la récupération de l'évaluation :", error);
        return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
    }
}

// Modifier une évaluation existante
export async function PUT(
  req: Request,
  { params }: { params: { examId: string; matiereId: string; evaluationId: string } }
) {
  try {
      const { evaluationId, matiereId } = params;
      const { title, description, duration, questions } = await req.json();

      if (!title || !duration || !Array.isArray(questions)) {
          return NextResponse.json({ error: "Données invalides." }, { status: 400 });
      }

      // 🔹 Mise à jour de l'évaluation
      await prisma.evaluation.update({
          where: { id: evaluationId },
          data: {
              nom: title,
              description,
              duree: duration,
              exercices: {
                  deleteMany: {}, // Supprimer les exercices existants
                  create: questions.map((q: any) => ({
                      texte: q.text,
                      type: q.type,
                      points: q.points,
                      isTrue: q.type === "TRUE_FALSE" ? q.isTrue : null,
                      matiere: { connect: { id: matiereId } },
                      options: q.type === "QCM" && q.options
                          ? {
                                create: q.options.map((opt: any) => ({
                                    texte: opt.text,
                                    isCorrect: opt.isCorrect,
                                })),
                            }
                          : undefined,
                  })),
              },
          },
      });

      // 🔹 Récupérer l'évaluation mise à jour avec les questions
      const updatedEvaluation = await prisma.evaluation.findUnique({
          where: { id: evaluationId },
          include: { exercices: { include: { options: true } } }, // ✅ Inclure toutes les questions
      });

      console.log("✅ Réponse API après mise à jour :", updatedEvaluation);

      return NextResponse.json(updatedEvaluation, { status: 200 });

  } catch (error) {
      console.error("❌ Erreur lors de la mise à jour :", error);
      return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}


// Supprimer une évaluation
export async function DELETE(
    req: Request,
    { params }: { params: { evaluationId: string } }
) {
    try {
        const { evaluationId } = params;

        const evaluationExists = await prisma.evaluation.findUnique({
            where: { id: evaluationId },
        });

        if (!evaluationExists) {
            return NextResponse.json({ error: "Évaluation non trouvée." }, { status: 404 });
        }

        await prisma.evaluation.delete({
            where: { id: evaluationId },
        });

        return NextResponse.json({ message: "Évaluation supprimée avec succès." });
    } catch (error) {
        console.error("Erreur lors de la suppression de l'évaluation :", error);
        return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
    }
}

// Créer une nouvelle évaluation
export async function POST(
  req: Request,
  { params }: { params: { examId: string; matiereId: string } }
) {
  try {
      const { examId, matiereId } = params;
      const { title, description, duration, questions } = await req.json();

      if (!title || !duration || !Array.isArray(questions)) {
          return NextResponse.json({ error: "Données invalides." }, { status: 400 });
      }

      // 🔹 Création de l'évaluation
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
                      isTrue: q.type === "TRUE_FALSE" ? q.isTrue : null,
                      matiere: { connect: { id: matiereId } },
                      options: q.type === "QCM" && q.options
                          ? {
                                create: q.options.map((opt: any) => ({
                                    texte: opt.text,
                                    isCorrect: opt.isCorrect,
                                })),
                            }
                          : undefined,
                  })),
              },
          },
      });

      // 🔹 Récupérer l'évaluation créée avec les questions
      const createdEvaluation = await prisma.evaluation.findFirst({
          where: { nom: title, matiereId },
          include: { exercices: { include: { options: true } } }, // ✅ Inclure toutes les questions
      });

      console.log("✅ Réponse API après création :", createdEvaluation);

      return NextResponse.json(createdEvaluation, { status: 201 });

  } catch (error) {
      console.error("❌ Erreur lors de la création :", error);
      return NextResponse.json({ error: "Erreur interne du serveur." }, { status: 500 });
  }
}
