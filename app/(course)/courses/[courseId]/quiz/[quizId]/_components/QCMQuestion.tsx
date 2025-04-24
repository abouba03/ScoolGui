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
      {options.map((option) => {
        const isSelected = selectedOption === option.text;
        return (
          <div
            key={option.id}
            className={`p-3 rounded-lg cursor-pointer transition border 
              ${
                isSelected
                  ? "bg-primary/10 border-primary text-primary font-semibold"
                  : "bg-background border-border hover:shadow-sm hover:bg-muted"
              }`}
            onClick={() => handleClick(option.text)}
          >
            {option.text}
          </div>
        );
      })}
    </div>
  );
};

export default QCMQuestion;
