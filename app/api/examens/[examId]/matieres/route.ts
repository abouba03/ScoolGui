//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\examens\[examId]\matieres\route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";

export async function GET(
  req: Request,
  { params }: { params: { examId: string } }
) {
  try {

    // 🔹 Récupérer l'ID Clerk de l'utilisateur connecté
    const { userId: clerkId } = auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Utilisateur non authentifié" }, { status: 401 });
    }


    // 🔍 1️⃣ Récupérer l'ID interne (Prisma) de l'utilisateur en utilisant `clerkId`
    const user = await prisma.user.findUnique({
      where: { clerkId }, // On cherche l'utilisateur avec le `clerkId`
      select: { id: true }, // On ne récupère que son `id` interne
    });

    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
    }

    // 🔍 Récupérer l'examen et vérifier s'il est gratuit
    const examen = await prisma.examen.findUnique({
      where: { id: params.examId },
      select: { id: true, isFree: true },
    });

    if (!examen) {
      return NextResponse.json({ error: "Examen introuvable" }, { status: 404 });
    }

    // 🔹 Si l'examen est **payant**, vérifier l'achat
    if (!examen.isFree) {
      const purchase = await prisma.purchase.findUnique({
        where: { clerkId_examenId: { clerkId, examenId: params.examId } },
      });

      if (!purchase) {
        return NextResponse.json({ error: "Accès refusé. Vous devez payer pour accéder à cet examen." }, { status: 403 });
      }
    }
   

    const userId = user.id;

    // 🔍 2️⃣ Récupérer les matières et leurs évaluations
    const matieres = await prisma.matiere.findMany({
      where: { examenId: params.examId },
      include: {
        evaluations: {
          select: {
            id: true,
            nom: true,
            duree: true,
            description: true,
            createdAt: true,
            updatedAt: true,
            matiereId: true,
          },
        },
      },
    });

    // 🔍 3️⃣ Récupérer uniquement les évaluations **faites par cet utilisateur**
    const userEvaluations = await prisma.userEvaluation.findMany({
      where: { userId, evaluation: { matiere: { examenId: params.examId } } }, // ✅ Vérification par `userId`
      select: {
        evaluationId: true,
        status: true,
      },
    });

    // 🔍 4️⃣ Associer les évaluations de l'utilisateur aux matières
    const matieresAvecUserEvaluation = matieres.map((matiere) => ({
      ...matiere,
      evaluations: matiere.evaluations.map((evaluation) => ({
        ...evaluation,
        userEvaluation: userEvaluations.find((ue) => ue.evaluationId === evaluation.id) || null,
      })),
    }));


    return NextResponse.json(matieresAvecUserEvaluation);
  } catch (error) {
    console.error("❌ Erreur lors de la récupération des matières :", error);
    return NextResponse.json(
      { error: "Erreur interne.", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(req: Request, { params }: { params: { examId: string } }) {
  try {

    // Vérifier si l'utilisateur est authentifié
    const { userId: clerkId } = auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Utilisateur non authentifié" }, { status: 401 });
    }

    console.log("📌 Utilisateur connecté (Clerk ID) :", clerkId);

    // Vérifier que l'examenId est fourni
    if (!params.examId) {
      return NextResponse.json({ error: "Exam ID requis" }, { status: 400 });
    }

    // Récupérer le corps de la requête
    const { nom } = await req.json();

    if (!nom) {
      return NextResponse.json({ error: "Le nom de la matière est obligatoire" }, { status: 400 });
    }

    // Vérifier si l'examen existe
    const examen = await prisma.examen.findUnique({
      where: { id: params.examId },
    });

    if (!examen) {
      return NextResponse.json({ error: "Examen introuvable" }, { status: 404 });
    }

    // Créer la matière dans la base de données
    const matiere = await prisma.matiere.create({
      data: {
        nom,
        examenId: params.examId,
        duree: 1
      },
    });


    return NextResponse.json(matiere, { status: 201 });
  } catch (error) {
    console.error("❌ Erreur lors de la création de la matière :", error);
    return NextResponse.json(
      { error: "Erreur interne.", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}