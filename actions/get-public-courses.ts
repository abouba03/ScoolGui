import { Category, Course } from "@prisma/client";
import { prisma } from "@/lib/db";

type CourseWithCategory = Course & {
  category: Category | null;
  chapters: { id: string }[];
};

type GetCoursesPublic = {
  title?: string;
  categoryId?: string;
  classId?: string;
};

export const getCoursesPublic = async ({
  title,
  categoryId,
  classId,
}: GetCoursesPublic = {}): Promise<CourseWithCategory[]> => {
  try {
    const courses = await prisma.course.findMany({
      where: {
        isPublished: true,
        isFree: true,
        ...(title ? { title: { contains: title, mode: "insensitive" } } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(classId
          ? {
              CourseClasses: {
                some: {
                  Classe: {
                    id: classId,
                  },
                },
              },
            }
          : {}),
      },
      include: {
        category: true,
        chapters: {
          where: {
            isPublished: true,
          },
          select: {
            id: true,
          },
        },
      },
      orderBy: {
        createAt: "desc",
      },
    });

    return courses;
  } catch (error) {
    console.error("Erro ao buscar cursos públicos:", error);
    return [];
  }
};
