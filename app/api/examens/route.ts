import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// 📌 Récupérer tous les examens
export async function GET() {
  try {
    const examens = await prisma.examen.findMany({
      orderBy: { createdAt: "desc" }, // Tri par date de création
    });

    return NextResponse.json(examens);
  } catch (error) {
    console.error("[EXAMEN_GET_ERROR]", error);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}

// 📌 Créer un nouvel examen
export async function POST(req: Request) {
  try {
    const { nom, type, classe, options, description, img, prix } = await req.json();

    // Validation minimale
    if (!nom || !type || !classe) {
      return NextResponse.json(
        { error: "Les champs 'nom', 'type' et 'classe' sont obligatoires." },
        { status: 400 }
      );
    }

    const nouvelExamen = await prisma.examen.create({
      data: {
        nom,
        type,
        classe,
        options: options || null,
        description: description || null,
        img: img || null,
        prix: prix || null,
      },
    });

    return NextResponse.json(nouvelExamen);
  } catch (error) {
    console.error("[EXAMEN_POST_ERROR]", error);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}

// 📌 Modifier un examen existant
export async function PATCH(req: Request) {
  try {
    const { id, nom, type, classe, options, description, img, prix } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "L'ID de l'examen est obligatoire." }, { status: 400 });
    }

    const examenModifie = await prisma.examen.update({
      where: { id },
      data: {
        nom: nom || undefined,
        type: type || undefined,
        classe: classe || undefined,
        options: options || null,
        description: description || null,
        img: img || null,
        prix: prix || null,
      },
    });

    return NextResponse.json(examenModifie);
  } catch (error) {
    console.error("[EXAMEN_PATCH_ERROR]", error);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}
