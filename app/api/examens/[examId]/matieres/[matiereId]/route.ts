//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\examens\[examId]\matieres\[matiereId]\route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: { examId: string; matiereId: string } }
) {
  try {
    const { matiereId } = await context.params;  // Attendre correctement les paramètres

    const body = await req.json();

    // Vérification des champs envoyés
    if (!body.nom && !body.description) {
      return NextResponse.json(
        { error: "Le nom ou la description est requis." },
        { status: 400 }
      );
    }

    // Vérifie si la matière existe dans la base de données
    const existingMatiere = await prisma.matiere.findUnique({
      where: { id: matiereId },
    });

    

    if (!existingMatiere) {
      return NextResponse.json(
        { error: "La matière spécifiée n'existe pas." },
        { status: 404 }
      );
    }

    // Mise à jour de la matière
    const updatedMatiere = await prisma.matiere.update({
      where: { id: matiereId },
      data: {
        nom: body.nom,  // Ajoute la mise à jour du nom
        description: body.description, // Mise à jour de la description si présente
      },
    });

    return NextResponse.json(updatedMatiere);
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la matière :", error);
    return NextResponse.json(
      { error: "Erreur interne." },
      { status: 500 }
    );
  }
}
