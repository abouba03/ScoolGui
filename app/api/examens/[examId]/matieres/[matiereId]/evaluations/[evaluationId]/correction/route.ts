import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: { examId: string, matiereId: string, evaluationId: string } }) {
  try {
    const { examId, matiereId, evaluationId } = params;

    if (!evaluationId) {
      return NextResponse.json({ error: "ID de l'évaluation manquant" }, { status: 400 });
    }

    console.log(`🔍 Récupération de la correction pour l'évaluation ID: ${evaluationId}`);

    // 🔹 Étape 1 : Trouver `UserEvaluation` pour cette évaluation
    const userEvaluation = await prisma.userEvaluation.findFirst({
      where: { evaluationId, examenId: examId },
      include: {
        user: { select: { firstName: true, lastName: true } },
        evaluation: {
          select: {
            nom: true,
            matiere: { select: { nom: true } },
            exercices: {
              select: {
                id: true,
                texte: true,
                type: true, // ✅ On ajoute le type ici
                points: true,
              },
            },
          },
        },
        reponses: {
          include: {
            exercice: { select: { texte: true, type: true, points: true } },
          },
        },
      },
    });

    if (!userEvaluation) {
      return NextResponse.json({ error: "UserEvaluation non trouvée" }, { status: 404 });
    }

    console.log("✅ UserEvaluation trouvée :", userEvaluation);

    // 🔹 Étape 2 : Associer les réponses aux exercices avec `fichierUrl` et `audioUrl`
    const exercicesAvecCorrections = userEvaluation.evaluation.exercices.map((exercice) => ({
      id: exercice.id,
      texte: exercice.texte,
      points: exercice.points,
      type: exercice.type, // ✅ Inclure le type ici
      evaluationReponses: userEvaluation.reponses
        .filter((reponse) => reponse.exerciceId === exercice.id)
        .map((reponse) => ({
          id: reponse.id,
          texte: reponse.texte,
          fichierUrl: reponse.fichierUrl, // ✅ Ajout de fichierUrl
          audioUrl: reponse.audioUrl, // ✅ Ajout de audioUrl
          isCorrect: reponse.isCorrect,
          note: reponse.note,
          commentaire: reponse.commentaire,
        })),
    }));

    // 🔹 Étape 3 : Construire la réponse finale
    const evaluationCorrigee = {
      id: userEvaluation.id,
      user: userEvaluation.user,
      nom: userEvaluation.evaluation.nom,
      matiere: userEvaluation.evaluation.matiere,
      exercices: exercicesAvecCorrections, // ✅ Correction ici
      scoreFinal: userEvaluation.score,
      status: userEvaluation.status,
      commentaireGeneral: userEvaluation.commentaire,
    };

    console.log("✅ Correction envoyée :", JSON.stringify(evaluationCorrigee, null, 2));
    return NextResponse.json(evaluationCorrigee);
  } catch (error: any) {
    console.error("❌ Erreur lors de la récupération :", error);
    return NextResponse.json({ error: "Erreur interne", details: error.message }, { status: 500 });
  }
}
