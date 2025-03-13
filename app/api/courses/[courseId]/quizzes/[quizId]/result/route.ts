//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\courses\[courseId]\quizzes\[quizId]\result\route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: { quizId: string } }) {
  try {
    const { searchParams } = new URL(req.url);
    const clerkId = searchParams.get("clerkId"); // Récupérez le clerkId depuis la requête

    if (!clerkId) {
      return NextResponse.json({ error: "Clerk ID manquant." }, { status: 400 });
    }

    const result = await prisma.userQuizResult.findFirst({
      where: { clerkId, quizId: params.quizId },
    });

    if (!result) {
      return NextResponse.json({ error: "Résultat introuvable." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Erreur lors de la récupération des résultats :", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des résultats." }, { status: 500 });
  }
}
