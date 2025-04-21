"use client";

import React, { useState } from "react";

interface TrueFalseQuestionProps {
  onAnswer: (answer: string) => void;
}

const TrueFalseQuestion: React.FC<TrueFalseQuestionProps> = ({ onAnswer }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const handleClick = (answer: string) => {
    setSelectedOption(answer); // Met à jour l'option sélectionnée
    onAnswer(answer); // Transmet la réponse à la fonction parente
  };

  return (
    <div className="flex justify-center space-x-6">
      {/* Option "Vrai" */}
      <div
        className={`flex items-center justify-center p-2 border rounded-lg shadow-sm cursor-pointer w-28 text-center transition-all
          ${
            selectedOption === "true"
              ? "bg-primary/10 border-gray-200" // Style pour l'option sélectionnée
              : "border border-primary/10 hover:shadow-md" // Style par défaut
          }`}
        onClick={() => handleClick("true")}
      >
        <span className="font-medium">Vrai</span>
      </div>

      {/* Option "Faux" */}
      <div
        className={`flex items-center justify-center px-6 border rounded-lg shadow-sm cursor-pointer w-32 text-center transition-all
          ${
            selectedOption === "false"
            ? "bg-primary/10 border-gray-200" // Style pour l'option sélectionnée
              : "border border-primary/10 hover:shadow-md" // Style par défaut
          }`}
        onClick={() => handleClick("false")}
      >
        <span className="font-medium">Faux</span>
      </div>
    </div>
  );
};

export default TrueFalseQuestion;