import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/utils/auth";
import { Role } from "@/lib/types";
import { createClassroomNotification } from "@/lib/actions/notifications";

// GET: Liste des exercices d'une classe virtuelle
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const exercises = await prisma.virtualClassroomExercise.findMany({
      where: { classroomId: params.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(exercises);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Créer un nouvel exercice pour une classe virtuelle
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== Role.ADMIN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Vérifie si c'est du JSON ou du FormData
    const contentType = req.headers.get("content-type") || "";
    let data: any = {};

        if (contentType.includes("application/json")) {
      data = await req.json();
      if (typeof data.correctionFiles !== "string" || !data.correctionFiles) {
        data.correctionFiles = null;
      }
    } else if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      data.title = form.get("title");
      data.description = form.get("description");
      data.instructions = form.get("instructions");
      data.points = form.get("points") ? Number(form.get("points")) : null;
      data.answer = form.get("answer");
      const correctionFiles = form.get("correctionFiles");
      data.correctionFiles = typeof correctionFiles === "string" && correctionFiles ? correctionFiles : null;
    }

    const { title, description, instructions, points, correctionFiles, answer, courseId } = data;

    const exercise = await prisma.virtualClassroomExercise.create({
      data: {
        title,
        description,
        instructions,
        points,
        correctionFiles,
        answer,
        classroomId: params.id,
        courseId: courseId || null, // <-- Ajoute ici
      },
    });

    await createClassroomNotification({
      classroomId: params.id,
      type: "exercise",
      title: "Nouvel exercice disponible",
      description: `L'exercice « ${title} » vient d'être ajouté à votre classe.`,
      link: `/classes-virtuelles/${params.id}/exercices/${exercise.id}`,
      entityId: exercise.id,
    });

    return NextResponse.json(exercise, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

//Ajout d'une route PUT pour mettre à jour un exercice existant
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== Role.ADMIN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { exerciseId, title, description, instructions, points, correctionFiles, answer } = body;

    if (!exerciseId) {
      return NextResponse.json({ error: "Missing exerciseId" }, { status: 400 });
    }

    const exercise = await prisma.virtualClassroomExercise.update({
      where: { id: exerciseId },
      data: { title, description, instructions, points, correctionFiles, answer },
    });

    return NextResponse.json(exercise);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

