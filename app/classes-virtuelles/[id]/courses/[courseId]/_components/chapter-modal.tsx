"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VideoPlayer } from "./video-player";
import { SlideViewer } from "./slide-viewer";
import { BookOpen, Sparkles } from "lucide-react";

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
          max-w-none w-[min(98vw,1180px)]
          h-[min(94vh,930px)] sm:h-[min(90vh,930px)]
          p-0 gap-0 border-0 bg-transparent shadow-none overflow-hidden
          [&>button]:right-3 [&>button]:top-3 [&>button]:z-20 [&>button]:h-9 [&>button]:w-9 [&>button]:rounded-full [&>button]:p-0
          [&>button]:inline-flex [&>button]:items-center [&>button]:justify-center
          [&>button]:bg-white/90 [&>button]:text-slate-700 [&>button]:opacity-100 [&>button]:backdrop-blur-sm
          [&>button]:shadow-lg [&>button]:ring-1 [&>button]:ring-slate-200
          [&>button]:hover:bg-white [&>button]:focus:ring-2 [&>button]:focus:ring-sky-300
          dark:[&>button]:bg-zinc-900/90 dark:[&>button]:text-slate-200 dark:[&>button]:ring-zinc-700
        `}
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-gradient-to-b from-white via-slate-50 to-slate-100 shadow-[0_28px_90px_-30px_rgba(15,23,42,0.45)] dark:border-zinc-800 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
          <DialogHeader className="shrink-0 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/85 sm:px-6 sm:py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">
                  <BookOpen className="h-3.5 w-3.5" />
                  Leçon
                </div>
                <DialogTitle className="pr-10 text-base font-black leading-snug text-slate-900 dark:text-white sm:text-xl">
                  <span className="line-clamp-1">{chapter.title}</span>
                </DialogTitle>
                {courseTitle ? (
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                    {courseTitle}
                  </p>
                ) : null}
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300 sm:flex">
                <Sparkles className="h-3.5 w-3.5" />
                Apprendre
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-hidden px-3 py-3 sm:px-5 sm:py-4">
            {chapter.videoUrl ? (
              <VideoPlayer
                videoUrl={chapter.videoUrl}
                courseId={courseId}
                chapterId={chapter.id}
                nextChapterId={nextChapterId}
                isLocked={false}
                completeOnEnd={false}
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
                completeOnEnd={false}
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
              <div className="flex min-h-full items-center justify-center rounded-[22px] border border-dashed border-slate-300 bg-slate-50/80 py-10 text-center text-sm font-medium text-slate-500 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-slate-400 sm:text-base">
                Aucun contenu disponible pour ce chapitre.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}