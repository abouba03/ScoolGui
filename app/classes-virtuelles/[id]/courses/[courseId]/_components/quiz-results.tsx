"use client";

import React from "react";
import QuillViewer from "@/components/QuillViewer";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { ShareResult } from "@/components/share-result";

export default function QuizResults({
  score,
  minScore,
  feedback,
  gradingLoading,
  showDetails,
  setShowDetails,
  onOpenChange,
  handleRetry,
  gradingResults,
}: {
  score: number | null;
  minScore: number;
  feedback: string;
  gradingLoading: boolean;
  showDetails: boolean;
  setShowDetails: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenChange: (o: boolean) => void;
  handleRetry: () => Promise<void> | void;
  gradingResults: any[] | null;
}) {
  const percent = score ?? 0;
  const isPassed = score !== null && score >= minScore;
  const [showFullFeedback, setShowFullFeedback] = React.useState(false);
  const previewLength = 180;
  const needsTruncate = Boolean(feedback && feedback.length > previewLength);
  const previewText = needsTruncate ? `${feedback.slice(0, previewLength).trim()}…` : feedback;
  
  return (
    <div className="space-y-4 w-full">
      
      {/* Score Card - Minimaliste & Pro */}
      <div className={`rounded-2xl backdrop-blur-sm transition-all overflow-hidden ${
        isPassed
          ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-300/30"
          : "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-300/30"
      }`}>
        
        {/* Barre de couleur top */}
        <div className={`h-1 ${isPassed ? "bg-gradient-to-r from-emerald-500 to-teal-500" : "bg-gradient-to-r from-amber-500 to-orange-500"}`} />
        
        {/* Contenu */}
        <div className="p-4 space-y-3">
          
          {/* Score Principal */}
          <div className="flex items-baseline gap-2">
            <div className="text-4xl md:text-5xl font-bold text-gray-900">
              <QuillViewer html={`${percent}<span class="ql-formula" data-value="\\%"></span>`} className="m-0 p-0" />
            </div>
          </div>

          {/* Barre de progression */}
          <div className="w-full bg-gray-200 rounded-full h-1 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isPassed 
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500" 
                  : "bg-gradient-to-r from-amber-500 to-orange-500"
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>

          {/* Statut & Seuil */}
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-semibold ${
                isPassed ? "text-emerald-700" : "text-amber-700"
              }`}>
                {isPassed ? "✓ Chapitre débloqué" : "⚠ Score insuffisant"}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {isPassed ? "Bravo! Vous avez réussi ce chapitre." : `Vous avez besoin de ${minScore}% pour réussir.`}
              </p>
            </div>
          </div>

          {/* Feedback Message (preview + Lire la suite) */}
          {feedback && (
            <div className={`text-sm p-2 rounded-lg border-l-4 ${
              isPassed
                ? "bg-emerald-50/60 border-emerald-400 text-emerald-800"
                : "bg-amber-50/60 border-amber-400 text-amber-800"
            }`}>
              <div className="leading-relaxed text-sm">
                <QuillViewer html={showFullFeedback ? (feedback || "") : (previewText || "")} className="m-0 p-0" />
              </div>
              {needsTruncate && (
                <button
                  onClick={() => setShowFullFeedback((s) => !s)}
                  className="mt-2 inline-block text-sm font-semibold text-gray-700 hover:underline"
                >
                  {showFullFeedback ? "Réduire" : "Lire la suite"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Details Toggle & Display */}
      <div className="space-y-3">
        
        {/* Toggle Button */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          disabled={gradingLoading}
          className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-300/50 hover:bg-white/70 transition-all text-sm font-medium text-gray-700 disabled:opacity-50"
        >
          {showDetails ? "↑ Masquer les détails" : "↓ Voir les détails"}
        </button>

        {/* Details Section - Compact */}
        {showDetails && (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {gradingResults && gradingResults.length > 0 ? (
              gradingResults.map((result: any, idx: number) => {
                const isCorrect = result.correct || (result.score && result.score >= 0.55);
                return (
                  <div 
                    key={idx}
                    className={`rounded-lg p-2 border-l-4 transition-all ${
                      isCorrect
                        ? "bg-emerald-50/50 border-emerald-400 "
                        : "bg-orange-50/50 border-orange-400"
                    }`}
                  >
                    {/* Header avec Q# et Icône */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                        )}
                        <span className="text-sm font-bold text-gray-900">
                          Q{result.index + 1} • {result.type?.toUpperCase() || "QUESTION"}
                        </span>
                      </div>
                      {typeof result.score === 'number' && (
                        <span className={`text-sm font-semibold ${
                          isCorrect ? "text-emerald-700" : "text-orange-700"
                        }`}>
                          {Math.round(result.score * 100)}%
                        </span>
                      )}
                    </div>

                    {/* Question Text - Compact */}
                    <div className="text-sm text-gray-700 mb-2 font-medium">
                      <QuillViewer html={String(result.question || "")} className="m-0 p-0" />
                    </div>

                    {/* Réponses - Format Compact */}
                    <div className="space-y-1 text-sm">
                      <div className="flex gap-2">
                        <span className="font-semibold text-gray-600 min-w-fit">Vous:</span>
                        <span className="text-gray-800"><QuillViewer html={String(result.studentAnswer || "—")} className="m-0 p-0" /></span>
                      </div>
                      {!isCorrect && (
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-600 min-w-fit">Attendu:</span>
                          <span className="text-gray-800 font-medium"><QuillViewer html={String(result.expected || "—")} className="m-0 p-0" /></span>
                        </div>
                      )}
                      {result.explanation && (
                        <div className="mt-1 pt-1 border-t border-gray-300/30 text-gray-700 italic text-sm">
                          <QuillViewer html={String(result.explanation)} className="m-0 p-0" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6 text-xs text-gray-500">
                Détails des réponses à venir...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 pt-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        {isPassed ? (
          <>
            <Button
              onClick={() => onOpenChange(false)}
              disabled={gradingLoading}
              className="min-w-0 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-50"
            >
              Continuer
            </Button>
            {score !== null && <ShareResult compact title="quiz de chapitre" score={Math.round(percent)} />}
            <Button
              onClick={handleRetry}
              disabled={gradingLoading}
              variant="ghost"
              className="col-span-2 w-full rounded-full border border-gray-300 hover:bg-white/50 transition-all sm:col-span-1 sm:w-auto"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Refaire
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={handleRetry}
              disabled={gradingLoading}
              className="min-w-0 rounded-full bg-gradient-to-r from-gray-900 to-gray-700 text-white font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Réessayer
            </Button>
            {score !== null && <ShareResult compact title="quiz de chapitre" score={Math.round(percent)} />}
            <Button
              onClick={() => onOpenChange(false)}
              disabled={gradingLoading}
              variant="ghost"
              className="col-span-2 w-full rounded-full border border-gray-300 hover:bg-white/50 transition-all sm:col-span-1 sm:w-auto"
            >
              Fermer
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
