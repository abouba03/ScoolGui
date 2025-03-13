"use client";

import React, { useState } from "react";

interface QCMQuestionProps {
  options: { id: string; text: string }[];
  onAnswer: (answer: string) => void;
}

const QCMQuestion: React.FC<QCMQuestionProps> = ({ options, onAnswer }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const handleClick = (answer: string) => {
    setSelectedOption(answer);
    onAnswer(answer);
  };

  return (
    <div className="space-y-3">
      {options.map((option) => (
        <div
          key={option.id}
          className={`p-3 border rounded-lg cursor-pointer transition ${
            selectedOption === option.text
              ? "bg-blue-100 border-blue-600 text-blue-700"
              : "bg-white border-gray-300 hover:shadow-md"
          }`}
          onClick={() => handleClick(option.text)}
        >
          {option.text}
        </div>
      ))}
    </div>
  );
};

export default QCMQuestion;
