import { prisma } from "@/lib/db";
import { Attachment, Chapter } from "@prisma/client";

interface GetChapterProps {
  clerkId: string;
  courseId: string;
  chapterId: string;
}

export const getChapter = async ({
  clerkId,
  courseId,
  chapterId,
}: GetChapterProps) => {
  try {
    const purchase = await prisma.purchase.findUnique({
      where: {
        clerkId_courseId: {
          clerkId,
          courseId,
        },
      },
    });

    const course = await prisma.course.findUnique({
      where: {
        isPublished: true,
        id: courseId,
      },
      select: {
        id: true,
        price: true,
        isFree: true,
        title: true,         
        description: true,
      },
    });

    const chapter = await prisma.chapter.findUnique({
      where: {
        id: chapterId,
        isPublished: true,
      },
      select: {
        id: true,
        title: true,
        description: true,
        videoUrl: true,
        isFree: true,
        position: true,
        displayType: true,   // ✅ utilisé dans le if displayType === "VIDEO" ou "SLIDES"
        slideContent: true,  // ✅ utilisé pour afficher les slides
      },
    });

    if (!chapter || !course) {
      throw new Error("Chapter or course not found");
    }

    let attachments: Attachment[] = [];
    let nextChapter: Chapter | null = null;

    if (purchase) {
      attachments = await prisma.attachment.findMany({
        where: {
          courseId: courseId,
        },
        orderBy: {
          // createdAt: "desc", // Assurez-vous que createdAt est bien un champ dans votre modèle de données.
        },
      });
    }

    if (chapter.isFree || purchase) {
      nextChapter = await prisma.chapter.findFirst({
        where: {
          courseId,
          isPublished: true,
          position: {
            gt: chapter.position,
          },
        },
        orderBy: {
          position: "asc",
        },
      });
    }

    const userProgress = await prisma.userProgress.findUnique({
      where: {
        clerkId_chapterId: {
          clerkId,
          chapterId,
        },
      },
    });

    // Définir explicitement le type de 'slides' pour éviter l'erreur
    let slides: { content: string }[] = [];
    if (chapter.slideContent) {
      slides = (chapter.slideContent as { content: string }[]).map(item => ({
        content: item.content || "",  // Assurer que chaque item a un champ 'content' de type string
      }));
    }

    return {
      chapter: { ...chapter, slideContent: slides },
      course,
      attachments,
      nextChapter,
      userProgress,
      purchase,
    };
  } catch (error) {
    return {
      chapter: null,
      course: null,
      attachments: [],
      nextChapter: null,
      userProgress: null,
      purchase: null,
    };
  }
};
