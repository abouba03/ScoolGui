"use client";

interface QuizProgressBarProps {
  current: number;
  total: number;
  isResult: boolean;
}

export function QuizProgressBar({ current, total, isResult }: QuizProgressBarProps) {
  const percentage = isResult ? 100 : ((current + 1) / total) * 100;

  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-gray-900 to-gray-600 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <span className="text-xs font-semibold text-gray-700 min-w-fit">
        {isResult ? "Résultat" : `${current + 1}/${total}`}
      </span>
    </div>
  );
}
