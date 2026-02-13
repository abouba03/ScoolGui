"use client";

import { QCMOptions } from "./qcm-options";
import { TrueFalseOptions } from "./true-false-options";
import { TextInputAnswer } from "./text-input-answer";
import QuillViewer from "@/components/QuillViewer";

interface QuestionCardProps {
  question: {
    type: "qcm" | "vrai-faux" | "texte";
    text: string;
    options?: string[];
  };
  selectedAnswer: string | undefined;
  onAnswerChange: (answer: string) => void;
  submitted: boolean;
}

export function QuestionCard({
  question,
  selectedAnswer,
  onAnswerChange,
  submitted,
}: QuestionCardProps) {
  const getTypeLabel = (type: string) => {
    switch (type) {
      case "qcm":
        return "Choix Multiple";
      case "vrai-faux":
        return "Vrai ou Faux";
      case "texte":
        return "Réponse Courte";
      default:
        return type;
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm border border-gray-200/60 rounded-3xl p-6 md:p-8 lg:p-10 shadow-md">

      {/* Type Badge */}
      <div className="mb-2">
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium text-gray-700 bg-gray-100/60">
          {getTypeLabel(question.type)}
        </span>
      </div>

      {/* Question Text (may contain HTML / KaTeX spans) */}
      <div className="mb-3">
        <QuillViewer html={question.text} className="text-base md:text-lg font-semibold text-gray-900 leading-tight" />
      </div>

      {/* Answer Options */}
      <div className="space-y-4">
        {question.type === "qcm" && question.options && (
          <QCMOptions
            options={question.options}
            selectedOption={selectedAnswer}
            onSelect={onAnswerChange}
            disabled={submitted}
          />
        )}

        {question.type === "vrai-faux" && (
          <TrueFalseOptions
            selectedOption={selectedAnswer}
            onSelect={onAnswerChange}
            disabled={submitted}
          />
        )}

        {question.type === "texte" && (
          <TextInputAnswer
            value={selectedAnswer || ""}
            onChange={onAnswerChange}
            disabled={submitted}
          />
        )}
      </div>
    </div>
  );
}
