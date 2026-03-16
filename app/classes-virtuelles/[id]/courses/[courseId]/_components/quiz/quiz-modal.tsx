"use client";

import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight, ChevronDown, Check, Loader2, RotateCcw, Trophy, Target, Clock, Sparkles} from "lucide-react";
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
const ACCENT_COLOR = "#7c3aed"; // Violet moderne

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
    <header className="shrink-0 relative px-4 py-4 bg-white dark:bg-zinc-900 border-b border-slate-200/50 dark:border-zinc-800">
      {/* Accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500" />
      
      <div className="flex items-center justify-between">
        <div className="w-10" />
        
        <div className="flex-1 text-center">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Quiz</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[200px] mx-auto">
            {chapterTitle}
          </p>
        </div>
      </div>
      
      {/* Progress bar */}
      {showProgress && currentQuestion !== undefined && totalQuestions && (
        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 min-w-[40px]">
            {currentQuestion + 1}/{totalQuestions}
          </span>
          <div className="flex-1 h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
            />
          </div>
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
  availableQuestions
}: { 
  onStart: () => void; 
  isLoading: boolean; 
  error: string | null;
  availableQuestions?: number;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      {/* Icon animé */}
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-violet-500/30">
          <Target className="w-12 h-12 text-white" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center animate-bounce">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Texte */}
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 text-center">
        Prêt à tester tes connaissances ?
      </h3>
      <p className="text-slate-600 dark:text-slate-400 text-center max-w-sm mb-2">
        10 questions sélectionnées aléatoirement pour évaluer ta compréhension du chapitre.
      </p>
      
      {availableQuestions !== undefined && (
        <p className="text-xs text-slate-500 dark:text-slate-500 mb-8">
          {availableQuestions} questions disponibles dans la banque
        </p>
      )}

      {/* Stats preview */}
      <div className="flex gap-4 mb-8">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800">
          <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <span className="text-sm font-medium text-violet-700 dark:text-violet-300">Temps illimité</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">60% requis</span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full max-w-sm mb-6 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-700 dark:text-red-300 text-center">{error}</p>
        </div>
      )}

      {/* CTA */}
      <Button
        onClick={onStart}
        disabled={isLoading || !!error}
        className="px-8 py-6 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold text-lg shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:shadow-none"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Chargement...
          </>
        ) : (
          "Commencer le quiz"
        )}
      </Button>
    </div>
  );
}

// Écran de chargement
function QuizLoadingScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse">
          <Loader2 className="w-10 h-10 text-white animate-spin" />
        </div>
      </div>
      <p className="mt-6 text-slate-600 dark:text-slate-400 font-medium">
        Préparation des questions...
      </p>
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
    <div className="space-y-6">
      {/* Question */}
      <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-sm border border-slate-200/50 dark:border-zinc-700/50">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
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
            <p className="text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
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
          className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 dark:focus:border-violet-500 focus:ring-0 transition-colors resize-none text-base"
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
                  "group flex items-center gap-4 w-full p-4 rounded-2xl border-2 transition-all duration-200",
                  isSelected 
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30 shadow-lg shadow-violet-500/10" 
                    : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:border-slate-300 dark:hover:border-zinc-600 hover:shadow-md"
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all",
                  isSelected 
                    ? "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/30" 
                    : "bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-slate-300 group-hover:bg-slate-200 dark:group-hover:bg-zinc-600"
                )}>
                  {letter}
                </div>
                <span className={cn(
                  "flex-1 text-left font-medium transition-colors",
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
    <div className="flex items-center justify-between gap-4 pt-4">
      <Button
        variant="ghost"
        onClick={onPrevious}
        disabled={isFirst}
        className="rounded-xl px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30"
      >
        <ChevronLeft className="w-5 h-5 mr-1" />
        Précédent
      </Button>

      {isLast ? (
        <Button
          onClick={onSubmit}
          disabled={!hasAnswered || isSubmitting}
          className="rounded-xl px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold shadow-lg shadow-emerald-500/30 disabled:opacity-50 disabled:shadow-none"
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
          className="rounded-xl px-6 py-2 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white font-semibold shadow-lg shadow-violet-500/30 disabled:opacity-50 disabled:shadow-none"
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
    <div className="absolute inset-0 z-50 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm flex flex-col items-center justify-center">
      <div className="relative">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-violet-500/30 animate-pulse">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
      </div>
      <p className="mt-6 text-xl font-semibold text-slate-900 dark:text-white">
        Correction en cours...
      </p>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        L'IA analyse tes réponses
      </p>
      <div className="mt-8 flex gap-1">
        {[0, 1, 2].map((i) => (
          <div 
            key={i}
            className="w-3 h-3 rounded-full bg-violet-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

// Écran de résultats
function ResultsScreen({
  score,
  results,
  onRetry,
  onClose,
  isRetrying
}: {
  score: number;
  results: GradingResult[];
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
      <div className="px-6 py-8 space-y-6">
        {/* Score Card */}
        <div className={cn(
          "relative overflow-hidden rounded-3xl p-6",
          isPassed 
            ? "bg-gradient-to-br from-emerald-500 to-teal-600" 
            : "bg-gradient-to-br from-amber-500 to-orange-600"
        )}>
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white/80 text-sm font-medium mb-1">Ton score</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold text-white">{Math.round(score)}</span>
                  <span className="text-2xl text-white/80">%</span>
                </div>
              </div>
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center",
                isPassed ? "bg-white/20" : "bg-white/20"
              )}>
                {isPassed ? (
                  <Trophy className="w-8 h-8 text-white" />
                ) : (
                  <Target className="w-8 h-8 text-white" />
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="relative h-3 bg-white/20 rounded-full overflow-hidden mb-4">
              <div 
                className="absolute left-0 top-0 h-full bg-white rounded-full transition-all duration-1000"
                style={{ width: `${score}%` }}
              />
              <div 
                className="absolute top-1/2 h-5 w-0.5 bg-white/60 -translate-y-1/2"
                style={{ left: `${MIN_SCORE}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-white/80">
                {correctCount}/{totalCount} réponses correctes
              </span>
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold",
                isPassed ? "bg-white text-emerald-700" : "bg-white text-amber-700"
              )}>
                {isPassed ? "RÉUSSI ✓" : `${MIN_SCORE}% requis`}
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
              ? "🎉 Bravo ! Tu as débloqué le chapitre suivant." 
              : "💪 Continue à étudier et réessaie. Tu peux y arriver !"}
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
        <div className="flex gap-3 pt-4">
          {isPassed ? (
            <>
              <Button
                onClick={onClose}
                className="flex-1 py-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold shadow-lg shadow-emerald-500/30"
              >
                Continuer
              </Button>
              <Button
                onClick={onRetry}
                disabled={isRetrying}
                variant="outline"
                className="px-6 py-6 rounded-2xl border-2"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
            </>
          ) : (
            <Button
              onClick={onRetry}
              disabled={isRetrying}
              className="flex-1 py-6 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white font-semibold shadow-lg shadow-violet-500/30"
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
    await handleStartQuiz();
  };

  // Vérifier si répondu
  const hasAnswered = answers[currentIndex] !== undefined && answers[currentIndex] !== "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] md:h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl overflow-hidden">
        <DialogTitle className="sr-only">Quiz - {chapter.title}</DialogTitle>
        <DialogDescription className="sr-only">
          Quiz pour le chapitre {chapter.title} du cours {courseTitle}
        </DialogDescription>
        
        <div className="relative w-full h-full flex flex-col bg-[#fafafa] dark:bg-zinc-900 rounded-2xl overflow-hidden">
          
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
            />
          )}

          {loadingQuiz && <QuizLoadingScreen />}

          {quizData && !loadingQuiz && !submitted && (
            <div className="flex-1 overflow-y-auto">
              <div className="px-4 md:px-6 py-6">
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
