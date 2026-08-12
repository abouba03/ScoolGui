"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VideoPlayer } from "./video-player";
import { SlideViewer } from "./slide-viewer";

interface ChapterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: any;
  courseId: string;
  nextChapterId?: string;
  isCompleted: boolean;
  onCompleted?: () => void;
  onGoToQuiz?: () => void;
}

export function ChapterModal({
  open,
  onOpenChange,
  chapter,
  courseId,
  nextChapterId,
  isCompleted,
  onCompleted,
  onGoToQuiz,
  courseTitle,
}: ChapterModalProps & { courseTitle?: string }) {
  let slides: { content: string }[] = [];
  try {
    if (chapter.slideContent) {
      let parsed =
        typeof chapter.slideContent === "string"
          ? JSON.parse(chapter.slideContent)
          : chapter.slideContent;
      if (Array.isArray(parsed.slides)) {
        slides = parsed.slides.map((s: string) => ({ content: s }));
      } else if (Array.isArray(parsed)) {
        slides = parsed;
      }
    }
  } catch {
    slides = [];
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`
          max-w-none w-[min(98vw,1120px)]
          h-[min(94vh,920px)] sm:h-[min(90vh,920px)]
          p-0 gap-0 border-0 bg-transparent shadow-none overflow-hidden
          [&>button]:right-3 [&>button]:top-3 [&>button]:z-20 [&>button]:h-9 [&>button]:w-9 [&>button]:rounded-full [&>button]:p-0
          [&>button]:inline-flex [&>button]:items-center [&>button]:justify-center
          [&>button]:bg-slate-900/70 [&>button]:text-white [&>button]:opacity-100 [&>button]:backdrop-blur-sm
          [&>button]:hover:bg-slate-900 [&>button]:focus:ring-2 [&>button]:focus:ring-white/80
        `}
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200/70 bg-gradient-to-b from-white via-slate-50 to-slate-100 shadow-[0_28px_80px_-30px_rgba(15,23,42,0.45)] dark:border-zinc-700/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950">
          <DialogHeader className="shrink-0 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-900/80 sm:px-6 sm:py-4">
            <DialogTitle className="pr-10 text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
              <span className="line-clamp-1">{chapter.title}</span>
            </DialogTitle>
            {courseTitle ? (
              <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {courseTitle}
              </p>
            ) : null}
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-hidden px-3 py-3 sm:px-5 sm:py-4">
            {chapter.videoUrl ? (
              <VideoPlayer
                videoUrl={chapter.videoUrl}
                courseId={courseId}
                chapterId={chapter.id}
                nextChapterId={nextChapterId}
                isLocked={false}
                completeOnEnd={false} // <--- NE PAS compléter ici
                title={chapter.title}
                onCompleted={onCompleted}
              />
            ) : slides.length > 0 ? (
              <SlideViewer
                slides={slides}
                courseId={courseId}
                chapterId={chapter.id}
                nextChapterId={nextChapterId}
                isLocked={false}
                completeOnEnd={false} // <--- NE PAS compléter ici
                isCompleted={isCompleted}
                chapterTitle={chapter.title}
                chapterDescription={chapter.description}
                onGoToQuiz={onGoToQuiz}
                onCompleted={() => {
                  onCompleted?.();
                  onOpenChange(false);
                }}
              />
            ) : (
              <div className="py-10 text-center text-sm font-medium text-muted-foreground sm:text-base">
                Aucun contenu disponible pour ce chapitre.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}