"use client";

export function QuizGradingOverlay() {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-2xl">
      <div className="flex flex-col items-center gap-4 bg-white/95 dark:bg-gray-900/95 rounded-2xl px-6 py-8 shadow-2xl">
        <div className="animate-spin">
          <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-gray-900"></div>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-900">Correction en cours</p>
          <p className="text-xs text-gray-600 mt-1">Analyse de tes réponses...</p>
        </div>
      </div>
    </div>
  );
}
