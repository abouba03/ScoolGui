//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\(course)\courses\[courseId]\chapters\[chapterId]\page.tsx

import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { File } from "lucide-react";

import { getChapter } from "@/actions/get-chapter";
import { Banner } from "@/components/banner";
import { Separator } from "@/components/ui/separator";

import { VideoPlayer } from "./_components/video-player";
import { SlideViewer } from "./_components/slide-viewer";
import { CourseProgressButton } from "./_components/course-progress-button";
import { ChapterDisplayType } from "@prisma/client";
import { CourseEnrollButton } from "./_components/course-enroll-button";

// ✅ Déclaration du bon type pour les props
interface PageProps {
  params: {
    courseId: string;
    chapterId: string;
  };
}

const ChapterIdPage = async ({ params }: PageProps) => {
  const { userId: clerkId } = auth();

  if (!clerkId) return redirect("/");

  const {
    chapter,
    course,
    attachments,
    nextChapter,
    userProgress,
    purchase,
  } = await getChapter({
    clerkId,
    chapterId: params.chapterId,
    courseId: params.courseId,
  });

  if (!chapter || !course) return redirect("/");

  const isLocked = !chapter.isFree && !purchase;
  const completeOnEnd = !!purchase && !userProgress?.isCompleted;
  const showEnrollSection = !purchase;

  return (
    <div className="bg-background text-foreground min-h-screen">
      {userProgress?.isCompleted && (
        <Banner variant="success" label="✅ Vous avez terminé ce chapitre." />
      )}

{isLocked && (
  <div className=" flex items-center justify-center px-6  bg-background text-foreground">
    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-primary/10 blur-xl opacity-20 -z-10" />

    <div className="w-full max-w-5xl space-y-12 text-center">
      {/* Section principale */}
      <div className="bg-card border border-border rounded-2xl shadow-xl px-6 py-10 sm:p-12 space-y-6">

        {/* Titre & description */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">
          {course.title}
        </h1>

        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
          {course.description}
        </p>

        {/* Bouton inscription */}
        <div className="pt-6">
          <CourseEnrollButton
            courseId={course.id}
            price={course.price}
            isFree={course.isFree}
          />
        </div>
      </div>

      {/* Avantages du cours */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-4">
        <div className="bg-muted/10 p-6 rounded-xl border border-border text-left space-y-2 shadow-sm">
          <h3 className="font-semibold text-lg text-primary">Accès complet</h3>
          <p className="text-muted-foreground text-sm">
            Découvrez tous les chapitres du cours à votre rythme, sans limite.
          </p>
        </div>
        <div className="bg-muted/10 p-6 rounded-xl border border-border text-left space-y-2 shadow-sm">
          <h3 className="font-semibold text-lg text-primary">Ressources pédagogiques</h3>
          <p className="text-muted-foreground text-sm">
            Téléchargez des annexes, supports de cours, documents utiles.
          </p>
        </div>
        <div className="bg-muted/10 p-6 rounded-xl border border-border text-left space-y-2 shadow-sm">
          <h3 className="font-semibold text-lg text-primary">Quiz & Tests interactifs</h3>
          <p className="text-muted-foreground text-sm">
            Testez vos connaissances avec des quiz et exercices intégrés.
          </p>
        </div>
      </div>
    </div>
  </div>
)}



      {!isLocked && (
        <div className="flex flex-col max-w-4xl mx-auto pb-20">
          <div className="p-4">
            {chapter.displayType === ChapterDisplayType.VIDEO && chapter.videoUrl && (
              <VideoPlayer
                chapterId={chapter.id}
                title={chapter.title}
                courseId={course.id}
                nextChapterId={nextChapter?.id}
                videoUrl={chapter.videoUrl}
                isLocked={isLocked}
                completeOnEnd={completeOnEnd}
              />
            )}

            {chapter.displayType === ChapterDisplayType.SLIDES &&
              Array.isArray(chapter.slideContent) && (
                <SlideViewer
                  slides={chapter.slideContent}
                  chapterId={chapter.id}
                  courseId={course.id}
                  nextChapterId={nextChapter?.id}
                  isLocked={isLocked}
                  completeOnEnd={completeOnEnd}
                  isCompleted={!!userProgress?.isCompleted}
                />
              )}
          </div>

          <div>
            <div className="p-4 flex flex-col md:flex-row items-center justify-between">
              <h2 className="text-2xl font-semibold mb-2">{chapter.title}</h2>
              {showEnrollSection && (
                <CourseEnrollButton
                  courseId={course.id}
                  price={course.price}
                  isFree={course.isFree}
                />
              )}

              {!!purchase && (
                <CourseProgressButton
                  chapterId={chapter.id}
                  courseId={course.id}
                  nextChapterId={nextChapter?.id}
                  isCompleted={!!userProgress?.isCompleted}
                />
              )}
            </div>

            <Separator />
            <div className="p-4 text-muted-foreground">
              <p>{chapter.description}</p>
            </div>

            {!!attachments.length && (
              <>
                <Separator />
                <div className="p-4 space-y-2">
                  {attachments.map((attachment) => (
                    <a
                      href={attachment.url}
                      target="_blank"
                      key={attachment.id}
                      className="flex items-center p-3 w-full bg-primary/10 border border-border text-foreground rounded-md hover:underline"
                    >
                      <File className="w-4 h-4 mr-2" />
                      <p className="line-clamp-1">Brochure avec le resumé du cours </p>
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChapterIdPage;