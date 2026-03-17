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
          max-w-3xl w-[calc(100vw-2rem)] sm:w-[90vw] md:w-full
          h-[85vh] sm:h-[80vh]
          p-0 gap-0 flex flex-col overflow-hidden
        `}
      >
        <DialogHeader className="px-3 py-2.5 sm:px-6 sm:py-4 border-b bg-muted/30 flex-shrink-0">
          <DialogTitle className="text-sm sm:text-lg font-semibold flex items-center gap-2 pr-8 leading-snug">
            <span className="line-clamp-1">{chapter.title}</span>
          </DialogTitle>
          {courseTitle ? (
            <p className="text-[10px] sm:text-sm text-muted-foreground mt-0.5 line-clamp-1">
              {courseTitle}
            </p>
          ) : null}
        </DialogHeader>
        <div className="flex-1 min-h-0 px-3 py-2 sm:px-6 sm:py-3 overflow-hidden">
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