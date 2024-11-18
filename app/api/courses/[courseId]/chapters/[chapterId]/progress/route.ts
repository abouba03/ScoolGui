import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const { userId } = auth();
    const { isCompleted } = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Vérifiez si l'utilisateur existe dans la table User
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Vérifiez si le chapitre existe
    const chapter = await prisma.chapter.findUnique({
      where: { id: params.chapterId },
    });

    if (!chapter) {
      return new NextResponse("Chapter not found", { status: 404 });
    }

    // Effectuez l'upsert
    const userProgress = await prisma.userProgress.upsert({
      where: {
        clerkId_chapterId: {
          clerkId: user.id, // Utilisez `user.id` pour éviter les erreurs
          chapterId: params.chapterId,
        },
      },
      update: {
        isCompleted,
      },
      create: {
        clerkId: user.id, // Assurez-vous que ce champ correspond à `User.id`
        chapterId: params.chapterId,
        isCompleted,
      },
    });

    return NextResponse.json(userProgress);
  } catch (error) {
    console.error("[CHAPTER_ID_PROGRESS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
