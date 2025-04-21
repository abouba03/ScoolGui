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
        <div className="relative isolate max-w-4xl mx-auto px-6 py-12 sm:py-16 lg:py-20">
          {/* Gradient animé en fond */}
          <div className="absolute inset-0 bg-gradient-to-br from-red-400/20 via-yellow-300/10 to-orange-500/10 blur-2xl opacity-30 animate-pulse-slow -z-10 rounded-xl pointer-events-none" />

          {/* Carte principale */}
          <div className="relative bg-white/30 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl p-8 sm:p-12 text-center space-y-6 transition-all animate-fade-in">
            {/* Icône ou illustration */}
            <div className="w-20 h-20 mx-auto bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-md">
              <span className="text-4xl">🔒</span>
            </div>

            {/* Titre */}
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 drop-shadow-md">
              Ce chapitre est verrouillé
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-gray-700 max-w-xl mx-auto leading-relaxed">
              Pour accéder à ce contenu, vous devez {course.isFree ? "vous inscrire gratuitement" : "acheter le cours"}.
              Une fois inscrit, vous débloquerez toutes les fonctionnalités de ce chapitre.
            </p>

            {/* CTA */}
            <div className="flex justify-center">
              <CourseEnrollButton
                courseId={course.id}
                price={course.price}
                isFree={course.isFree}
              />
            </div>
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
