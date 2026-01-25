import { Category, Course } from "@prisma/client";

import { getProgress } from "@/actions/get-progress";
import { prisma } from "@/lib/db";

type CourseWithProgressWithCategory = Course & {
  category: Category | null;
  chapters: { id: string }[];
  progress: number | null;
  CourseClasses?: { Classe: { id: string; nom: string } }[];
};

type GetCourses = {
  clerkId: string;
  title?: string;
  categoryId?: string;
  classId?: string; // Ajoutez ce paramètre
};
export const getCourses = async ({
  clerkId,
  title,
  categoryId,
  classId // Ajoutez ce paramètre
}: GetCourses): Promise<CourseWithProgressWithCategory[]> => {
  try {
    const courses = await prisma.course.findMany({
      where: {
        isPublished: true,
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
          }
        },
        purchases: {
          where: {
            clerkId,
          }
        },
        ...(classId
          ? {
              CourseClasses: {
                select: {
                  Classe: {
                    select: { id: true, nom: true },
                  },
                },
              },
            }
          : {}),
      },
      orderBy: {
        createAt: "desc"
      }
    });

    const coursesWithProgress: CourseWithProgressWithCategory[] = await Promise.all(
      courses.map(async course => {
        if (course.purchases.length === 0) {
          return {
            ...course,
            progress: null,
          }
        }

        const progressPercentage = await getProgress(clerkId, course.id);

        return {
          ...course,
          progress: progressPercentage,
        };
      })
    );

    return coursesWithProgress;
  } catch (error) {
    return [];
  }
};