import { Category, Course } from "@prisma/client";

import { getProgress } from "@/actions/get-progress";
import { prisma } from "@/lib/db";

type CourseWithProgressWithCategory = Course & {
  category: Category | null;
  chapters: { id: string }[];
  progress: number | null;
};

type GetCourses = {
  clerkId: string; // Remplacez `userId` par `clerkId`
  title?: string;
  categoryId?: string;
};

export const getCourses = async ({
  clerkId, // Utilisez `clerkId` ici
  title,
  categoryId
}: GetCourses): Promise<CourseWithProgressWithCategory[]> => {
  try {
    const courses = await prisma.course.findMany({
      where: {
        isPublished: true,
        ...(title ? { title: { contains: title,  mode: "insensitive" } } : {}),
        ...(categoryId ? { categoryId } : {}),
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
            clerkId, // Remplacez `userId` par `clerkId`
          }
        }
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

        const progressPercentage = await getProgress(clerkId, course.id); // Utilisez `clerkId`

        return {
          ...course,
          progress: progressPercentage,
        };
      })
    );

    return coursesWithProgress;
  } catch (error) {
    console.log("[GET_COURSES]", error);
    return [];
  }
};
