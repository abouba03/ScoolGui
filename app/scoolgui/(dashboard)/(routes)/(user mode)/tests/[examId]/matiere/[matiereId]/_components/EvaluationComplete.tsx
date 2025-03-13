//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(user mode)\tests\[examId]\matiere\[matiereId]\_components\EvaluationComplete.tsx
"use client";

import React from "react";
import { CheckCircle } from "lucide-react";

const EvaluationCompleted = ({
  totalQuestions,
  timeSpent,
}: {
  totalQuestions: number;
  timeSpent: number;
}) => {
  return (
    <div className="flex flex-col items-center justify-center my-14 h-full px-4">
      <div className="bg-white shadow-md rounded-lg p-8 text-center max-w-md">
        <CheckCircle className="text-green-500 w-16 h-16 mx-auto mb-4 animate-bounce" />
        <h2 className="text-2xl font-semibold text-gray-800">🎉 Évaluation terminée !</h2>
        <p className="text-gray-600 mt-2">Merci d&apos;avoir complété cette évaluation.</p>

        <div className="mt-6 space-y-3">
          <div className="bg-gray-200 px-2 py-2 rounded-md">
            <span className="text-gray-700 font-medium">📋 Nombre de questions :</span> {totalQuestions}
          </div>
          <div className="bg-gray-200 px-4 py-2 rounded-md">
            <span className="text-gray-700 font-medium">⏳ Temps écoulé :</span> {Math.floor(timeSpent / 60)}m {timeSpent % 60}s
          </div>
        </div>

        <button
          onClick={() => window.location.href = "/scoolgui/tests"}
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
        >
          Retour au tableau de bord
        </button>
      </div>
    </div>
  );
};

export default EvaluationCompleted;
