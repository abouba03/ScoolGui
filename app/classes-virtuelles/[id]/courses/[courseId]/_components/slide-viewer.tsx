"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Lock, CheckCircle2 } from "lucide-react";
import QuillViewer from "@/components/QuillViewer";

interface SlideViewerProps {
  slides: { content: string }[];
  courseId: string;
  chapterId: string;
  nextChapterId?: string;
  isLocked: boolean;
  completeOnEnd: boolean;
  isCompleted: boolean;
  chapterTitle?: string;
  chapterDescription?: string;
  onGoToQuiz?: () => void;
}

export const SlideViewer = ({
  slides,
  courseId,
  chapterId,
  nextChapterId,
  isLocked,
  completeOnEnd,
  isCompleted,
  chapterTitle,
  chapterDescription,
  onGoToQuiz,
  onCompleted,
}: SlideViewerProps & { onCompleted?: () => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cleanChapterDescription = (chapterDescription ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const totalSteps = slides.length + 2; // Intro + slides + écran final
  const isIntroStep = currentIndex === 0;
  const isOutroStep = currentIndex === totalSteps - 1;
  const currentSlideIndex = currentIndex - 1;

  const completeLesson = () => {
    if (onGoToQuiz) {
      onGoToQuiz();
      return;
    }

    onCompleted?.();
  };

  const onNext = async () => {
    if (isOutroStep) {
      completeLesson();
      return;
    }

    const next = currentIndex + 1;
    setCurrentIndex(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (isLocked) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[320px] text-muted-foreground border bg-muted rounded-xl p-6 text-center">
        <Lock className="w-8 h-8 mb-2" />
        <p className="text-sm">Ce chapitre est verrouillé. Achetez le cours pour y accéder.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div className="mb-3 flex items-center justify-between gap-2 px-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
        <span>
          Slide {currentIndex + 1} / {totalSteps}
        </span>
        <span className="rounded-full border border-slate-200 bg-white/80 px-2 py-1 font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-slate-200">
          {Math.round(((currentIndex + 1) / totalSteps) * 100)}%
        </span>
      </div>

      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-zinc-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 via-violet-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / totalSteps) * 100}%` }}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/80 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/70">
        <div ref={scrollRef} className="flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-4">
          {isIntroStep ? (
            <div className="flex min-h-full items-center justify-center px-2 py-6 text-center sm:px-6">
              <div className="max-w-3xl space-y-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-700 dark:text-sky-300">
                  Leçon · Slides
                </p>
                <h2 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-4xl">
                  {chapterTitle || "Introduction"}
                </h2>
                <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-xl">
                  {cleanChapterDescription || "Découvre les points clés de cette leçon, puis passe au quiz pour valider tes acquis."}
                </p>
              </div>
            </div>
          ) : isOutroStep ? (
            <div className="flex min-h-full items-center justify-center px-2 py-6 text-center sm:px-6">
              <div className="max-w-2xl space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-700 shadow-lg shadow-emerald-500/25">
                  <CheckCircle2 className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
                  Vous avez terminé cette leçon
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                  Passez au quiz pour valider vos acquis et débloquer la suite du parcours.
                </p>
                <Button
                  onClick={completeLesson}
                  className="mt-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-500/30 hover:from-emerald-700 hover:to-green-800"
                >
                  Faire le test →
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-[18px] border border-slate-200 bg-slate-50/60 p-2 shadow-inner dark:border-zinc-800 dark:bg-zinc-950/40 sm:p-3">
              <QuillViewer
                html={slides[currentSlideIndex]?.content || "<p>Slide vide</p>"}
                className="prose prose-sm max-w-none rounded-xl bg-white p-3 text-slate-800 shadow-sm dark:bg-zinc-900 dark:text-slate-100 sm:p-4"
              />
            </div>
          )}
        </div>

        <div className="flex-shrink-0 border-t border-slate-200 bg-slate-50/80 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/70 sm:px-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onPrevious}
              disabled={currentIndex === 0}
              size="icon"
              className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:bg-sky-950/30"
              aria-label="Slide précédente"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            <Button
              onClick={onNext}
              size="icon"
              className={`h-9 w-9 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl ${
                isOutroStep
                  ? "bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 text-white hover:from-emerald-600 hover:via-green-600 hover:to-teal-700"
                  : "bg-gradient-to-br from-sky-500 via-violet-500 to-indigo-600 text-white hover:from-sky-600 hover:via-violet-600 hover:to-indigo-700"
              }`}
              aria-label={isOutroStep ? "Terminer" : "Slide suivante"}
            >
              {isOutroStep ? <CheckCircle2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
