import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: { courseId: string; chapterId: string } }
) {
  try {
    const { userId } = auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const ownCourse = await prisma.course.findUnique({
      where: {
        id: params.courseId,
        clerkId: userId,
      },
    });

    if (!ownCourse) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const chapter = await prisma.chapter.findUnique({
      where: {
        id: params.chapterId,
        courseId: params.courseId,
      },
    });

    if (!chapter) {
      return new NextResponse("Chapitre introuvable", { status: 404 });
    }

    // 🔍 Validation conditionnelle selon le type de chapitre
    const requiredFields = [chapter.title, chapter.description];

    if (chapter.displayType === "VIDEO") {
      requiredFields.push(chapter.videoUrl);
    } else if (chapter.displayType === "SLIDES") {
      const slides = chapter.slideContent;
      if (!slides || !Array.isArray(slides) || slides.length === 0) {
        return new NextResponse("Le contenu des slides est requis", { status: 400 });
      }
    }

    const allFilled = requiredFields.every(Boolean);

    if (!allFilled) {
      return new NextResponse("Tous les champs requis ne sont pas remplis", { status: 400 });
    }

    const publishedChapter = await prisma.chapter.update({
      where: {
        id: params.chapterId,
        courseId: params.courseId,
      },
      data: {
        isPublished: true,
      },
    });

    return NextResponse.json(publishedChapter);
  } catch (error) {
    console.log("[CHAPTER_PUBLISH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
