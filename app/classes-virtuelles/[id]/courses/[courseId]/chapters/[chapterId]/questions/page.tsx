import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import QuestionManager from "./_components/question-manager";

interface PageProps {
  params: {
    id: string;
    courseId: string;
    chapterId: string;
  };
}

export default async function QuestionsPage({ params }: PageProps) {
  const { id, courseId, chapterId } = await params;
  
  const user = await getCurrentUser();
  if (!user) redirect("/");

  // Vérifier que l'utilisateur est admin ou teacher
  if (!user.role || !["ADMIN", "TEACHER"].includes(user.role)) {
    redirect(`/classes-virtuelles/${id}/courses/${courseId}`);
  }

  // Obtenir les infos du chapitre et du cours
  const chapter = await prisma.virtualCourseChapter.findUnique({
    where: { id: chapterId },
    include: {
      VirtualCourse: {
        select: { 
          id: true, 
          title: true,
          classroomId: true
        }
      }
    }
  });

  if (!chapter || chapter.VirtualCourse.id !== courseId) {
    notFound();
  }

  return (
    <QuestionManager
      chapterId={chapterId}
      chapterTitle={chapter.title}
      courseTitle={chapter.VirtualCourse.title}
      classroomId={id}
    />
  );
}
