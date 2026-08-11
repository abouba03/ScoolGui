'use client';

import { CheckCircle, Video, FileText, HelpCircle, Lock, MessageCircle, ChevronDown, Layers3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChapterListProps {
  chapters: any[];
  progressObj: Record<string, any>;
  chapterUnlockStatus: boolean[];
  onLockedMessage: (message: string) => void;
  onOpenChapter: (chapter: any, isCompleted: boolean, nextChapterId?: string) => void;
  onOpenQuiz: (chapter: any) => void;
  onOpenMentor: (chapter: any) => void;
  onOpenFlashcards: (chapter: any) => void;
}

export function ChapterList({
  chapters,
  progressObj,
  chapterUnlockStatus,
  onLockedMessage,
  onOpenChapter,
  onOpenQuiz,
  onOpenMentor,
  onOpenFlashcards,
}: ChapterListProps) {
  return (
    <div className="flex flex-col gap-3">
      {chapters.length === 0 && (
        <div className="text-muted-foreground text-center py-8">
          Aucune leçon pour ce cours.
        </div>
      )}
      {chapters.map((chapter: any, index: number) => {
        const isCompleted = !!progressObj[chapter.id];
        const nextChapterId = chapters[index + 1]?.id;
        const isVideo = !!chapter.videoUrl;
        let hasSlides = false;
        try {
          if (chapter.slideContent) {
            let parsed = typeof chapter.slideContent === "string"
              ? JSON.parse(chapter.slideContent)
              : chapter.slideContent;
            hasSlides = Array.isArray(parsed.slides)
              ? parsed.slides.length > 0
              : Array.isArray(parsed) && parsed.length > 0;
          }
        } catch {
          hasSlides = false;
        }
        const isUnlocked = chapterUnlockStatus[index];

        // Nettoyer et tronquer la description
        let desc = chapter.description ?? "";
        let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
        let truncatedDesc = plainDesc.length > 55 ? plainDesc.slice(0, 55) + "..." : plainDesc;

        return (
          <div
            key={chapter.id}
            className={`
              group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300
              ${isCompleted
                ? "bg-gradient-to-r from-emerald-50 to-emerald-100/40 dark:from-emerald-950/50 dark:to-emerald-900/20 border border-emerald-200/70 dark:border-emerald-800/50"
                : "bg-white/95 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800/80"}
              backdrop-blur-sm shadow-sm
              ${!isUnlocked ? "opacity-65" : "hover:shadow-lg hover:-translate-y-0.5 hover:border-blue-300/70 dark:hover:border-blue-700/70"}
              flex flex-col sm:flex-row
            `}
            onClick={() => {
              if (!isUnlocked) {
                const prevChapterTitle = index > 0 ? chapters[index - 1].title : "";
                onLockedMessage(`Vous devez d'abord réussir le test de la leçon précédente: "${prevChapterTitle}"`);
                return;
              }
              onOpenChapter(chapter, isCompleted, nextChapterId);
            }}
          >
            {/* Barre accent gauche */}
            <div className={`
              hidden sm:block flex-shrink-0 w-1.5
              ${isCompleted
                ? "bg-gradient-to-b from-emerald-500 to-teal-600"
                : "bg-gradient-to-b from-blue-600 to-blue-700"}
            `}/>

            {/* Numéro - Mobile en haut, Desktop à gauche */}
            <div className={`
              sm:flex-shrink-0 sm:w-16 sm:flex sm:items-center sm:justify-center
              flex items-center justify-between gap-2 sm:gap-0 px-3 py-2.5 sm:p-0
              ${isCompleted
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-blue-600 dark:text-blue-400"}
            `}>
              <div className={`
                h-8 w-8 sm:h-9 sm:w-9 rounded-full border flex items-center justify-center text-xs sm:text-sm font-bold shadow-sm
                ${isCompleted
                  ? "bg-emerald-100/90 dark:bg-emerald-950/50 border-emerald-300/70 dark:border-emerald-800/60"
                  : "bg-blue-100/90 dark:bg-blue-950/50 border-blue-300/70 dark:border-blue-800/60"}
              `}>
                {isCompleted ? <CheckCircle className="h-4 w-4" /> : (index + 1)}
              </div>
            </div>

            {/* Contenu */}
            <div className="flex-1 px-3.5 py-2.5 sm:py-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex-1 min-w-0">
                <h3 className={`
                  font-semibold text-sm sm:text-[15px] leading-tight mb-1.5 line-clamp-2 tracking-tight
                  ${isCompleted 
                    ? "text-emerald-700 dark:text-emerald-400" 
                    : "text-gray-900 dark:text-white"}
                `}>
                  {chapter.title}
                </h3>
                
                {truncatedDesc && (
                  <p className="text-xs text-gray-500 dark:text-gray-400/90 line-clamp-2 hidden sm:block">
                    {truncatedDesc}
                  </p>
                )}

                {/* Content indicators */}
                <div className="flex gap-1.5 mt-2 sm:mt-2.5 flex-wrap">
                  {hasSlides && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-900/40">
                      <FileText className="h-3 w-3" />
                      <span className="text-[11px] font-semibold hidden sm:inline">Slides</span>
                    </span>
                  )}
                  {isVideo && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-100/80 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200/70 dark:border-blue-900/40">
                      <Video className="h-3 w-3" />
                      <span className="text-[11px] font-semibold hidden sm:inline">Vidéo</span>
                    </span>
                  )}
                  {!isUnlocked && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100/80 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200/70 dark:border-red-900/40">
                      <Lock className="h-3 w-3" />
                      <span className="text-[11px] font-semibold hidden sm:inline">Bloqué</span>
                    </span>
                  )}
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-100/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-900/40">
                      <CheckCircle className="h-3 w-3" />
                      <span className="text-[11px] font-semibold hidden sm:inline">Terminé</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0 flex items-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:py-3.5 border-t sm:border-t-0 border-slate-100/80 dark:border-zinc-800/70">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className={`
                      h-8 px-2.5 sm:px-3.5 rounded-lg font-semibold text-xs transition-all whitespace-nowrap
                      ${isUnlocked 
                        ? "bg-blue-600 dark:bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-700 shadow-sm hover:shadow-md" 
                        : "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"}
                    `}
                    onClick={(e) => e.stopPropagation()}
                    disabled={!isUnlocked}
                  >
                    <span className="mr-1">Options</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-xl border bg-white dark:bg-zinc-900 backdrop-blur-xl p-1">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenChapter(chapter, isCompleted, nextChapterId);
                    }}
                    disabled={!hasSlides && !isVideo}
                    className="cursor-pointer rounded-lg py-2 text-sm"
                  >
                    <FileText className="h-4 w-4 mr-2 text-amber-600 dark:text-amber-400" />
                    <span className="font-medium">Voir le cours</span>
                  </DropdownMenuItem>
                  {isVideo && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenChapter(chapter, isCompleted, nextChapterId);
                      }}
                      className="cursor-pointer rounded-lg py-2 text-sm"
                    >
                      <Video className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                      <span className="font-medium">Regarder vidéo</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isUnlocked) return;
                      onOpenQuiz(chapter);
                    }}
                    disabled={!isUnlocked}
                    className="cursor-pointer rounded-lg py-2 text-sm"
                  >
                    <HelpCircle className="h-4 w-4 mr-2 text-purple-600 dark:text-purple-400" />
                    <span className="font-medium">Faire le Test</span>
                  </DropdownMenuItem>
                  <div className="h-px bg-gray-200 dark:bg-zinc-700 my-1 mx-2" />
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenFlashcards(chapter);
                    }}
                    className="cursor-pointer rounded-lg py-2 text-sm"
                  >
                    <Layers3 className="h-4 w-4 mr-2 text-indigo-600 dark:text-indigo-400" />
                    <span className="font-medium">Flashcards</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isUnlocked) return;
                      onOpenMentor(chapter);
                    }}
                    disabled={!isUnlocked}
                    className="cursor-pointer rounded-lg py-2 text-sm"
                  >
                    <MessageCircle className="h-4 w-4 mr-2 text-green-600 dark:text-green-400" />
                    <span className="font-medium">Discuter</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        );
      })}
    </div>
  );
}
