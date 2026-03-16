"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Check, ChevronDown, ChevronUp, Loader2, PenLine, Plus, Sparkles, Trash2, X, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Question {
  id: string;
  type: "QCM" | "TRUE_FALSE" | "TEXT";
  question: string;
  options: string[] | null;
  correctAnswer: string;
  explanation: string | null;
  points: number;
  position: number;
  isActive: boolean;
}

interface QuizQuestionsManagerProps {
  chapterId: string;
  chapterTitle: string;
  questionCount?: number;
}

export function QuizQuestionsManager({ chapterId, chapterTitle, questionCount = 0 }: QuizQuestionsManagerProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [generateCount, setGenerateCount] = useState(5);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["QCM", "TRUE_FALSE", "TEXT"]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [localCount, setLocalCount] = useState(questionCount);

  // Formulaire nouvelle question
  const [newQuestion, setNewQuestion] = useState({
    type: "QCM" as "QCM" | "TRUE_FALSE" | "TEXT",
    question: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    explanation: "",
    points: 1
  });

  async function loadQuestions() {
    setLoading(true);
    try {
      const res = await fetch(`/api/virtual-quiz/questions?chapterId=${chapterId}`);
      if (!res.ok) throw new Error("Erreur chargement");
      const data = await res.json();
      setQuestions(data);
      setLocalCount(data.length);
    } catch (err) {
      toast.error("Erreur lors du chargement des questions");
    } finally {
      setLoading(false);
    }
  }

  // Charger les questions quand on expand
  useEffect(() => {
    if (isExpanded && questions.length === 0) {
      loadQuestions();
    }
  }, [isExpanded]);

  async function handleCreateQuestion() {
    setSaving(true);
    try {
      const payload = {
        chapterId,
        type: newQuestion.type,
        question: newQuestion.question,
        options: newQuestion.type === "TEXT" ? null : 
                 newQuestion.type === "TRUE_FALSE" ? ["Vrai", "Faux"] : 
                 newQuestion.options.filter(o => o.trim()),
        correctAnswer: newQuestion.correctAnswer,
        explanation: newQuestion.explanation || null,
        points: newQuestion.points
      };

      const res = await fetch("/api/virtual-quiz/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Erreur création");
      
      toast.success("Question créée avec succès");
      setIsDialogOpen(false);
      resetForm();
      loadQuestions();
    } catch (err) {
      toast.error("Erreur lors de la création");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateQuestion(question: Question) {
    setSaving(true);
    try {
      const res = await fetch(`/api/virtual-quiz/questions/${question.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(question)
      });

      if (!res.ok) throw new Error("Erreur mise à jour");
      
      toast.success("Question mise à jour");
      setEditingQuestion(null);
      loadQuestions();
    } catch (err) {
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQuestion(id: string) {
    if (!confirm("Supprimer cette question ?")) return;
    
    try {
      const res = await fetch(`/api/virtual-quiz/questions/${id}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Erreur suppression");
      
      toast.success("Question supprimée");
      loadQuestions();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
    }
  }

  async function handleGenerateQuestions() {
    setGenerating(true);
    try {
      const res = await fetch("/api/virtual-quiz/questions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId,
          count: generateCount,
          types: selectedTypes
        })
      });

      if (!res.ok) throw new Error("Erreur génération");
      
      const data = await res.json();
      setGeneratedQuestions(data.questions);
      toast.success(`${data.questions.length} questions générées`);
    } catch (err) {
      toast.error("Erreur lors de la génération IA");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveGeneratedQuestion(genQ: any) {
    setSaving(true);
    try {
      const payload = {
        chapterId,
        type: genQ.type,
        question: genQ.question,
        options: genQ.options,
        correctAnswer: genQ.correctAnswer,
        explanation: genQ.explanation,
        points: genQ.points || 1
      };

      const res = await fetch("/api/virtual-quiz/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Erreur sauvegarde");
      
      toast.success("Question ajoutée");
      setGeneratedQuestions(prev => prev.filter(q => q !== genQ));
      loadQuestions();
    } catch (err) {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAllGenerated() {
    setSaving(true);
    let saved = 0;
    
    for (const genQ of generatedQuestions) {
      try {
        const payload = {
          chapterId,
          type: genQ.type,
          question: genQ.question,
          options: genQ.options,
          correctAnswer: genQ.correctAnswer,
          explanation: genQ.explanation,
          points: genQ.points || 1
        };

        const res = await fetch("/api/virtual-quiz/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (res.ok) saved++;
      } catch (err) {
        // Continue avec les autres
      }
    }
    
    toast.success(`${saved} questions ajoutées`);
    setGeneratedQuestions([]);
    setShowGenerateDialog(false);
    loadQuestions();
    setSaving(false);
  }

  function resetForm() {
    setNewQuestion({
      type: "QCM",
      question: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      explanation: "",
      points: 1
    });
  }

  function getTypeBadgeColor(type: string) {
    switch (type) {
      case "QCM": return "bg-blue-500 hover:bg-blue-600";
      case "TRUE_FALSE": return "bg-green-500 hover:bg-green-600";
      case "TEXT": return "bg-purple-500 hover:bg-purple-600";
      default: return "bg-gray-500";
    }
  }

  function getTypeLabel(type: string) {
    switch (type) {
      case "QCM": return "QCM";
      case "TRUE_FALSE": return "Vrai/Faux";
      case "TEXT": return "Texte";
      default: return type;
    }
  }

  return (
    <div className="space-y-4 mt-6">
      {/* Toggle principal */}
      <div 
        className={cn(
          "flex items-center justify-between p-4 rounded-lg border bg-muted/40 cursor-pointer hover:bg-muted/60 transition-colors",
          isExpanded && "rounded-b-none border-b-0"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <Label className="font-semibold cursor-pointer">
              Questions du Quiz
            </Label>
            <Badge variant={localCount >= 20 ? "default" : "secondary"} className="text-xs">
              {localCount} question{localCount !== 1 ? "s" : ""}
            </Badge>
            {localCount < 20 && localCount > 0 && (
              <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-400">
                Min. 20 recommandé
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Gérer les questions du quiz pour ce chapitre. L'utilisateur recevra 10 questions aléatoires.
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

      {/* Contenu expandable */}
      {isExpanded && (
        <div className="border border-t-0 rounded-b-lg p-4 bg-muted/20 space-y-4">
          {/* Actions */}
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant="outline" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setShowGenerateDialog(true);
              }}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Générer avec IA
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={(e) => e.stopPropagation()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter manuellement
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <DialogHeader>
                  <DialogTitle>Nouvelle Question</DialogTitle>
                  <DialogDescription>
                    Ajoutez une question au quiz de ce chapitre
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Type de question</Label>
                    <Select 
                      value={newQuestion.type} 
                      onValueChange={(v: "QCM" | "TRUE_FALSE" | "TEXT") => setNewQuestion({ ...newQuestion, type: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="QCM">QCM (Choix multiple)</SelectItem>
                        <SelectItem value="TRUE_FALSE">Vrai ou Faux</SelectItem>
                        <SelectItem value="TEXT">Texte libre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Textarea
                      value={newQuestion.question}
                      onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                      placeholder="Entrez votre question..."
                      rows={3}
                    />
                  </div>

                  {newQuestion.type === "QCM" && (
                    <div className="space-y-2">
                      <Label>Options</Label>
                      {newQuestion.options.map((opt, idx) => (
                        <Input
                          key={idx}
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...newQuestion.options];
                            newOpts[idx] = e.target.value;
                            setNewQuestion({ ...newQuestion, options: newOpts });
                          }}
                          placeholder={`Option ${idx + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Réponse correcte</Label>
                    {newQuestion.type === "TRUE_FALSE" ? (
                      <Select 
                        value={newQuestion.correctAnswer}
                        onValueChange={(v) => setNewQuestion({ ...newQuestion, correctAnswer: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Vrai">Vrai</SelectItem>
                          <SelectItem value="Faux">Faux</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : newQuestion.type === "QCM" ? (
                      <Select 
                        value={newQuestion.correctAnswer}
                        onValueChange={(v) => setNewQuestion({ ...newQuestion, correctAnswer: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez la bonne réponse" />
                        </SelectTrigger>
                        <SelectContent>
                          {newQuestion.options.filter(o => o.trim()).map((opt, idx) => (
                            <SelectItem key={idx} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Textarea
                        value={newQuestion.correctAnswer}
                        onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                        placeholder="Réponse de référence pour l'évaluation IA..."
                        rows={3}
                      />
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Explication (optionnel)</Label>
                    <Textarea
                      value={newQuestion.explanation}
                      onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                      placeholder="Explication de la bonne réponse..."
                      rows={2}
                    />
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleCreateQuestion}
                    disabled={saving || !newQuestion.question || !newQuestion.correctAnswer}
                  >
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                    Créer la question
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats rapides */}
          <div className="grid grid-cols-4 gap-2">
            <div className="bg-slate-100 dark:bg-zinc-800 rounded-lg p-2 text-center">
              <p className="text-lg font-bold">{questions.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/50 rounded-lg p-2 text-center">
              <p className="text-lg font-bold text-blue-600">{questions.filter(q => q.type === "QCM").length}</p>
              <p className="text-xs text-muted-foreground">QCM</p>
            </div>
            <div className="bg-green-50 dark:bg-green-950/50 rounded-lg p-2 text-center">
              <p className="text-lg font-bold text-green-600">{questions.filter(q => q.type === "TRUE_FALSE").length}</p>
              <p className="text-xs text-muted-foreground">V/F</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-950/50 rounded-lg p-2 text-center">
              <p className="text-lg font-bold text-purple-600">{questions.filter(q => q.type === "TEXT").length}</p>
              <p className="text-xs text-muted-foreground">Texte</p>
            </div>
          </div>

          {/* Warning si moins de 20 questions */}
          {questions.length > 0 && questions.length < 20 && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900">
              <AlertCircle className="h-4 w-4 text-yellow-500 flex-shrink-0" />
              <p className="text-xs text-yellow-700 dark:text-yellow-300">
                Il manque <strong>{20 - questions.length}</strong> question(s) pour le minimum recommandé.
              </p>
            </div>
          )}

          {/* Liste des questions */}
          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
              <HelpCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Aucune question pour ce chapitre</p>
              <p className="text-xs">Utilisez "Générer avec IA" pour créer rapidement des questions</p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
              {questions.map((q, idx) => (
                <div 
                  key={q.id} 
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg border text-sm",
                    !q.isActive ? "opacity-50 bg-gray-50 dark:bg-zinc-900" : "bg-white dark:bg-zinc-800"
                  )}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="text-xs font-mono text-muted-foreground w-6">#{idx + 1}</span>
                    <Badge className={cn("text-white text-[10px] px-1.5", getTypeBadgeColor(q.type))}>
                      {getTypeLabel(q.type)}
                    </Badge>
                    <p className="truncate flex-1 text-xs">{q.question}</p>
                  </div>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setEditingQuestion(q)}
                    >
                      <PenLine className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteQuestion(q.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dialog génération IA */}
      <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Générer des questions avec l'IA</DialogTitle>
            <DialogDescription>
              L'IA génère des questions basées sur le titre "{chapterTitle}"
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="generate" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="generate">Générer</TabsTrigger>
              <TabsTrigger value="review" disabled={generatedQuestions.length === 0}>
                Réviser ({generatedQuestions.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="generate" className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre de questions à générer</Label>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={generateCount}
                  onChange={(e) => setGenerateCount(parseInt(e.target.value) || 5)}
                />
              </div>

              <div className="space-y-2">
                <Label>Types de questions</Label>
                <div className="flex gap-2 flex-wrap">
                  {["QCM", "TRUE_FALSE", "TEXT"].map((type) => (
                    <Button
                      key={type}
                      variant={selectedTypes.includes(type) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        if (selectedTypes.includes(type)) {
                          setSelectedTypes(selectedTypes.filter(t => t !== type));
                        } else {
                          setSelectedTypes([...selectedTypes, type]);
                        }
                      }}
                    >
                      {getTypeLabel(type)}
                    </Button>
                  ))}
                </div>
              </div>

              <Button 
                className="w-full" 
                onClick={handleGenerateQuestions}
                disabled={generating || selectedTypes.length === 0}
              >
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Générer {generateCount} questions
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="review" className="space-y-4">
              {generatedQuestions.length > 0 && (
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={handleSaveAllGenerated} disabled={saving}>
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                    Tout ajouter ({generatedQuestions.length})
                  </Button>
                  <Button variant="outline" onClick={() => setGeneratedQuestions([])}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Tout supprimer
                  </Button>
                </div>
              )}

              <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                {generatedQuestions.map((q, idx) => (
                  <div key={idx} className="p-3 rounded-lg border bg-white dark:bg-zinc-800">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge className={cn("text-white", getTypeBadgeColor(q.type))}>{getTypeLabel(q.type)}</Badge>
                        </div>
                        <p className="text-sm font-medium">{q.question}</p>
                        {q.options && (
                          <div className="flex flex-wrap gap-1">
                            {q.options.map((opt: string, optIdx: number) => (
                              <Badge 
                                key={optIdx} 
                                variant={opt === q.correctAnswer ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {opt}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => handleSaveGeneratedQuestion(q)}
                          disabled={saving}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost"
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => setGeneratedQuestions(prev => prev.filter((_, i) => i !== idx))}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Dialog édition */}
      {editingQuestion && (
        <Dialog open={!!editingQuestion} onOpenChange={() => setEditingQuestion(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Modifier la question</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Question</Label>
                <Textarea
                  value={editingQuestion.question}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Réponse correcte</Label>
                <Textarea
                  value={editingQuestion.correctAnswer}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Explication</Label>
                <Textarea
                  value={editingQuestion.explanation || ""}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label>Points:</Label>
                  <Input
                    type="number"
                    min={1}
                    className="w-20"
                    value={editingQuestion.points}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, points: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label>Active:</Label>
                  <Button
                    variant={editingQuestion.isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setEditingQuestion({ ...editingQuestion, isActive: !editingQuestion.isActive })}
                  >
                    {editingQuestion.isActive ? "Oui" : "Non"}
                  </Button>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setEditingQuestion(null)}>
                  Annuler
                </Button>
                <Button 
                  className="flex-1" 
                  onClick={() => handleUpdateQuestion(editingQuestion)}
                  disabled={saving}
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                  Enregistrer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
