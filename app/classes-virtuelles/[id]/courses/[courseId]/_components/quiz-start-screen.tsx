"use client";

import { Button } from "@/components/ui/button";

interface QuizStartScreenProps {
  onStart: () => void;
  isLoading: boolean;
  error: string | null;
  customMessage?: string;
}

export function QuizStartScreen({ onStart, isLoading, error, customMessage }: QuizStartScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-16 px-4">
      
      {/* Header avec barre décorative */}
      <div className="w-16 h-1 bg-gradient-to-r from-gray-900 via-gray-600 to-gray-400 rounded-full" />

      {/* Contenu texte clean */}
      <div className="text-center max-w-md">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
          Prêt pour le quiz?
        </h3>
        <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
          {customMessage || "10 questions aléatoires pour tester ta compréhension du chapitre. Commence quand tu veux!"}
        </p>
      </div>

      {/* CTA Button - Sans icône */}
      <Button
        onClick={onStart}
        disabled={isLoading || !!customMessage}
        className="px-10 py-3 rounded-full bg-gradient-to-r from-gray-900 to-gray-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-50 text-base"
      >
        {isLoading ? "Chargement..." : customMessage ? "Indisponible" : "Commencer"}
      </Button>

      {/* Error message */}
      {error && (
        <div className="w-full max-w-md px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <p className="font-semibold mb-1">Erreur</p>
          <p>{error}</p>
        </div>
      )}

      {/* Info subtile */}
      <p className="text-xs text-gray-500 mt-4">
        ✓ Questions adaptées • ✓ Temps illimité
      </p>
    </div>
  );
}
