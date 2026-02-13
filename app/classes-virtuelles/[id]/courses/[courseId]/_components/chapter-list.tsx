'use client';

import { CheckCircle, MoreVertical, Video, FileText, HelpCircle, BookOpen, Lock, MessageCircle } from "lucide-react";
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
}

export function ChapterList({
  chapters,
  progressObj,
  chapterUnlockStatus,
  onLockedMessage,
  onOpenChapter,
  onOpenQuiz,
  onOpenMentor,
}: ChapterListProps) {
  return (
    <div className="flex flex-col gap-2.5">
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
              group relative rounded-lg overflow-hidden cursor-pointer transition-all duration-300
              ${isCompleted
                ? "bg-gradient-to-r from-emerald-50/80 to-emerald-50/40 dark:from-emerald-950/40 dark:to-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40"
                : "bg-white dark:bg-zinc-900/50 border border-gray-150 dark:border-zinc-800"}
              backdrop-blur-sm shadow-sm
              ${!isUnlocked ? "opacity-60" : "hover:shadow-md hover:border-blue-300/60 dark:hover:border-blue-700/60"}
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
              sm:flex-shrink-0 sm:w-9 sm:flex sm:items-center sm:justify-center font-bold
              flex items-center justify-between gap-2 sm:gap-0 px-3 py-2 sm:p-0
              ${isCompleted
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-blue-600 dark:text-blue-400"}
            `}>
              <div className="text-xs sm:text-sm">
                {isCompleted ? <CheckCircle className="h-4 w-4" /> : (index + 1)}
              </div>
              {/* Menu dropdown mobile - visible sur mobile */}
              <div className="sm:hidden flex-shrink-0">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`
                        h-7 w-7 rounded-lg transition-all
                        ${!isUnlocked 
                          ? "opacity-40" 
                          : "hover:bg-blue-100 dark:hover:bg-blue-950/30"}
                      `}
                      onClick={(e) => e.stopPropagation()}
                      disabled={!isUnlocked}
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44 rounded-lg shadow-xl border bg-white dark:bg-zinc-900 backdrop-blur-xl">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenChapter(chapter, isCompleted, nextChapterId);
                      }}
                      disabled={!hasSlides && !isVideo}
                      className="cursor-pointer rounded-md py-2 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5 mr-2 text-amber-600 dark:text-amber-400" />
                      <span className="font-medium">Voir le cours</span>
                    </DropdownMenuItem>
                    {isVideo && (
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenChapter(chapter, isCompleted, nextChapterId);
                        }}
                        className="cursor-pointer rounded-md py-2 text-xs"
                      >
                        <Video className="h-3.5 w-3.5 mr-2 text-blue-600 dark:text-blue-400" />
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
                      className="cursor-pointer rounded-md py-2 text-xs"
                    >
                      <HelpCircle className="h-3.5 w-3.5 mr-2 text-purple-600 dark:text-purple-400" />
                      <span className="font-medium">Faire le Test</span>
                    </DropdownMenuItem>
                    <div className="h-px bg-gray-200 dark:bg-zinc-700 my-1 mx-2" />
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isUnlocked) return;
                        onOpenMentor(chapter);
                      }}
                      disabled={!isUnlocked}
                      className="cursor-pointer rounded-md py-2 text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5 mr-2 text-green-600 dark:text-green-400" />
                      <span className="font-medium">Discuter</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Contenu */}
            <div className="flex-1 px-3 py-2 sm:py-3 flex flex-col justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className={`
                  font-semibold text-xs sm:text-sm leading-tight mb-1 line-clamp-2
                  ${isCompleted 
                    ? "text-emerald-700 dark:text-emerald-400" 
                    : "text-gray-900 dark:text-white"}
                `}>
                  {chapter.title}
                </h3>
                
                {truncatedDesc && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 hidden sm:block">
                    {truncatedDesc}
                  </p>
                )}

                {/* Content indicators */}
                <div className="flex gap-1 mt-1.5 sm:mt-2 flex-wrap">
                  {hasSlides && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-100/70 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                      <FileText className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      <span className="text-xs font-medium hidden sm:inline">Slides</span>
                    </span>
                  )}
                  {isVideo && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-blue-100/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400">
                      <Video className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      <span className="text-xs font-medium hidden sm:inline">Vidéo</span>
                    </span>
                  )}
                  {!isUnlocked && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-red-100/70 dark:bg-red-950/40 text-red-700 dark:text-red-400">
                      <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      <span className="text-xs font-medium hidden sm:inline">Bloqué</span>
                    </span>
                  )}
                  {isCompleted && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-100/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      <span className="text-xs font-medium hidden sm:inline">OK</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions - Desktop only pour le menu, visible partout pour le bouton */}
            <div className="flex-shrink-0 flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:py-3 border-t sm:border-t-0">
              {/* Menu dropdown desktop - hidden sur mobile */}
              <div className="hidden sm:flex">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`
                        h-8 w-8 rounded-lg transition-all
                        ${!isUnlocked 
                          ? "opacity-40" 
                          : "hover:bg-blue-100 dark:hover:bg-blue-950/30"}
                      `}
                      onClick={(e) => e.stopPropagation()}
                      disabled={!isUnlocked}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 rounded-lg shadow-xl border bg-white dark:bg-zinc-900 backdrop-blur-xl">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenChapter(chapter, isCompleted, nextChapterId);
                      }}
                      disabled={!hasSlides && !isVideo}
                      className="cursor-pointer rounded-md py-2 text-sm"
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
                        className="cursor-pointer rounded-md py-2 text-sm"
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
                      className="cursor-pointer rounded-md py-2 text-sm"
                    >
                      <HelpCircle className="h-4 w-4 mr-2 text-purple-600 dark:text-purple-400" />
                      <span className="font-medium">Faire le Test</span>
                    </DropdownMenuItem>
                    <div className="h-px bg-gray-200 dark:bg-zinc-700 my-1 mx-2" />
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isUnlocked) return;
                        onOpenMentor(chapter);
                      }}
                      disabled={!isUnlocked}
                      className="cursor-pointer rounded-md py-2 text-sm"
                    >
                      <MessageCircle className="h-4 w-4 mr-2 text-green-600 dark:text-green-400" />
                      <span className="font-medium">Discuter</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <Button
                size="sm"
                className={`
                  h-8 px-2 sm:px-3 rounded-lg font-semibold text-xs transition-all whitespace-nowrap
                  ${isUnlocked 
                    ? "bg-blue-600 dark:bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-700 shadow-sm hover:shadow-md" 
                    : "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"}
                `}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isUnlocked) return;
                  onOpenQuiz(chapter);
                }}
                disabled={!isUnlocked}
              >
                <HelpCircle className="h-3.5 w-3.5 mr-1" />
                Test
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
