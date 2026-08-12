'use client';

import { useState } from "react";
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
  const [showAllChapters, setShowAllChapters] = useState(false);
  const visibleChapters = showAllChapters ? chapters : chapters.slice(0, 5);

  return (
    <div className="flex flex-col gap-2.5">
      {chapters.length === 0 && (
        <div className="text-muted-foreground text-center py-8">
          Aucune leçon pour ce cours.
        </div>
      )}
      {visibleChapters.map((chapter: any, index: number) => {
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
              group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300
              ${isCompleted
                ? "bg-white border border-emerald-200/70 dark:bg-zinc-900/80 dark:border-emerald-900/50"
                : "bg-white border border-slate-200/80 dark:bg-zinc-900/80 dark:border-zinc-800/80"}
              shadow-sm
              ${!isUnlocked ? "opacity-70" : "hover:-translate-y-0.5 hover:shadow-lg hover:border-blue-300/70 dark:hover:border-blue-700/70"}
              flex items-start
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
            {/* Numéro */}
            <div className={`
              flex-shrink-0 px-3 py-2.5 sm:px-3.5 sm:py-3
              ${isCompleted
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-slate-500 dark:text-slate-300"}
            `}>
              <div className={`
                h-7 w-7 sm:h-8 sm:w-8 rounded-xl border flex items-center justify-center text-[11px] sm:text-xs font-bold
                ${isCompleted
                  ? "bg-emerald-100/90 dark:bg-emerald-950/50 border-emerald-300/70 dark:border-emerald-800/60"
                  : "bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700"}
              `}>
                {isCompleted ? <CheckCircle className="h-4 w-4" /> : (index + 1)}
              </div>
            </div>

            {/* Contenu */}
            <div className="min-w-0 flex-1 py-2.5 pr-2 sm:py-3">
              <div className="flex-1 min-w-0">
                <h3 className={`
                  font-bold text-[14px] sm:text-[17px] leading-tight mb-1 line-clamp-2 tracking-tight
                  ${isCompleted 
                    ? "text-emerald-700 dark:text-emerald-300" 
                    : "text-slate-900 dark:text-white"}
                `}>
                  {chapter.title}
                </h3>
                
                {truncatedDesc && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {truncatedDesc}
                  </p>
                )}

                {/* Content indicators */}
                <div className="flex gap-1.5 mt-1.5 sm:mt-2 flex-wrap">
                  {hasSlides && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                      Slides
                    </span>
                  )}
                  {isVideo && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                      Vidéo
                    </span>
                  )}
                  {!isUnlocked && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-rose-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      Bloqué
                    </span>
                  )}
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Terminé
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0 px-2.5 py-2.5 sm:px-3 sm:py-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className={`
                      h-8 px-2.5 sm:px-3 rounded-lg font-semibold text-[11px] transition-all whitespace-nowrap border
                      ${isUnlocked 
                        ? "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800" 
                        : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-500"}
                    `}
                    onClick={(e) => e.stopPropagation()}
                    disabled={!isUnlocked}
                  >
                    <span className="mr-1">Options</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenChapter(chapter, isCompleted, nextChapterId);
                    }}
                    disabled={!hasSlides && !isVideo}
                    className="cursor-pointer rounded-xl px-2.5 py-2.5 text-sm font-medium"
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
                      className="cursor-pointer rounded-xl px-2.5 py-2.5 text-sm font-medium"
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
                    className="cursor-pointer rounded-xl px-2.5 py-2.5 text-sm font-medium"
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
                    className="cursor-pointer rounded-xl px-2.5 py-2.5 text-sm font-medium"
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
                    className="cursor-pointer rounded-xl px-2.5 py-2.5 text-sm font-medium"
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

      {chapters.length > 5 && (
        <div className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowAllChapters((prev) => !prev)}
            className="h-10 w-full rounded-xl border-blue-200/80 bg-blue-50/70 text-sm font-semibold text-blue-700 shadow-sm transition-all duration-300 hover:bg-blue-100/70 hover:shadow-md dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
          >
            {showAllChapters
              ? "Afficher moins"
              : `Afficher les ${chapters.length - 5} leçons restantes`}
          </Button>
        </div>
      )}
    </div>
  );
}
