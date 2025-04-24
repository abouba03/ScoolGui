"use client";

import QuillViewer from "@/components/QuillViewer";
import React from "react";

interface QCMQuestionProps {
  options: { id: string; texte: string }[];
  onAnswer: (answer: string) => void;
}

const QCMQuestion: React.FC<QCMQuestionProps> = ({ options, onAnswer }) => {
  return (
    <div className="space-y-4">
      {options.map((option) => (
        <div
          key={option.id}
          className="flex items-center p-3  border border-slate-600 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => onAnswer(option.texte)}
        >
          <input
            type="checkbox"
            value={option.texte}
            onChange={() => onAnswer(option.texte)}
            className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
          />
            <QuillViewer
            html={ option.texte || ""}
            className="ml-3  cursor-pointer flex-1"
          />
        </div>
      ))}
    </div>
  );
};

export default QCMQuestion;