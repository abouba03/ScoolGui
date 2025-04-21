
import { auth } from "@clerk/nextjs";
import { Chapter, Course, UserProgress, Quiz } from "@prisma/client"
import { redirect } from "next/navigation";

import { prisma } from "@/lib/db";
import { CourseProgress } from "@/components/course-progress";

import { CourseSidebarItem } from "./course-sidebar-item";
import { QuizButton } from "./quiz-button";

// interface CourseSidebarProps {
//   course: Course & {
//     chapters: (Chapter & {
//       userProgress: UserProgress[] | null;
//     })[]
//     quizzes?: Quiz[]; // Ajout de ? pour rendre quizzes facultatif
//   };
//   progressCount: number;
// };

interface CourseSidebarProps {
  course: Course & {
    chapters: (Chapter & {
      userProgresses: UserProgress[] | null; // Cohérent avec Prisma
    })[];
    quizzes?: Quiz[];
  };
  progressCount: number;
};


async function getAllQuizzes(courseId: string): Promise<string[]> {
  try {
    // Récupérer tous les quizzes de la base de données
    const quizzes = await prisma.quiz.findMany();

    // Filtrer les quizzes pour ceux qui ont le même courseId que celui du cours
    const quizzesInCourse = quizzes.filter((quiz) => quiz.courseId === courseId);

    // Extraire les quizIds des quizzes filtrés
    const quizIds = quizzesInCourse.map((quiz) => quiz.id);
    console.log(quizIds)
    return quizIds;
  } catch (error) {
    console.error('Error retrieving quizzes:', error);
    return [];
  }
}

export const CourseSidebar = async ({
  course,
  progressCount,
}: CourseSidebarProps) => {
  const { userId } = auth();

  if (!userId) {
    return redirect("/scoolgui");
  }

  const purchase = await prisma.purchase.findUnique({
    where: {
      clerkId_courseId: {
        clerkId: userId, // Utilisez `clerkId` à la place de `userId`
        courseId: course.id,
      },
    },
  });
  

  const quizIds = await getAllQuizzes(course.id); // Appel de la fonction pour récupérer les IDs des quizzes associés au cours

  return (
    <div className="h-full bg-primary/10 border-r flex flex-col overflow-y-auto">
      <div className="p-4 pb-6 flex flex-col justify-center border-b items-center">
        <h1 className="font-semibold  text-center">
          {course.title}
        </h1>
        {purchase && (
          <div className="mt-4">
            <CourseProgress
              variant="success"
              value={progressCount}
            />
          </div>
        )}
      </div>
      <div className="flex flex-col w-full space-y-2">
        {course.chapters.map((chapter) => (
          <CourseSidebarItem
            key={chapter.id}
            id={chapter.id}
            label={chapter.title}
            isCompleted={!!chapter.userProgresses?.[0]?.isCompleted}
            courseId={course.id}
            isLocked={!chapter.isFree && !purchase}
          />
        ))}
      </div>
      
      {quizIds.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Quiz disponibles</h2>
          <div className="flex flex-col space-y-2">
            {quizIds.map((quizId) => (
              <QuizButton 
                key={quizId} 
                courseId={course.id} 
                quizId={quizId} 
              /> // Passer le quizId au composant QuizButton
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
