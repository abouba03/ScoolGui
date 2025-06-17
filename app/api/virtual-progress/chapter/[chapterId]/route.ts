import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function PUT(req: NextRequest, { params }: { params: { chapterId: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { isCompleted, courseId } = await req.json();

  // Récupère la progression du cours pour cet utilisateur
  let courseProgress = await prisma.courseProgress.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: courseId,
      },
    },
  });

  // Si aucune progression, crée-la
  if (!courseProgress) {
    courseProgress = await prisma.courseProgress.create({
      data: {
        id: crypto.randomUUID(),
        userId: user.id,
        courseId: courseId,
        progress: { [params.chapterId]: !!isCompleted },
        completed: false,
      },
    });
  } else {
    // Met à jour la progression (champ progress est un objet { [chapterId]: true/false })
    const newProgress = {
      ...((typeof courseProgress.progress === "object" && courseProgress.progress !== null) ? courseProgress.progress : {}),
      [params.chapterId]: !!isCompleted,
    };

    // Optionnel : vérifie si tous les chapitres sont complétés pour mettre completed à true
    // (à adapter selon ta logique métier)

    await prisma.courseProgress.update({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: courseId,
        },
      },
      data: {
        progress: newProgress,
        lastAccess: new Date(),
      },
    });
  }

  return NextResponse.json({ success: true });
}