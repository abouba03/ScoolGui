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
        className={`p-3 border rounded-lg cursor-pointer transition ${
          selectedOption === "true"
            ? "bg-green-100 border-green-600 text-green-700"
            : "bg-white border-gray-300 hover:shadow-md"
        }`}
        onClick={() => handleClick("true")}
      >
        Vrai
      </div>

      {/* ❌ Faux */}
      <div
        className={`p-3 border rounded-lg cursor-pointer transition ${
          selectedOption === "false"
            ? "bg-red-100 border-red-600 text-red-700"
            : "bg-white border-gray-300 hover:shadow-md"
        }`}
        onClick={() => handleClick("false")}
      >
        Faux
      </div>
    </div>
  );
};

export default TrueFalseQuestion;
