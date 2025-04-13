import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: { examId: string } }
) {
  try {
    const { examId } = params; // Assurez-vous que params.examId est directement destructuré
    if (!examId) {
      return NextResponse.json({ error: "L'identifiant est requis." }, { status: 400 });
    }

    const body = await req.json();
    if (!Object.keys(body).length) {
      return NextResponse.json({ error: "Aucune donnée à mettre à jour." }, { status: 400 });
    }

    const updatedExam = await prisma.examen.update({
      where: { id: examId },
      data: { ...body },
    });

    return NextResponse.json(updatedExam);
  } catch (error) {
    console.error("[EXAM_PATCH_ERROR]", error);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}

export async function GET(
  req: Request,
  { params }: { params: { examId: string } }
) {
  try {
    const { examId } = params; // Accès direct
    if (!examId) {
      return NextResponse.json({ error: "L'identifiant est requis." }, { status: 400 });
    }

    const examen = await prisma.examen.findUnique({
      where: { id: examId },
      include: { matieres: true },
    });

    if (!examen) {
      return NextResponse.json({ error: "Examen non trouvé." }, { status: 404 });
    }

    return NextResponse.json({
      id: examen.id,
      nom: examen.nom,
      description: examen.description,
      matieres: examen.matieres,
    });
  } catch (error) {
    console.error("[EXAM_GET_ERROR]", error);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}
