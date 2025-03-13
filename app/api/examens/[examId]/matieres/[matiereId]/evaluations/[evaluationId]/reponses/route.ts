import { prisma } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: { examId: string, matiereId: string, evaluationId: string } }
) {
  try {
    const user = await currentUser();
    if (!user || !user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const clerkId = user.id;
    const { evaluationId, responses, timeSpent } = await req.json(); // ⏳ Ajout du temps écoulé
    const { examId } = params;

    if (!evaluationId || !responses || !Array.isArray(responses) || responses.length === 0 || timeSpent === undefined) {
      return new NextResponse("Invalid input", { status: 400 });
    }

    // 🔎 Vérifier si l'utilisateur existe
    const userExists = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!userExists) {
      return new NextResponse("User not found", { status: 404 });
    }

    // 🔥 Supprimer les anciennes réponses
    await prisma.evaluationReponse.deleteMany({
      where: { userId: userExists.id, evaluationId },
    });

    console.log(`✅ Anciennes réponses supprimées pour l'utilisateur ${userExists.id}`);

    // 🔥 Vérifier ou créer l'évaluation utilisateur avec `examenId`
    let userEvaluation = await prisma.userEvaluation.findFirst({
      where: { userId: userExists.id, evaluationId },
    });

    if (!userEvaluation) {
      userEvaluation = await prisma.userEvaluation.create({
        data: {
          userId: userExists.id,
          evaluationId,
          examenId: examId,
          status: "EN_ATTENTE",
          timeSpent, // ⏳ Stocker le temps passé
          completedAt: new Date(), // ✅ Mettre à jour la date de fin
        },
      });
    } else {
      await prisma.userEvaluation.update({
        where: { id: userEvaluation.id },
        data: {
          examenId: examId,
          timeSpent, // ⏳ Mise à jour du temps passé
          completedAt: new Date(), // ✅ Mise à jour de la date de fin
        },
      });
    }

    // 🔥 Enregistrement des réponses avec `userEvaluationId`
    for (const response of responses) {
      let isCorrect = null;

      // 🔎 Vérifier la correction pour les QCM et TRUE_FALSE
      const currentExercice = await prisma.exercice.findUnique({
        where: { id: response.exerciceId },
        include: { options: true },
      });

      if (currentExercice) {
        if (currentExercice.type === "QCM") {
          const correctOption = currentExercice.options.find(option => option.isCorrect);
          isCorrect = correctOption ? response.texte === correctOption.texte : false;
        } else if (currentExercice.type === "TRUE_FALSE") {
          isCorrect = response.texte === String(currentExercice.isTrue);
        }
      }

      // 🔥 Enregistrement des réponses selon leur type
      if (response.fichierUrls && response.fichierUrls.length > 0) {
        for (const fichierUrl of response.fichierUrls) {
          await prisma.evaluationReponse.create({
            data: {
              userId: userExists.id,
              evaluationId,
              exerciceId: response.exerciceId,
              texte: response.texte || "",
              fichierUrl,
              isCorrect,
              commentaire: response.commentaire || "",
              userEvaluationId: userEvaluation.id,
            },
          });
        }
      } else if (response.audioUrl) {
        await prisma.evaluationReponse.create({
          data: {
            userId: userExists.id,
            evaluationId,
            exerciceId: response.exerciceId,
            texte: response.texte || "",
            fichierUrl: null,
            audioUrl: response.audioUrl,
            isCorrect,
            commentaire: response.commentaire || "",
            userEvaluationId: userEvaluation.id,
          },
        });
      } else {
        await prisma.evaluationReponse.create({
          data: {
            userId: userExists.id,
            evaluationId,
            exerciceId: response.exerciceId,
            texte: response.texte || "",
            fichierUrl: null,
            audioUrl: null,
            isCorrect,
            commentaire: response.commentaire || "",
            userEvaluationId: userEvaluation.id,
          },
        });
      }
    }

    console.log(`✅ Nouvelles réponses enregistrées pour l'utilisateur ${userExists.id}`);

    return new NextResponse("Responses and time recorded successfully", { status: 200 });
  } catch (error) {
    console.error("❌ Erreur lors de la soumission des réponses", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
