"use client";

import { useEffect, useState } from "react";
import { Layers3, ChevronRight, RotateCcw, Star, StarOff, Check, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  difficulty: number;
  tags: string[];
  position: number;
}

interface FlashcardProgress {
  isFavorite: boolean;
  collectionStatus: string | null;
  lastResult: string | null;
  reviewCount: number;
}

interface FlashcardsPanelProps {
  chapter: any;
  courseTitle: string;
  openSignal?: number;
}

export function FlashcardsPanel({ chapter, courseTitle, openSignal }: FlashcardsPanelProps) {
  const router = useRouter();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, FlashcardProgress>>({});

  useEffect(() => {
    if (typeof openSignal === "number" && openSignal > 0) {
      setOpen(true);
    }
  }, [openSignal]);

  useEffect(() => {
    if (!chapter?.id || !open) return;

    async function loadFlashcards() {
      try {
        setLoading(true);
        const [flashcardsResponse, progressResponse] = await Promise.all([
          fetch(`/api/virtual-flashcards?chapterId=${chapter.id}`),
          fetch('/api/virtual-flashcards/progress').catch(() => null),
        ]);

        if (!flashcardsResponse.ok) throw new Error('Erreur chargement');
        const flashcardsData = await flashcardsResponse.json();
        const shuffled = [...(flashcardsData || [])].sort(() => Math.random() - 0.5);

        const nextProgressMap: Record<string, FlashcardProgress> = {};
        if (progressResponse?.ok) {
          const payload = await progressResponse.json();
          const allEntries = [
            ...(payload?.favorites || []),
            ...(payload?.toReview || []),
            ...(payload?.known || []),
          ];

          for (const entry of allEntries) {
            if (entry?.flashcard?.id) {
              nextProgressMap[entry.flashcard.id] = {
                isFavorite: Boolean(entry.isFavorite),
                collectionStatus: entry.collectionStatus || null,
                lastResult: entry.lastResult || null,
                reviewCount: entry.reviewCount || 0,
              };
            }
          }
        }

        setFlashcards(shuffled);
        setProgressMap(nextProgressMap);
        setCurrentIndex(0);
        setIsFlipped(false);
      } catch (error) {
        setFlashcards([]);
        setProgressMap({});
      } finally {
        setLoading(false);
      }
    }

    loadFlashcards();
  }, [chapter?.id, open]);

  const currentFlashcard = flashcards[currentIndex];
  const currentProgress = currentFlashcard ? progressMap[currentFlashcard.id] : undefined;
  const isFavorite = Boolean(currentProgress?.isFavorite);
  const currentStatusLabel = currentProgress?.collectionStatus === 'review'
    ? 'À revoir'
    : currentProgress?.collectionStatus === 'known'
      ? 'Connue'
      : 'À définir';

  const handleNext = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrevious = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const handleReview = async (result: "remembered" | "forgot") => {
    if (!currentFlashcard) return;

    const nextStatus = result === 'forgot' ? 'review' : 'known';
    setProgressMap((prev) => ({
      ...prev,
      [currentFlashcard.id]: {
        ...(prev[currentFlashcard.id] || { isFavorite: false, collectionStatus: null, lastResult: null, reviewCount: 0 }),
        collectionStatus: nextStatus,
        lastResult: result,
        reviewCount: (prev[currentFlashcard.id]?.reviewCount || 0) + 1,
      },
    }));

    try {
      await fetch('/api/virtual-flashcards/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flashcardId: currentFlashcard.id,
          lastResult: result,
          collectionStatus: nextStatus,
        }),
      });
    } catch (error) {
      console.error('Erreur sauvegarde progrès flashcard', error);
    }

    handleNext();
  };

  const toggleFavorite = async () => {
    if (!currentFlashcard) return;

    const nextValue = !isFavorite;
    setProgressMap((prev) => ({
      ...prev,
      [currentFlashcard.id]: {
        ...(prev[currentFlashcard.id] || { isFavorite: false, collectionStatus: null, lastResult: null, reviewCount: 0 }),
        isFavorite: nextValue,
      },
    }));

    try {
      await fetch('/api/virtual-flashcards/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flashcardId: currentFlashcard.id,
          isFavorite: nextValue,
        }),
      });
    } catch (error) {
      console.error('Erreur sauvegarde favori flashcard', error);
    }
  };

  const handleDialogOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      setIsFlipped(false);
      setCurrentIndex(0);
      router.refresh();
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    }
  };

  if (!chapter) return null;

  return (
    <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Flashcards</CardTitle>
        <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
          Révisez les notions clés de cette leçon
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 px-4 pb-4 pt-1">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {flashcards.length > 0
              ? `${flashcards.length} flashcard${flashcards.length > 1 ? "s" : ""} disponible${flashcards.length > 1 ? "s" : ""} pour ce cours.`
              : "Aucune flashcard n’est encore associée à ce cours."}
          </p>
        </div>

        <Dialog open={open} onOpenChange={handleDialogOpenChange}>
          <DialogTrigger asChild>
            <Button className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-700 to-emerald-600 text-white text-sm font-bold shadow-sm transition-all duration-200 hover:from-blue-800 hover:to-emerald-700">
              <Layers3 className="mr-2 h-4 w-4" />
              Ouvrir les flashcards
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                Flashcard
              </DialogTitle>
              <DialogDescription>
                Révisez {courseTitle} avec les cartes disponibles pour cette leçon.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-3 overflow-y-auto pr-2">
              {loading ? (
                <div className="rounded-lg border p-4 text-sm text-muted-foreground">Chargement…</div>
              ) : flashcards.length === 0 ? (
                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                  Aucune flashcard disponible pour cette leçon.
                </div>
              ) : currentFlashcard ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Carte {currentIndex + 1} / {flashcards.length}</span>
                    <span>{currentFlashcard.difficulty}/5</span>
                  </div>

                  <div className="relative h-[320px] [perspective:1000px]">
                    <div
                      className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] cursor-pointer"
                      style={{ transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
                      onClick={() => setIsFlipped((prev) => !prev)}
                    >
                      <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-700 p-6 shadow-xl text-white [backface-visibility:hidden]">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="border-white/30 bg-white/10 text-[10px] text-white">Question</Badge>
                            {currentFlashcard.tags?.map((tag) => (
                              <Badge key={tag} variant="secondary" className="bg-white/15 text-[10px] text-white hover:bg-white/20">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleFavorite();
                              }}
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-all ${isFavorite ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-white/30 bg-white/10 text-white hover:bg-white/20'}`}
                              aria-label="Ajouter aux favoris"
                              title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                            >
                              {isFavorite ? <Star className="h-4 w-4 fill-current" /> : <StarOff className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-emerald-100">À retenir</p>
                          <p className="mt-3 text-lg font-medium leading-relaxed">{currentFlashcard.front}</p>
                        </div>
                        <div className="text-sm text-emerald-50/95">Cliquer pour voir la réponse</div>
                      </div>

                      <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50 to-white p-6 shadow-xl text-emerald-900 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="border-emerald-300 text-[10px] text-emerald-700">Réponse</Badge>
                            <Badge variant="secondary" className="bg-emerald-600 text-[10px] text-white">Niveau {currentFlashcard.difficulty}</Badge>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleFavorite();
                              }}
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-all ${isFavorite ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                              aria-label="Ajouter aux favoris"
                              title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                            >
                              {isFavorite ? <Star className="h-4 w-4 fill-current" /> : <StarOff className="h-4 w-4" />}
                            </button>

                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleReview('remembered');
                              }}
                              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-700 transition hover:bg-slate-50"
                              aria-label="Je savais"
                              title="Je savais"
                            >
                              <Check className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleReview('forgot');
                              }}
                              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-700 transition hover:bg-slate-50"
                              aria-label="A revoir"
                              title="À revoir"
                            >
                              <Clock3 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-emerald-700">Réponse</p>
                          <p className="mt-3 text-lg font-medium leading-relaxed">{currentFlashcard.back}</p>
                        </div>
                        <div className="text-sm text-emerald-700/85">Cliquer pour revenir</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-white/70 px-3 py-2 shadow-sm">
                    <div className="text-sm text-muted-foreground">
                      {currentProgress?.collectionStatus ? `État : ${currentStatusLabel}` : 'État non défini'}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" onClick={handlePrevious} title="Carte précédente" className="h-9 w-9 rounded-full border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50">
                        <ChevronRight className="h-4 w-4 rotate-180" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={handleNext} title="Carte suivante" className="h-9 w-9 rounded-full border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                </div>
              ) : null}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
