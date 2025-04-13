// app/(course)/courses/[courseId]/chapters/[chapterId]/page.tsx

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

const ChapterIdPage = async ({
  params,
}: {
  params: { courseId: string; chapterId: string };
}) => {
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
    <div>
      {/* ✅ Notifications */}
      {userProgress?.isCompleted && (
        <Banner variant="success" label="✅ Vous avez terminé ce chapitre." />
      )}

      {isLocked && (
        <div className="relative isolate max-w-4xl mx-auto px-6 py-10 sm:py-14 lg:py-20">
          {/* Déco en arrière-plan */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-yellow-500/10 to-orange-500/20 blur-2xl opacity-30 -z-10 rounded-xl" />

          {/* Boîte d'alerte visuelle */}
          <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl shadow-xl p-8 sm:p-10 flex flex-col items-center text-center space-y-6 animate-fade-in">
            <div className="text-3xl sm:text-4xl font-bold drop-shadow-lg">
              🔒 Ce chapitre est verrouillé
            </div>

            <p className="text-base sm:text-lg max-w-lg">
              Vous devez {course.isFree ? "vous inscrire" : "acheter ce cours"} pour débloquer ce contenu.
            </p>

            <CourseEnrollButton
              courseId={course.id}
              price={course.price}
              isFree={course.isFree}
            />
          </div>
        </div>
      )}




      {/* 🎬 Section de contenu visible uniquement si déverrouillé */}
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
              {!purchase && (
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
            <div className="p-4">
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
                      className="flex items-center p-3 w-full bg-primary border text-secondary rounded-md hover:underline"
                    >
                      <File className="w-4 h-4 mr-2" />
                      <p className="line-clamp-1">{attachment.name}</p>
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
