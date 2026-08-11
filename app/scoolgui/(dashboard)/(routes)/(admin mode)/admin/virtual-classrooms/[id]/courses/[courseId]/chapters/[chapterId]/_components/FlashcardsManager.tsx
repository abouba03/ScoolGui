"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { AlertCircle, Check, ChevronDown, ChevronUp, Loader2, PenLine, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  difficulty: number;
  tags: string[];
  position: number;
  isActive: boolean;
}

interface FlashcardsManagerProps {
  chapterId: string;
  chapterTitle: string;
  flashcardCount?: number;
}

export function FlashcardsManager({ chapterId, chapterTitle, flashcardCount = 0 }: FlashcardsManagerProps) {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [editingFlashcard, setEditingFlashcard] = useState<Flashcard | null>(null);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [localCount, setLocalCount] = useState(flashcardCount);
  const [generationCount, setGenerationCount] = useState(5);

  const [form, setForm] = useState({
    front: "",
    back: "",
    difficulty: 1,
    tags: "",
  });

  async function loadFlashcards() {
    setLoading(true);
    try {
      const res = await fetch(`/api/virtual-flashcards?chapterId=${chapterId}`);
      if (!res.ok) throw new Error("Erreur chargement");
      const data = await res.json();
      setFlashcards(data);
      setLocalCount(data.length);
    } catch (err) {
      toast.error("Erreur lors du chargement des flashcards");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isExpanded && flashcards.length === 0) {
      loadFlashcards();
    }
  }, [isExpanded]);

  function resetForm() {
    setForm({
      front: "",
      back: "",
      difficulty: 1,
      tags: "",
    });
  }

  function openCreateDialog() {
    setEditingFlashcard(null);
    resetForm();
    setIsDialogOpen(true);
  }

  function openEditDialog(flashcard: Flashcard) {
    setEditingFlashcard(flashcard);
    setForm({
      front: flashcard.front,
      back: flashcard.back,
      difficulty: flashcard.difficulty,
      tags: flashcard.tags.join(", "),
    });
    setIsDialogOpen(true);
  }

  async function handleCreateFlashcard() {
    setSaving(true);
    try {
      const res = await fetch("/api/virtual-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId,
          front: form.front,
          back: form.back,
          difficulty: form.difficulty,
          tags: form.tags,
        }),
      });

      if (!res.ok) throw new Error("Erreur création");

      toast.success("Flashcard créée avec succès");
      setIsDialogOpen(false);
      resetForm();
      loadFlashcards();
    } catch (err) {
      toast.error("Erreur lors de la création");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateFlashcard() {
    if (!editingFlashcard) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/virtual-flashcards/${editingFlashcard.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          front: form.front,
          back: form.back,
          difficulty: form.difficulty,
          tags: form.tags,
        }),
      });

      if (!res.ok) throw new Error("Erreur mise à jour");

      toast.success("Flashcard mise à jour");
      setEditingFlashcard(null);
      setIsDialogOpen(false);
      resetForm();
      loadFlashcards();
    } catch (err) {
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteFlashcard(id: string) {
    if (!confirm("Supprimer cette flashcard ?")) return;

    try {
      const res = await fetch(`/api/virtual-flashcards/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur suppression");

      toast.success("Flashcard supprimée");
      loadFlashcards();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  }

  function normalizeFlashcardText(value: string) {
    return value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function isFlashcardDuplicate(candidate: { front: string; back: string }, existingCards: Flashcard[] = flashcards) {
    const normalizedFront = normalizeFlashcardText(candidate.front);
    const normalizedBack = normalizeFlashcardText(candidate.back);

    return existingCards.some((card) => {
      const existingFront = normalizeFlashcardText(card.front);
      const existingBack = normalizeFlashcardText(card.back);
      return (existingFront && existingFront === normalizedFront) || (existingBack && existingBack === normalizedBack);
    });
  }

  async function handleGenerateFlashcards() {
    const count = Math.max(1, Math.min(20, Number(generationCount) || 5));
    setGenerating(true);
    try {
      const res = await fetch("/api/virtual-flashcards/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, count })
      });

      if (!res.ok) throw new Error("Erreur génération");

      const data = await res.json();
      const uniqueCards = (data.flashcards || []).filter((card: any) => !isFlashcardDuplicate(card));
      setGeneratedFlashcards(uniqueCards);
      toast.success(data.message || "Flashcards générées");
    } catch (err) {
      toast.error("Erreur lors de la génération IA");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveGeneratedFlashcard(card: any) {
    if (isFlashcardDuplicate(card)) {
      toast.error("Cette flashcard existe déjà");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/virtual-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId,
          front: card.front,
          back: card.back,
          difficulty: card.difficulty || 1,
          tags: card.tags || []
        })
      });

      if (!res.ok) throw new Error("Erreur sauvegarde");

      toast.success("Flashcard ajoutée");
      setGeneratedFlashcards((prev) => prev.filter((item) => item !== card));
      loadFlashcards();
    } catch (err) {
      toast.error("Erreur lors de l’ajout");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 mt-6">
      <div
        className={cn(
          "flex items-center justify-between p-4 rounded-lg border bg-muted/40 cursor-pointer hover:bg-muted/60 transition-colors",
          isExpanded && "rounded-b-none border-b-0"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Flashcards du chapitre</span>
            <Badge variant={localCount > 0 ? "default" : "secondary"} className="text-xs">
              {localCount} carte{localCount !== 1 ? "s" : ""}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Créez et gérez les flashcards de {chapterTitle || "ce chapitre"}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="border border-t-0 rounded-b-lg p-4 bg-muted/20 space-y-4">
          <div className="flex gap-2 flex-wrap items-center">
            <div className="flex items-center gap-2 rounded-md border bg-background px-2 py-1" onClick={(e) => e.stopPropagation()}>
              <Label className="text-xs whitespace-nowrap">Nb cartes</Label>
              <Input
                type="number"
                min="1"
                max="20"
                value={generationCount}
                onChange={(e) => setGenerationCount(Number(e.target.value) || 1)}
                className="h-8 w-20"
              />
            </div>

            <Button variant="outline" size="sm" onClick={(e) => {
              e.stopPropagation();
              handleGenerateFlashcards();
            }} disabled={generating}>
              <Sparkles className="mr-2 h-4 w-4" />
              {generating ? "Génération..." : "Générer avec IA"}
            </Button>

            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) {
                setEditingFlashcard(null);
                resetForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={(e) => {
                  e.stopPropagation();
                  openCreateDialog();
                }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter une flashcard
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl" onClick={(e) => e.stopPropagation()}>
                <DialogHeader>
                  <DialogTitle>{editingFlashcard ? "Modifier la flashcard" : "Nouvelle flashcard"}</DialogTitle>
                  <DialogDescription>
                    Ajoutez une question et sa réponse pour aider l’élève à réviser.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Question / recto</Label>
                    <Textarea
                      value={form.front}
                      onChange={(e) => setForm({ ...form, front: e.target.value })}
                      placeholder="Ex : Qu’est-ce qu’un chapitre ?"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Réponse / verso</Label>
                    <Textarea
                      value={form.back}
                      onChange={(e) => setForm({ ...form, back: e.target.value })}
                      placeholder="Ex : C’est une partie du cours..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Difficulté</Label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={form.difficulty}
                      onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) || 1 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Tags</Label>
                    <Input
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      placeholder="Ex : définition, concept, rappel"
                    />
                    <p className="text-xs text-muted-foreground">
                      Séparez les tags par une virgule.
                    </p>
                  </div>

                  <Button
                    className="w-full"
                    onClick={editingFlashcard ? handleUpdateFlashcard : handleCreateFlashcard}
                    disabled={saving || !form.front || !form.back}
                  >
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                    {editingFlashcard ? "Enregistrer" : "Créer la flashcard"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {generatedFlashcards.length > 0 && (
            <div className="rounded-lg border bg-white p-3 dark:bg-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Flashcards proposées par l’IA</p>
                <Badge variant="secondary">{generatedFlashcards.length}</Badge>
              </div>
              <div className="space-y-2">
                {generatedFlashcards.map((card, idx) => (
                  <div key={`${card.front}-${idx}`} className="rounded-lg border p-3">
                    <p className="text-sm font-medium">{card.front}</p>
                    <p className="text-sm text-muted-foreground mt-1">{card.back}</p>
                    {card.tags?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {card.tags.map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-[10px]">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <Button size="sm" className="mt-3" onClick={() => handleSaveGeneratedFlashcard(card)}>
                      Ajouter
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : flashcards.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Aucune flashcard pour ce chapitre</p>
            </div>
          ) : (
            <div className="space-y-2">
              {flashcards.map((flashcard, index) => (
                <div key={flashcard.id} className="flex items-start justify-between rounded-lg border bg-white p-3 dark:bg-zinc-800">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground">#{index + 1}</span>
                      <Badge variant="outline" className="text-[10px]">
                        Niveau {flashcard.difficulty}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium truncate">{flashcard.front}</p>
                    <p className="text-sm text-muted-foreground truncate">{flashcard.back}</p>
                    {flashcard.tags?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {flashcard.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-[10px]">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={(e) => {
                      e.stopPropagation();
                      openEditDialog(flashcard);
                    }}>
                      <PenLine className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFlashcard(flashcard.id);
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
