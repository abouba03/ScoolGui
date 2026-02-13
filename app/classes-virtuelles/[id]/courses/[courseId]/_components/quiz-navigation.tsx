"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface QuizNavigationProps {
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  isFirstQuestion: boolean;
  isLastQuestion: boolean;
  submitted: boolean;
  hasAnswered: boolean;
  currentIndex: number;
  totalQuestions: number;
}

export function QuizNavigation({
  onPrevious,
  onNext,
  onSubmit,
  isFirstQuestion,
  isLastQuestion,
  submitted,
  hasAnswered,
  currentIndex,
  totalQuestions,
}: QuizNavigationProps) {
  return (
    <div className="flex items-center justify-between gap-3 pt-4">
      <Button
        variant="ghost"
        size="icon"
        onClick={onPrevious}
        disabled={isFirstQuestion || submitted}
        className="rounded-full h-10 w-10 text-gray-700 hover:bg-white/50 disabled:opacity-50"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>

      <div className="flex-1 max-w-xs mx-auto">
        {!submitted && currentIndex < totalQuestions && (
          isLastQuestion ? (
            <Button
              onClick={onSubmit}
              disabled={!hasAnswered}
              className="w-full rounded-full bg-gradient-to-r from-gray-900 to-gray-700 text-white font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Terminer le quiz
            </Button>
          ) : (
            <Button
              onClick={onNext}
              disabled={!hasAnswered}
              className="w-full rounded-full bg-gradient-to-r from-gray-900 to-gray-700 text-white font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Suivant
            </Button>
          )
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onNext}
        disabled={isLastQuestion || currentIndex >= totalQuestions || submitted}
        className="rounded-full h-10 w-10 text-gray-700 hover:bg-white/50 disabled:opacity-50"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}
