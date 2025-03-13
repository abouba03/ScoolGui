import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

export async function GET(
  req: Request,
  { params }: { params: { evaluationId: string } }
) {
  try {
    const user = await currentUser();
    if (!user || !user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const clerkId = user.id;
    const { evaluationId } = params;

    // Vérifier si l'utilisateur a déjà une évaluation en attente
    const userEvaluation = await prisma.userEvaluation.findFirst({
      where: {
        userId: clerkId,
        evaluationId,
        status: "EN_ATTENTE",
      },
    });

    return NextResponse.json({ hasPendingEvaluation: !!userEvaluation });
  } catch (error) {
    console.error("❌ Erreur lors de la vérification :", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}