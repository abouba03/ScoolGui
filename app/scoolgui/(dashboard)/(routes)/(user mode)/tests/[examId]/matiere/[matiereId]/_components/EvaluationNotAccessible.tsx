"use client";

import React from "react";
import { AlertCircle } from "lucide-react";

const EvaluationNotAccessible = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full my-auto px-4">
      <div className="bg-white shadow-md rounded-lg p-8 text-center max-w-md">
        <AlertCircle className="text-yellow-500 w-16 h-16 mx-auto mb-4 animate-pulse" />
        <h2 className="text-2xl font-semibold text-gray-800">Accès refusé</h2>
        <p className="text-gray-600 mt-2">
          Vous avez déjà une évaluation en attente ou validée pour cette matière.
        </p>
        <p className="text-gray-600 mt-2">
          Vous ne pouvez pas accéder à cette évaluation pour le moment.
        </p>

        <div className="mt-6 space-y-3">
          <div className="bg-gray-200 px-4 py-2 rounded-md">
            <span className="text-gray-700 font-medium">📋 Statut :</span> En attente ou validée
          </div>
        </div>

        <button
          onClick={() => (window.location.href = "/scoolgui/tests")}
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
        >
          Retour au menu
        </button>
      </div>
    </div>
  );
};

export default EvaluationNotAccessible;