// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\admin\corrections\route.ts
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    type EvalStatus = "EN_ATTENTE" | "EN_COURS" | "VALIDE";

    const { searchParams } = new URL(request.url);
    const statuses = searchParams.getAll('status'); // Récupérer tous les statuts passés en paramètre

    console.log("🔍 [API] Début de la récupération des évaluations...");

    // Convertir les chaînes de caractères en valeurs de type EvalStatus
    const validStatuses = statuses.filter(status => 
      ["EN_ATTENTE", "EN_COURS", "VALIDE"].includes(status)
    ) as EvalStatus[];

    // Récupérer les évaluations avec les statuts spécifiés
    const evaluations = await prisma.userEvaluation.findMany({
      where: {
        status: {
          in: validStatuses.length > 0 ? validStatuses : ["EN_ATTENTE", "EN_COURS", "VALIDE"], // Si aucun statut n'est spécifié, récupérer tous les statuts
        },
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        evaluation: {
          select: {
            id: true,
            nom: true,
            matiere: {
              select: { nom: true },
            },
          },
        },
      },
    });

    console.log("✅ [API] Évaluations trouvées :", evaluations);
    return NextResponse.json(evaluations);
  } catch (error: any) {
    console.error("❌ [API] Erreur lors de la récupération des évaluations :", error);
    return NextResponse.json(
      { error: "Erreur interne.", details: error.message },
      { status: 500 }
    );
  }
}