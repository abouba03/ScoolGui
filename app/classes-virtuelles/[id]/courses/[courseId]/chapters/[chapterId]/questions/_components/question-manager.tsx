"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, ArrowLeft, Check, Loader2, PenLine, Plus, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";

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

interface QuestionManagerProps {
  chapterId: string;
  chapterTitle: string;
  courseTitle: string;
  classroomId: string;
}

export default function QuestionManager({ chapterId, chapterTitle, courseTitle, classroomId }: QuestionManagerProps) {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [generateCount, setGenerateCount] = useState(5);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["QCM", "TRUE_FALSE", "TEXT"]);

  // Formulaire nouvelle question
  const [newQuestion, setNewQuestion] = useState({
    type: "QCM" as "QCM" | "TRUE_FALSE" | "TEXT",
    question: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    explanation: "",
    points: 1
  });

  useEffect(() => {
    loadQuestions();
  }, [chapterId]);

  async function loadQuestions() {
    setLoading(true);
    try {
      const res = await fetch(`/api/virtual-quiz/questions?chapterId=${chapterId}`);
      if (!res.ok) throw new Error("Erreur chargement");
      const data = await res.json();
      setQuestions(data);
    } catch (err) {
      toast.error("Erreur lors du chargement des questions");
    } finally {
      setLoading(false);
    }
  }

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
      case "QCM": return "bg-blue-500";
      case "TRUE_FALSE": return "bg-green-500";
      case "TEXT": return "bg-purple-500";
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
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Gestion des Questions</h1>
            <p className="text-muted-foreground">{courseTitle} - {chapterTitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowGenerateDialog(true)}>
            <Sparkles className="mr-2 h-4 w-4" />
            Générer avec IA
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nouvelle Question
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Créer une Question</DialogTitle>
                <DialogDescription>
                  Ajoutez une nouvelle question au chapitre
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

                <div className="space-y-2">
                  <Label>Points</Label>
                  <Input
                    type="number"
                    min={1}
                    value={newQuestion.points}
                    onChange={(e) => setNewQuestion({ ...newQuestion, points: parseInt(e.target.value) || 1 })}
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
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{questions.length}</p>
            <p className="text-xs text-muted-foreground">
              {questions.length >= 20 ? "✓ Minimum atteint" : `${20 - questions.length} de plus nécessaires`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">QCM</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{questions.filter(q => q.type === "QCM").length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Vrai/Faux</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{questions.filter(q => q.type === "TRUE_FALSE").length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Texte</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{questions.filter(q => q.type === "TEXT").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Warning si moins de 20 questions */}
      {questions.length < 20 && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardContent className="flex items-center gap-2 pt-4">
            <AlertCircle className="h-5 w-5 text-yellow-500" />
            <p className="text-sm">
              Minimum 20 questions recommandées pour un quiz équilibré. 
              Il manque <strong>{20 - questions.length}</strong> question(s).
            </p>
          </CardContent>
        </Card>
      )}

      {/* Liste des questions */}
      <Card>
        <CardHeader>
          <CardTitle>Questions du chapitre</CardTitle>
          <CardDescription>
            Liste de toutes les questions. L'utilisateur recevra 10 questions aléatoires lors du quiz.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Aucune question pour ce chapitre</p>
              <p className="text-sm">Commencez par créer des questions ou utilisez la génération IA</p>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q, idx) => (
                <Card key={q.id} className={!q.isActive ? "opacity-50" : ""}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">#{idx + 1}</span>
                          <Badge className={getTypeBadgeColor(q.type)}>{getTypeLabel(q.type)}</Badge>
                          <Badge variant="outline">{q.points} pts</Badge>
                          {!q.isActive && <Badge variant="destructive">Désactivée</Badge>}
                        </div>
                        <p className="font-medium">{q.question}</p>
                        {q.options && (
                          <div className="flex flex-wrap gap-2">
                            {(q.options as string[]).map((opt, optIdx) => (
                              <Badge 
                                key={optIdx} 
                                variant={opt === q.correctAnswer ? "default" : "secondary"}
                              >
                                {opt}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {q.type === "TEXT" && (
                          <p className="text-sm text-muted-foreground">
                            <strong>Réponse attendue:</strong> {q.correctAnswer.substring(0, 100)}...
                          </p>
                        )}
                        {q.explanation && (
                          <p className="text-sm text-muted-foreground">
                            <strong>Explication:</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setEditingQuestion(q)}
                        >
                          <PenLine className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-destructive"
                          onClick={() => handleDeleteQuestion(q.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog génération IA */}
      <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Générer des questions avec l'IA</DialogTitle>
            <DialogDescription>
              L'IA va générer des questions basées sur le contenu du chapitre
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
                <Label>Nombre de questions</Label>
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
                <div className="flex gap-2">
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
                <Button className="w-full" onClick={handleSaveAllGenerated} disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                  Ajouter toutes les questions ({generatedQuestions.length})
                </Button>
              )}

              {generatedQuestions.map((q, idx) => (
                <Card key={idx}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <Badge className={getTypeBadgeColor(q.type)}>{getTypeLabel(q.type)}</Badge>
                        <p className="font-medium">{q.question}</p>
                        {q.options && (
                          <div className="flex flex-wrap gap-2">
                            {q.options.map((opt: string, optIdx: number) => (
                              <Badge 
                                key={optIdx} 
                                variant={opt === q.correctAnswer ? "default" : "secondary"}
                              >
                                {opt}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {q.explanation && (
                          <p className="text-sm text-muted-foreground">{q.explanation}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="default" 
                          size="icon"
                          onClick={() => handleSaveGeneratedQuestion(q)}
                          disabled={saving}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-destructive"
                          onClick={() => setGeneratedQuestions(prev => prev.filter((_, i) => i !== idx))}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Dialog édition question */}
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

              <div className="flex items-center justify-between">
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

              <div className="flex gap-2">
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
