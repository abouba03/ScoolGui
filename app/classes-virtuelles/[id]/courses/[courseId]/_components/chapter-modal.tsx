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
}

export function ChapterModal({
  open,
  onOpenChange,
  chapter,
  courseId,
  nextChapterId,
  isCompleted,
  onCompleted,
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
          w-[calc(100vw-1rem)] sm:w-full sm:max-w-5xl
          h-[calc(100vh-2rem)] sm:h-auto sm:max-h-[88vh]
          border-none rounded-2xl sm:rounded-3xl shadow-2xl
          bg-background/95 backdrop-blur-xl
          ring-1 ring-primary/10 dark:ring-secondary/20
          p-0 flex flex-col overflow-hidden
        `}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-gradient-to-br from-primary/20 to-secondary/10 dark:from-primary/30 dark:to-secondary/20 rounded-full blur-2xl opacity-40 pointer-events-none" />
        <DialogHeader className="relative flex-shrink-0 p-3 sm:p-4 border-b border-border/60 bg-gradient-to-r from-primary/5 to-secondary/5">
          <DialogTitle className="text-sm sm:text-xl font-bold text-primary dark:text-white flex items-center gap-2 pr-8 leading-snug">
            <span className="line-clamp-1">{chapter.title}</span>
          </DialogTitle>
          {courseTitle ? (
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {courseTitle}
            </p>
          ) : null}
        </DialogHeader>
        <div className="relative flex-1 min-h-0 px-2 sm:px-4 py-2 sm:py-3">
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
              onCompleted={() => {
                onCompleted?.();
                onOpenChange(false);
              }}
            />
          ) : (
            <div className="text-muted-foreground text-center py-10 text-sm sm:text-base font-medium">
              Aucun contenu disponible pour ce chapitre.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}