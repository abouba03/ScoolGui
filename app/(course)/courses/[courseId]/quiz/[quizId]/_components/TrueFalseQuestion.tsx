"use client";

import React, { useState } from "react";

interface TrueFalseQuestionProps {
  onAnswer: (answer: string) => void;
}

const TrueFalseQuestion: React.FC<TrueFalseQuestionProps> = ({ onAnswer }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const handleClick = (answer: string) => {
    setSelectedOption(answer);
    onAnswer(answer);
  };

  return (
    <div className="flex justify-center space-x-6">
      {/* ✅ Vrai */}
      <div
        className={`p-3 rounded-lg cursor-pointer border transition text-center min-w-[100px]
          ${
            selectedOption === "true"
              ? "bg-green-100 dark:bg-green-900 border-green-600 text-green-800 dark:text-green-100"
              : "bg-background border-border hover:bg-muted"
          }`}
        onClick={() => handleClick("true")}
      >
        Vrai
      </div>

      {/* ❌ Faux */}
      <div
        className={`p-3 rounded-lg cursor-pointer border transition text-center min-w-[100px]
          ${
            selectedOption === "false"
              ? "bg-red-100 dark:bg-red-900 border-red-600 text-red-800 dark:text-red-100"
              : "bg-background border-border hover:bg-muted"
          }`}
        onClick={() => handleClick("false")}
      >
        Faux
      </div>
    </div>
  );
};

export default TrueFalseQuestion;
