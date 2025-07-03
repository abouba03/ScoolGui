"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { VideoPlayer } from "./video-player";
import { SlideViewer } from "./slide-viewer";
import { Button } from "@/components/ui/button";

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
          max-w-3xl w-full border-none rounded-2xl shadow-2xl
          bg-white/80 dark:bg-background/80 backdrop-blur-xl
          ring-1 ring-primary/10 dark:ring-secondary/20 overflow-hidden
          p-0
        `}
        style={{
          boxShadow: "0 8px 32px 0 rgba(31,38,135,0.15)",
        }}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute top w-48 h-48 bg-gradient-to-br from-primary/20 to-secondary/10 dark:from-primary/30 dark:to-secondary/20 rounded-full blur-2xl opacity-40 pointer-events-none" />
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold text-primary dark:text-white drop-shadow-sm flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-primary/80 animate-pulse" />
            {chapter.title}
          </DialogTitle>
        </DialogHeader>
        <div className="py-2 px-6">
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
              onCompleted={onCompleted}
            />
          ) : (
            <div className="text-muted-foreground text-center py-12 text-lg font-medium">
              Aucun contenu disponible pour ce chapitre.
            </div>
          )}
        </div>
        
      </DialogContent>
    </Dialog>
  );
}