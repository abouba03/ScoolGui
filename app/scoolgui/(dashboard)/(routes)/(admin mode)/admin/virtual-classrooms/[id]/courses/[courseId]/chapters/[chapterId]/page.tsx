import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutDashboard,
  Video,
  FileText,
  Eye,
} from "lucide-react";

import { Banner } from "@/components/banner";
import { IconBadge } from "@/components/icon-badge";
import { ChapterActions } from "@/app/scoolgui/(dashboard)/(routes)/(teacher mode)/teacher/courses/[courseId]/chapters/[chapterId]/_components/chapter-actions";
import { ChapterTitleForm } from "./_components/ChapterTitleForm";
import { ChapterDescriptionForm } from "./_components/ChapterDescriptionForm";
import { ChapterAccessForm } from "./_components/ChapterAccessForm";
import { ChapterDisplayForm } from "./_components/ChapterDisplayForm";
import { ChapterPresentationForm } from "./_components/ChapterPresentationForm";
import { ChapterVideoForm } from "./_components/ChapterVideoForm";
import { AIChapterGenerator } from "./_components/AIChapterGenerator";
import { QuizQuestionsManager } from "./_components/QuizQuestionsManager";
import { FlashcardsManager } from "./_components/FlashcardsManager";

interface PageProps {
  params: {
    id: string;
    courseId: string;
    chapterId: string;
  };
}

export default async function EditVirtualChapterPage({ params }: PageProps) {
  const { id, courseId, chapterId } = await params;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return redirect("/");

  const chapter = await prisma.virtualCourseChapter.findUnique({
    where: {
      id: chapterId,
      courseId,
    },
    include: {
      _count: {
        select: { questions: true }
      }
    }
  });

  if (!chapter) return redirect("/");

  const questionCount = chapter._count.questions;

  const requireFields =
    chapter.displayType === "VIDEO"
      ? [chapter.title, chapter.description, chapter.videoUrl]
      : [chapter.title, chapter.description];

  const totalFields = requireFields.length;
  const completedFields = requireFields.filter(Boolean).length;
  const isComplete = requireFields.every(Boolean);
  const completionText = `(${completedFields}/${totalFields})`;

  return (
    <>
      {!chapter.isPublished && (
        <Banner
          variant="warning"
          label="Ce chapitre est non publié. Il ne sera pas visible dans le cours"
        />
      )}

      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="w-full">
            <Link
              href={`/scoolgui/admin/virtual-classrooms/${id}/courses/${courseId}`}
              className="flex items-center text-sm hover:opacity-75 transition mb-6"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au cours
            </Link>

            <div className="flex items-center justify-between w-full">
              <div className="flex flex-col gap-y-2">
                <h1 className="text-2xl font-medium">Modifier le Chapitre</h1>
              </div>
      
            </div>
          </div>
        </div>

        {/* Agent IA Professeur */}
        <div className="mt-6">
          <AIChapterGenerator
            chapterId={chapterId}
            courseId={courseId}
            classroomId={id}
            currentTitle={chapter.title || ""}
            currentDescription={chapter.description || ""}
            hasExistingContent={!!chapter.slideContent}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-x-2">
                <IconBadge icon={LayoutDashboard} />
                <h2 className="text-xl">Contenu principal</h2>
              </div>
              <ChapterTitleForm
                initialData={chapter}
                chapterId={chapter.id}
                courseId={courseId}
              />
              <ChapterDescriptionForm
                initialData={chapter}
                chapterId={chapter.id}
                courseId={courseId}
              />
            </div>
            <div>
              <div className="flex items-center gap-x-2">
                <IconBadge icon={Eye} />
                <h2 className="text-xl">Accès & Visibilité</h2>
              </div>
              <ChapterAccessForm
                initialData={chapter}
                chapterId={chapter.id}
                courseId={courseId}
              />
            </div>
            <QuizQuestionsManager 
              chapterId={chapterId} 
              chapterTitle={chapter.title || ""}
              questionCount={questionCount}
            />
            <FlashcardsManager
              chapterId={chapterId}
              chapterTitle={chapter.title || ""}
              flashcardCount={0}
            />
          </div>

          <div className="space-y-6">
            <ChapterDisplayForm
              initialType={chapter.displayType}
              chapterId={chapter.id}
              courseId={courseId}
            />

            {chapter.displayType === "VIDEO" && (
              <>
                <div className="flex items-center gap-x-2">
                  <IconBadge icon={Video} />
                  <h2 className="text-xl">Vidéo du Chapitre</h2>
                </div>
                <ChapterVideoForm
                  initialData={{ videoUrl: chapter.videoUrl }}
                  courseId={courseId}
                  chapterId={chapter.id}
                />
              </>
            )}

            {chapter.displayType === "SLIDES" && (
              <>
                <div className="flex items-center gap-x-2">
                  <IconBadge icon={FileText} />
                  <h2 className="text-xl">Présentation (Slides)</h2>
                </div>
                <ChapterPresentationForm
                  courseId={courseId}
                  chapterId={chapter.id}
                  initialData={{
                    slideContent:
                      typeof chapter.slideContent === "object" &&
                      chapter.slideContent !== null &&
                      "slides" in chapter.slideContent
                        ? (chapter.slideContent as { slides: string[] })
                        : null,
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
