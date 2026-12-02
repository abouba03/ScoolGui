"use client";

import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShareResult } from "@/components/share-result";
import { ChevronLeft, ChevronRight, ChevronDown, Check, Loader2, RotateCcw, Target, Clock, Sparkles, BookOpen, PenLine, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// TYPES
// ============================================================================

interface Question {
  id: string;
  type: "QCM" | "TRUE_FALSE" | "TEXT";
  question: string;
  options: string[] | null;
  points: number;
}

interface QuizData {
  attemptId: string;
  questions: Question[];
  totalQuestions: number;
  totalPoints: number;
  availableQuestions: number;
  chapterTitle: string;
  courseTitle: string;
}

interface GradingResult {
  questionId: string;
  question: string;
  type: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string | null;
  isCorrect: boolean | null;
  score: number;
  aiExplanation: string | null;
}

interface QuizModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: any;
  courseTitle: string;
  classroomName?: string;
  onQuizSuccess?: () => void;
}

const MIN_SCORE = 60;
// ============================================================================
// SOUS-COMPOSANTS
// ============================================================================

// Header du quiz
function QuizHeader({ 
  chapterTitle, 
  onClose, 
  currentQuestion, 
  totalQuestions,
  showProgress = true
}: { 
  chapterTitle: string; 
  onClose: () => void;
  currentQuestion?: number;
  totalQuestions?: number;
  showProgress?: boolean;
}) {
  return (
    <header className="relative shrink-0 border-b border-slate-200/70 bg-white/90 px-3 py-3 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-900/90 sm:px-6 sm:py-4">
      {/* Accent line */}
      <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-blue-700 via-emerald-600 to-blue-700" />
      
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            Evaluation
          </span>

          <h2 className="mt-1 text-sm font-black leading-tight text-slate-900 dark:text-white sm:text-base">
            Quiz
          </h2>
          <p className="mt-0.5 max-w-[210px] truncate text-[11px] text-slate-500 dark:text-slate-400 sm:max-w-[360px] sm:text-xs">
            {chapterTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-700 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      
      {/* Progress bar */}
      {showProgress && currentQuestion !== undefined && totalQuestions && (
        <div className="mt-3 flex items-center gap-2 sm:mt-4 sm:gap-3">
          <span className="min-w-[36px] text-[11px] font-semibold text-blue-700 dark:text-blue-300 sm:min-w-[40px] sm:text-xs">
            {currentQuestion + 1}
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-blue-700 to-emerald-600 transition-all duration-500 ease-out"
              style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
            />
          </div>
          <span className="min-w-[24px] text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400 sm:text-xs">
            {totalQuestions}
          </span>
        </div>
      )}
    </header>
  );
}

// Écran de démarrage
function QuizStartScreen({ 
  onStart, 
  isLoading, 
  error,
  availableQuestions,
  chapterTitle,
}: { 
  onStart: () => void; 
  isLoading: boolean; 
  error: string | null;
  availableQuestions?: number;
  chapterTitle: string;
}) {
  return (
    <div className="flex flex-1 items-center justify-center px-3 py-6 sm:px-8 sm:py-12">
      <div className="w-full max-w-3xl px-1 text-center sm:px-6">
        <div className="mx-auto mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 sm:mb-5 sm:px-4 sm:text-sm">
          <BookOpen className="h-4 w-4" />
          <span className="truncate">{chapterTitle}</span>
        </div>

        <h3 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-5xl">
          Prêt à tester tes connaissances ?
        </h3>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-3 sm:text-xl">
          10 questions sélectionnées aléatoirement pour évaluer ta compréhension du chapitre.
        </p>

        <div className="mx-auto mt-5 grid w-full max-w-xl grid-cols-1 gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 sm:mt-6 sm:grid-cols-3 sm:gap-3 sm:text-base">
          <span className="rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900/50">
            {availableQuestions ?? 10} questions
          </span>
          <span className="rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900/50">
            ~5 min
          </span>
          <span className="rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900/50">
            {MIN_SCORE}% pour réussir
          </span>
        </div>

        <div className="mx-auto mt-5 flex w-full max-w-2xl flex-wrap items-center justify-center gap-2 border-y border-slate-200/70 py-3 dark:border-zinc-700/70 sm:mt-6 sm:py-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:bg-zinc-800/80 dark:text-slate-200 sm:px-3 sm:text-sm">
            <Check className="h-3.5 w-3.5" />
            Vrai / Faux
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:bg-zinc-800/80 dark:text-slate-200 sm:px-3 sm:text-sm">
            <Target className="h-3.5 w-3.5" />
            QCM
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:bg-zinc-800/80 dark:text-slate-200 sm:px-3 sm:text-sm">
            <PenLine className="h-3.5 w-3.5" />
            Réponse courte
          </span>
        </div>

        <div className="mt-6 sm:mt-8">
          <Button
            onClick={onStart}
            disabled={isLoading || !!error}
            className="h-12 w-full rounded-xl bg-emerald-950 px-8 text-base font-bold text-white shadow-lg shadow-emerald-900/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-900 disabled:opacity-50 disabled:shadow-none sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Chargement...
              </>
            ) : (
              "Commencer le test →"
            )}
          </Button>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-auto mt-6 w-full max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800 dark:bg-red-950/30">
            <p className="text-center text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Écran de chargement
function QuizLoadingScreen() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
      <div className="w-full max-w-2xl text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
          Evaluation ScoolGui
        </div>

        <p className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Préparation des questions...
        </p>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          Nous sélectionnons les meilleures questions pour évaluer précisément votre compréhension du chapitre.
        </p>

        <div className="mx-auto mt-6 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-200/80 dark:bg-zinc-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-blue-700 to-emerald-600" />
        </div>
      </div>
    </div>
  );
}

// Carte de question
function QuestionCard({ 
  question, 
  selectedAnswer, 
  onAnswerChange,
  questionNumber
}: { 
  question: Question;
  selectedAnswer: string;
  onAnswerChange: (answer: string) => void;
  questionNumber: number;
}) {
  const options = question.type === "TRUE_FALSE" 
    ? ["Vrai", "Faux"] 
    : question.options || [];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Question */}
      <div className="rounded-2xl border border-slate-200/50 bg-white p-4 shadow-sm dark:border-zinc-700/50 dark:bg-zinc-800 sm:p-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20 sm:h-10 sm:w-10">
            <span className="text-white font-bold text-sm">{questionNumber}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                question.type === "QCM" && "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300",
                question.type === "TRUE_FALSE" && "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
                question.type === "TEXT" && "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
              )}>
                {question.type === "QCM" ? "Choix multiple" : question.type === "TRUE_FALSE" ? "Vrai / Faux" : "Réponse libre"}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {question.points} pt{question.points > 1 ? "s" : ""}
              </span>
            </div>
            <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-white sm:text-lg">
              {question.question}
            </p>
          </div>
        </div>
      </div>

      {/* Options ou Textarea */}
      {question.type === "TEXT" ? (
        <textarea
          value={selectedAnswer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder="Écris ta réponse ici..."
          rows={5}
          className="w-full resize-none rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-violet-500 focus:ring-0 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-violet-500 sm:py-4 sm:text-base"
        />
      ) : (
        <div className="grid gap-3">
          {options.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const letter = String.fromCharCode(65 + idx);
            
            return (
              <button
                key={idx}
                onClick={() => onAnswerChange(option)}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-2xl border-2 p-3 transition-all duration-200 sm:gap-4 sm:p-4",
                  isSelected 
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30 shadow-lg shadow-violet-500/10" 
                    : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:border-slate-300 dark:hover:border-zinc-600 hover:shadow-md"
                )}
              >
                <div className={cn(
                  "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-all sm:h-10 sm:w-10",
                  isSelected 
                    ? "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/30" 
                    : "bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-slate-300 group-hover:bg-slate-200 dark:group-hover:bg-zinc-600"
                )}>
                  {letter}
                </div>
                <span className={cn(
                  "flex-1 text-left text-sm font-medium transition-colors sm:text-base",
                  isSelected 
                    ? "text-violet-900 dark:text-violet-100" 
                    : "text-slate-700 dark:text-slate-300"
                )}>
                  {option}
                </span>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Navigation
function QuizNavigation({
  onPrevious,
  onNext,
  onSubmit,
  isFirst,
  isLast,
  hasAnswered,
  isSubmitting
}: {
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  isFirst: boolean;
  isLast: boolean;
  hasAnswered: boolean;
  isSubmitting: boolean;
}) {
  return (
    <div className="flex items-center gap-2 pt-4 sm:justify-between sm:gap-4">
      <Button
        variant="ghost"
        onClick={onPrevious}
        disabled={isFirst}
        className="h-10 rounded-xl px-2.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-zinc-800 sm:h-11 sm:px-4"
      >
        <ChevronLeft className="h-5 w-5 sm:mr-1" />
        <span className="hidden sm:inline">Précédent</span>
      </Button>

      {isLast ? (
        <Button
          onClick={onSubmit}
          disabled={!hasAnswered || isSubmitting}
          className="ml-auto h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 text-sm font-semibold text-white shadow-md shadow-emerald-500/25 disabled:opacity-50 disabled:shadow-none hover:from-emerald-600 hover:to-teal-600 sm:h-11 sm:px-6 sm:text-base"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Correction...
            </>
          ) : (
            <>
              <Check className="w-5 h-5 mr-2" />
              Terminer
            </>
          )}
        </Button>
      ) : (
        <Button
          onClick={onNext}
          disabled={!hasAnswered}
          className="ml-auto h-10 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 px-4 text-sm font-semibold text-white shadow-md shadow-violet-500/25 disabled:opacity-50 disabled:shadow-none hover:from-violet-600 hover:to-purple-600 sm:h-11 sm:px-6 sm:text-base"
        >
          Suivant
          <ChevronRight className="w-5 h-5 ml-1" />
        </Button>
      )}
    </div>
  );
}

// Overlay de correction
function GradingOverlay() {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/92 px-4 backdrop-blur-sm dark:bg-zinc-900/92 sm:px-8">
      <div className="w-full max-w-2xl text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
          Evaluation ScoolGui
        </div>

        <p className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Correction en cours...
        </p>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          L'IA analyse tes réponses pour calculer ton score et générer des retours personnalisés.
        </p>

        <div className="mx-auto mt-6 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-200/80 dark:bg-zinc-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-blue-700 to-emerald-600" />
        </div>
      </div>
    </div>
  );
}

// Écran de résultats
function ResultsScreen({
  score,
  results,
  chapterTitle,
  onRetry,
  onClose,
  isRetrying
}: {
  score: number;
  results: GradingResult[];
  chapterTitle: string;
  onRetry: () => void;
  onClose: () => void;
  isRetrying: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const isPassed = score >= MIN_SCORE;
  
  // Calculer les stats
  const correctCount = results.filter(r => r.isCorrect === true || r.score >= 50).length;
  const totalCount = results.length;

  const toggleQuestion = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
        {/* Score Card */}
        <div className={cn(
          "overflow-hidden rounded-3xl p-5 sm:p-6",
          isPassed 
            ? "bg-gradient-to-br from-emerald-500 to-teal-600" 
            : "bg-gradient-to-br from-amber-500 to-orange-600"
        )}>
          <div>
            <div className="mb-5">
              <p className="mb-1 text-sm font-medium text-white/85">Résultat</p>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-black leading-none text-white sm:text-5xl">{Math.round(score)}</span>
                <span className="pb-1 text-xl font-semibold text-white/80 sm:text-2xl">%</span>
              </div>
              <p className="mt-2 text-sm text-white/80">
                {correctCount}/{totalCount} réponses correctes
              </p>
            </div>

            {/* Progress bar */}
            <div className="relative mb-4 h-3 overflow-hidden rounded-full bg-white/20">
              <div 
                className="absolute left-0 top-0 h-full rounded-full bg-white transition-all duration-1000"
                style={{ width: `${score}%` }}
              />
              <div 
                className="absolute top-1/2 h-5 w-0.5 bg-white/60 -translate-y-1/2"
                style={{ left: `${MIN_SCORE}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-white/80">Seuil requis: {MIN_SCORE}%</span>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold",
                isPassed ? "bg-white text-emerald-700" : "bg-white text-amber-700"
              )}>
                {isPassed ? "VALIDÉ" : "À RETENTER"}
              </span>
            </div>
          </div>
        </div>

        {/* Message */}
        <div className={cn(
          "rounded-2xl p-4 border",
          isPassed 
            ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800" 
            : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800"
        )}>
          <p className={cn(
            "text-sm font-medium",
            isPassed ? "text-emerald-800 dark:text-emerald-200" : "text-amber-800 dark:text-amber-200"
          )}>
            {isPassed 
              ? "Excellent travail. Le chapitre suivant est maintenant débloqué." 
              : "Le score requis n'est pas encore atteint. Relance un quiz pour progresser."}
          </p>
        </div>

        {/* Toggle détails */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2"
        >
          <span>{showDetails ? "Masquer les réponses" : "Voir les réponses détaillées"}</span>
          <ChevronDown className={cn(
            "w-4 h-4 transition-transform duration-300",
            showDetails && "rotate-180"
          )} />
        </button>

        {/* FAQ-style Questions List */}
        {showDetails && (
          <div className="space-y-2">
            {results.map((result, idx) => {
              const isCorrect = result.isCorrect === true || result.score >= 50;
              const scorePercent = Math.round(result.score);
              const isExpanded = expandedIndex === idx;
              
              return (
                <div 
                  key={idx}
                  className={cn(
                    "rounded-2xl overflow-hidden border transition-all duration-300",
                    isCorrect 
                      ? "border-emerald-200 dark:border-emerald-800" 
                      : "border-red-200 dark:border-red-800",
                    isExpanded && "shadow-lg"
                  )}
                >
                  {/* Question Header - Clickable */}
                  <button
                    onClick={() => toggleQuestion(idx)}
                    className={cn(
                      "w-full px-4 py-3 flex items-center gap-3 transition-colors text-left",
                      isCorrect 
                        ? "bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50" 
                        : "bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50"
                    )}
                  >
                    {/* Numéro + Status */}
                    <div className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white",
                      isCorrect ? "bg-emerald-500" : "bg-red-500"
                    )}>
                      {idx + 1}
                    </div>
                    
                    {/* Question text */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase",
                          result.type === "QCM" && "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300",
                          result.type === "TRUE_FALSE" && "bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300",
                          result.type === "TEXT" && "bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300"
                        )}>
                          {result.type === "QCM" ? "QCM" : result.type === "TRUE_FALSE" ? "V/F" : "TEXTE"}
                        </span>
                        <span className={cn(
                          "text-xs font-bold",
                          isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                        )}>
                          {scorePercent}%
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-2">
                        {result.question}
                      </p>
                    </div>
                    
                    {/* Chevron */}
                    <ChevronDown className={cn(
                      "w-5 h-5 flex-shrink-0 text-slate-400 transition-transform duration-300",
                      isExpanded && "rotate-180"
                    )} />
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-4 py-4 bg-white dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800 space-y-4 animate-in slide-in-from-top-2 duration-200">
                      {/* Ta réponse */}
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Ta réponse
                        </p>
                        <div className={cn(
                          "p-3 rounded-xl text-sm",
                          isCorrect 
                            ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200" 
                            : "bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-200"
                        )}>
                          {result.userAnswer || "(Pas de réponse)"}
                        </div>
                      </div>

                      {/* Réponse attendue - seulement si incorrect */}
                      {!isCorrect && result.correctAnswer && (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Réponse attendue
                          </p>
                          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-sm text-emerald-800 dark:text-emerald-200 font-medium">
                            {result.correctAnswer}
                          </div>
                        </div>
                      )}

                      {/* Explication / Conseil */}
                      {(result.aiExplanation || result.explanation) && (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            Explication
                          </p>
                          <div className="p-3 rounded-xl bg-violet-50 dark:bg-violet-950/20 text-sm text-violet-900 dark:text-violet-100 leading-relaxed">
                            {result.aiExplanation || result.explanation}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div className={cn("grid gap-2 pt-4", isPassed ? "grid-cols-[minmax(0,1fr)_auto_auto]" : "grid-cols-[minmax(0,1fr)_auto")}>
          {isPassed ? (
            <>
              <Button
                onClick={onClose}
                className="flex-1 py-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold shadow-lg shadow-emerald-500/30"
              >
                Continuer
              </Button>
              <ShareResult compact title={`quiz « ${chapterTitle} »`} score={Math.round(score)} />
              <Button
                onClick={onRetry}
                disabled={isRetrying}
                variant="outline"
                className="px-5 py-6 rounded-2xl border-2"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={onRetry}
                disabled={isRetrying}
                className="min-w-0 py-6 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white font-semibold shadow-lg shadow-violet-500/30"
              >
                {isRetrying ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Chargement...
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Réessayer
                  </>
                )}
              </Button>
              <ShareResult compact title={`quiz « ${chapterTitle} »`} score={Math.round(score)} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export function QuizModal({
  open,
  onOpenChange,
  chapter,
  courseTitle,
  onQuizSuccess,
}: QuizModalProps) {
  // États
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [gradingResults, setGradingResults] = useState<GradingResult[] | null>(null);
  const [gradingLoading, setGradingLoading] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [availableQuestions, setAvailableQuestions] = useState<number | undefined>();

  // Reset quand on ferme
  useEffect(() => {
    if (!open) {
      setQuizData(null);
      setAnswers({});
      setCurrentIndex(0);
      setSubmitted(false);
      setScore(null);
      setGradingResults(null);
      setQuizError(null);
    }
  }, [open]);

  // Démarrer le quiz
  const handleStartQuiz = useCallback(async () => {
    setLoadingQuiz(true);
    setQuizError(null);
    
    try {
      const res = await fetch("/api/virtual-quiz/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: chapter.id,
          questionCount: 10,
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erreur lors du chargement");
      }
      
      const data = await res.json();
      setQuizData(data);
      setAvailableQuestions(data.availableQuestions);
      setStartTime(Date.now());
      setCurrentIndex(0);
      setAnswers({});
      setSubmitted(false);
      setScore(null);
      setGradingResults(null);
    } catch (e: any) {
      setQuizError(e.message);
    }
    setLoadingQuiz(false);
  }, [chapter.id]);

  // Répondre
  const handleAnswerChange = (answer: string) => {
    setAnswers(prev => ({ ...prev, [currentIndex]: answer }));
  };

  // Navigation
  const handlePrevious = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (quizData && currentIndex < quizData.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // Soumettre
  const handleSubmit = async () => {
    if (!quizData) return;
    
    setGradingLoading(true);
    setSubmitted(true);
    
    const timeTaken = startTime ? Math.round((Date.now() - startTime) / 1000) : null;
    const answersPayload = quizData.questions.map((q, idx) => ({
      questionId: q.id,
      userAnswer: answers[idx] || "",
    }));
    
    try {
      const res = await fetch("/api/virtual-quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: quizData.attemptId,
          answers: answersPayload,
          timeTaken,
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erreur lors de la correction");
      }
      
      const result = await res.json();
      setScore(result.percentage);
      setGradingResults(result.results);
      
      if (result.percentage >= MIN_SCORE && onQuizSuccess) {
        await onQuizSuccess();
      }
    } catch (err: any) {
      setQuizError(err.message);
    } finally {
      setGradingLoading(false);
    }
  };

  // Retry
  const handleRetry = async () => {
    setQuizData(null);
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setScore(null);
    setGradingResults(null);
    setQuizError(null);
    await handleStartQuiz();
  };

  // Vérifier si répondu
  const hasAnswered = answers[currentIndex] !== undefined && answers[currentIndex] !== "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-none h-[95dvh] w-[calc(100vw-0.75rem)] p-0 gap-0 bg-transparent border-0 shadow-none overflow-hidden sm:h-[min(90vh,920px)] sm:w-[min(98vw,1120px)] sm:rounded-2xl [&>button]:hidden">
        <DialogTitle className="sr-only">Quiz - {chapter.title}</DialogTitle>
        <DialogDescription className="sr-only">
          Quiz pour le chapitre {chapter.title} du cours {courseTitle}
        </DialogDescription>
        
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[18px] border border-slate-200/70 bg-gradient-to-b from-white via-slate-50 to-slate-100 shadow-[0_28px_80px_-30px_rgba(15,23,42,0.45)] dark:border-zinc-700/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950 sm:rounded-[22px]">
          
          {/* Header */}
          <QuizHeader 
            chapterTitle={chapter.title}
            onClose={() => onOpenChange(false)}
            currentQuestion={quizData && !submitted ? currentIndex : undefined}
            totalQuestions={quizData?.questions.length}
            showProgress={!!quizData && !submitted}
          />

          {/* Grading Overlay */}
          {gradingLoading && <GradingOverlay />}

          {/* Content */}
          {!quizData && !loadingQuiz && (
            <QuizStartScreen 
              onStart={handleStartQuiz}
              isLoading={loadingQuiz}
              error={quizError}
              availableQuestions={availableQuestions}
              chapterTitle={chapter.title}
            />
          )}

          {loadingQuiz && <QuizLoadingScreen />}

          {quizData && !loadingQuiz && !submitted && (
            <div className="flex-1 overflow-y-auto">
              <div className="px-3 py-4 sm:px-4 sm:py-6 md:px-6">
                <div className="mx-auto w-full max-w-xl">
                  <QuestionCard
                    question={quizData.questions[currentIndex]}
                    selectedAnswer={answers[currentIndex] || ""}
                    onAnswerChange={handleAnswerChange}
                    questionNumber={currentIndex + 1}
                  />
                  
                  <QuizNavigation
                    onPrevious={handlePrevious}
                    onNext={handleNext}
                    onSubmit={handleSubmit}
                    isFirst={currentIndex === 0}
                    isLast={currentIndex === quizData.questions.length - 1}
                    hasAnswered={hasAnswered}
                    isSubmitting={gradingLoading}
                  />
                </div>
              </div>
            </div>
          )}

          {submitted && score !== null && gradingResults && (
            <ResultsScreen
              score={score}
              results={gradingResults}
              chapterTitle={chapter.title}
              onRetry={handleRetry}
              onClose={() => onOpenChange(false)}
              isRetrying={loadingQuiz}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
