//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\admin\corrections\[evaluationId]\route.ts
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: { evaluationId: string } }) {
  try {
    const { evaluationId } = params;

    if (!evaluationId) {
      return NextResponse.json({ error: "ID de l'évaluation manquant" }, { status: 400 });
    }

    console.log(`🔍 Récupération de l'évaluation avec ID : ${evaluationId}`);

    // ✅ Récupérer l'évaluation avec tous les détails
    const evaluation = await prisma.userEvaluation.findUnique({
      where: { id: evaluationId },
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
                type: true, // Inclure le type d'exercice (QCM, FICHIER, AUDIO)
                points: true,
              },
            },
          },
        },
        reponses: {
          include: {
            exercice: {
              select: { texte: true, type: true }, // Inclure le type pour chaque réponse
            },
          },
        },
      },
    });

    if (!evaluation) {
      return NextResponse.json({ error: "Évaluation non trouvée" }, { status: 404 });
    }

    console.log("✅ Évaluation trouvée :", evaluation);

    // ✅ Associer les réponses aux exercices
    const exercicesAvecReponses = evaluation.evaluation.exercices.map((exercice) => {
      const reponsesAssociees = evaluation.reponses.filter(
        (reponse) => reponse.exerciceId === exercice.id
      );

      return {
        ...exercice,
        evaluationReponses: reponsesAssociees.map((reponse) => ({
          id: reponse.id,
          texte: reponse.texte,
          fichierUrl: reponse.fichierUrl,
          audioUrl: reponse.audioUrl,
          isCorrect: reponse.isCorrect,
          note: reponse.note,
          commentaire: reponse.commentaire,
        })),
      };
    });

    // ✅ Construire l'objet final
    const evaluationComplete = {
      ...evaluation,
      commentaire: evaluation.commentaire, // Ajout si ce champ est disponible dans `userEvaluation`
      evaluation: {
        ...evaluation.evaluation,
        exercices: exercicesAvecReponses,
      },
    };
    

    console.log("✅ Évaluation complète prête :", JSON.stringify(evaluationComplete, null, 2));
    return NextResponse.json(evaluationComplete);
  } catch (error: any) {
    console.error("❌ Erreur lors de la récupération :", error);
    return NextResponse.json({ error: "Erreur interne", details: error.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { evaluationId: string } }) {
  try {
    const { evaluationId } = params;
    const data = await req.json(); // Récupérer les données de la requête

    if (!evaluationId || !data) {
      return NextResponse.json({ error: "ID de l'évaluation ou données manquantes" }, { status: 400 });
    }

    // Étape 1 : Mise à jour des réponses
    for (const reponse of data.reponses) {
      await prisma.evaluationReponse.update({
        where: { id: reponse.id },
        data: {
          note: reponse.note,
          commentaire: reponse.commentaire,
        },
      });
    }

    // Étape 2 : Mise à jour du commentaire général
    if (data.commentaireGeneral) {
      await prisma.userEvaluation.update({
        where: { id: evaluationId },
        data: {
          commentaire: data.commentaireGeneral, // Mettre à jour le commentaire général
        },
      });
    }

    // Étape 3 : Recharger les données de l'évaluation après la mise à jour des réponses
    const evaluation = await prisma.userEvaluation.findUnique({
      where: { id: evaluationId },
      include: {
        evaluation: {
          select: {
            exercices: {
              select: {
                id: true,
                points: true,
                evaluationReponses: {
                  select: {
                    note: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!evaluation) {
      return NextResponse.json({ error: "Évaluation non trouvée" }, { status: 404 });
    }

    // Étape 4 : Calculer la note totale
    const totalScore = evaluation.evaluation.exercices.reduce((total, exercice) => {
      const exerciceScore = exercice.evaluationReponses.reduce((sum, reponse) => sum + (reponse.note || 0), 0);
      return total + exerciceScore;
    }, 0);

    // Étape 5 : Mettre à jour la note totale dans `userEvaluation`
    await prisma.userEvaluation.update({
      where: { id: evaluationId },
      data: {
        score: totalScore, // Mettre à jour le score total
        status: "VALIDE", // Facultatif : marquer comme terminé
      },
    });

    return NextResponse.json({ message: "Correction envoyée avec succès et note totale mise à jour" });
  } catch (error: any) {
    console.error("❌ Erreur lors de l'envoi de la correction :", error);
    return NextResponse.json({ error: "Erreur interne", details: error.message }, { status: 500 });
  }
}
