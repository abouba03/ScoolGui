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
    <div className="w-full h-full flex flex-col">
      {/* Progress header - compact */}
      <div className="flex-shrink-0 flex items-center justify-between gap-2 text-[10px] sm:text-xs px-1 mb-1.5">
        <span className="text-muted-foreground font-medium">
          Slide {currentIndex + 1} / {totalSteps}
        </span>
        <span className="text-muted-foreground font-semibold">
          {Math.round(((currentIndex + 1) / totalSteps) * 100)}%
        </span>
      </div>

      {/* Progress bar - thin */}
      <div className="flex-shrink-0 h-1 rounded-full bg-muted overflow-hidden mb-2">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / totalSteps) * 100}%` }}
        />
      </div>

      {/* Slide content - fills remaining space */}
      <div className="flex-1 min-h-0 h-full flex flex-col rounded-xl border bg-background/90 shadow-sm overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-auto px-2 sm:px-3 py-2 sm:py-3">
          {isIntroStep ? (
            <div className="flex min-h-full items-center justify-center px-2 py-6 text-center sm:px-6">
              <div className="max-w-3xl space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300">
                  Lecon · Slides
                </p>
                <h2 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-4xl">
                  {chapterTitle || "Introduction"}
                </h2>
                <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-2xl">
                  {cleanChapterDescription || "Découvre les points clés de cette leçon, puis passe au test pour valider tes acquis."}
                </p>
              </div>
            </div>
          ) : isOutroStep ? (
            <div className="flex min-h-full items-center justify-center px-2 py-6 text-center sm:px-6">
              <div className="max-w-2xl space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-green-700 shadow-lg shadow-emerald-500/30">
                  <CheckCircle2 className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
                  Vous avez terminé cette leçon
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                  Passez au test pour valider vos acquis et débloquer la leçon suivante.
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
            <QuillViewer
              html={slides[currentSlideIndex]?.content || "<p>Slide vide</p>"}
              className="prose prose-sm dark:text-slate-950 rounded-lg bg-white p-2 sm:p-3"
            />
          )}
        </div>

        {/* Navigation footer - compact */}
        <div className="flex-shrink-0 border-t border-border/50 bg-muted/30 px-3 py-2 sm:py-2.5">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onPrevious}
              disabled={currentIndex === 0}
              size="icon"
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border-2 border-border/60 bg-background hover:bg-primary/10 hover:border-primary/50 hover:scale-105 transition-all duration-200 shadow-sm disabled:opacity-30 disabled:hover:scale-100 disabled:hover:bg-background"
              aria-label="Slide précédente"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>

            <Button 
              onClick={onNext} 
              size="icon"
              className={`
                h-9 w-9 sm:h-10 sm:w-10 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-110
                ${isOutroStep
                  ? "bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 hover:from-emerald-600 hover:via-green-600 hover:to-teal-700 text-white ring-2 ring-emerald-400/30" 
                  : "bg-gradient-to-br from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground ring-2 ring-primary/20"
                }
              `}
              aria-label={isOutroStep ? "Terminer" : "Slide suivante"}
            >
              {isOutroStep
                ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> 
                : <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              }
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
