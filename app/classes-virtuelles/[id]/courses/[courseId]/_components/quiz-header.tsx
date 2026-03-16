"use client";

import { X } from "lucide-react";

interface QuizHeaderProps {
  chapterTitle: string;
  onClose: () => void;
}

export function QuizHeader({ chapterTitle, onClose }: QuizHeaderProps) {
  return (
    <div className="relative shrink-0 border-b border-gray-200/50 bg-white/50 backdrop-blur-sm">
      {/* Barre décorative top */}
      <div className="h-1 bg-gradient-to-r from-gray-900 via-gray-600 to-gray-400" />
      
      <div className="px-4 md:px-6 py-4">
        <div className="mx-auto w-full max-w-2xl flex items-center justify-between">
          
          {/* Contenu texte minimaliste */}
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
              Quiz
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {chapterTitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
