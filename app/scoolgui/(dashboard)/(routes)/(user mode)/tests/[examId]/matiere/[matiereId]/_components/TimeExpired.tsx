"use client";

import React from "react";
import { AlertCircle } from "lucide-react";

const TimeExpired = ({ onNext }: { onNext: () => void }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4">
      <div className="  rounded-lg p-8 text-center max-w-md">
        <AlertCircle className="text-red-500 w-16 h-16 mx-auto mb-4 animate-pulse" />
        <h2 className="text-2xl font-semibold">⏳ Temps écoulé !</h2>
        <div className="flex flex-col opacity-70">
          <p className="mt-2">
            Vous avez dépassé le temps imparti pour cette question.
          </p>
          <p className="mt-1">
            Cliquez sur <span className="font-bold">&quot;Suivant&quot;</span> pour continuer.
          </p>
        </div>

        
      </div>
    </div>
  );
};

export default TimeExpired;
