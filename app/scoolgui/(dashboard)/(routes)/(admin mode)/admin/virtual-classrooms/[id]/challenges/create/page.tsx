'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

interface PageProps {
  params: { id: string };
}

export default function CreateChallengePage({ params }: PageProps) {
  const { id: classroomId } = params;

  // États pour chaque champ du challenge
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [questions, setQuestions] = useState<any[]>([]);

  // Pour la génération IA
  const [aiPrompt, setAiPrompt] = useState("");
  const [nbQuestions, setNbQuestions] = useState(5);
  const [loadingAI, setLoadingAI] = useState(false);

  // Pour l'affichage du statut
  const expired = expiresAt && new Date(expiresAt) < new Date();
  const statusLabel = expired ? "Expiré" : "Actif";

  // Calcul automatique de la récompense
  const rewardValue = `${questions.length * 5}`;

  async function handleAIGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoadingAI(true);
    const res = await fetch("/api/ai/generate-challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: aiPrompt, nbQuestions }),
    });
    const data = await res.json();
    setLoadingAI(false);
    if (data.title) setTitle(data.title);
    if (data.description) setDescription(data.description);
    if (data.questions) setQuestions(data.questions);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        reward: rewardValue,
        classroomId,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        questions,
      }),
    });
    window.location.href = `/scoolgui/admin/virtual-classrooms/${classroomId}?tab=challenges`;
  }

  return (
    <div className=" mx-auto p-6">
        <Button className="bg-primary/10" asChild variant="ghost">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}?tab=challenges`}>
            Retour
          </Link>
        </Button>
      <div className="mb-6 px-5 flex items-center gap-4">
        <h1 className="text-2xl font-bold">Créer un challenge</h1>
        <span className={`ml-auto px-3 py-1 rounded-full text-xs font-semibold ${expired ? "bg-destructive/10 text-destructive" : "bg-green-100 text-green-700"}`}>
          Statut : {statusLabel}
        </span>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 bg-muted/30 rounded-xl p-6 shadow">
        {/* Génération IA */}
        <div className="flex flex-col gap-2 bg-muted/10 rounded-lg p-4 mb-2">
          <label className="text-sm font-medium">Générer un challenge avec Gemini</label>
          <textarea
            className="rounded border px-3 py-2"
            placeholder="Consignes pour l'IA (ex: QCM et vrai/faux sur les fractions, niveau collège, questions variées...)"
            value={aiPrompt}
            onChange={e => setAiPrompt(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <label className="text-sm">Nombre de questions :</label>
            <input
              type="number"
              min={1}
              max={20}
              value={nbQuestions}
              onChange={e => setNbQuestions(Number(e.target.value))}
              className="w-16 rounded border px-2 py-1"
            />
            <Button type="button" onClick={handleAIGenerate} disabled={loadingAI || !aiPrompt}>
              {loadingAI ? "Génération..." : "Générer avec Gemini"}
            </Button>
          </div>
        </div>
        {/* Champs classiques */}
        <div>
          <label className="block text-sm font-medium mb-1">Titre</label>
          <input
            name="title"
            className="w-full rounded border px-3 py-2"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            className="w-full rounded border px-3 py-2"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Date d'expiration</label>
          <input
            name="expiresAt"
            type="datetime-local"
            value={expiresAt}
            onChange={e => setExpiresAt(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
          <span className="text-xs text-muted-foreground">Après cette date, le challenge sera marqué comme expiré.</span>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Récompense</label>
          <input
            name="reward"
            value={rewardValue}
            className="w-full rounded border px-3 py-2 bg-muted cursor-not-allowed"
            readOnly
            tabIndex={-1}
          />
          <span className="text-xs text-muted-foreground">La récompense est automatiquement calculée : nombre de questions × 5</span>
        </div>
        {/* Aperçu des questions générées */}
        {questions.length > 0 && (
          <div className="bg-muted/20 rounded-lg p-4 mt-4">
            <h3 className="font-semibold mb-2">Aperçu des questions générées</h3>
            <ol className="space-y-2 list-decimal ml-6">
              {questions.map((q, i) => (
                <li key={i}>
                  <div>
                    <span className="font-medium">{q.type?.toUpperCase()} :</span> {q.text}
                  </div>
                  {q.type === "qcm" && (
                    <ul className="list-disc ml-6">
                      {q.options?.map((opt: string, idx: number) => (
                        <li key={idx}>{opt}</li>
                      ))}
                    </ul>
                  )}
                  <div className="text-xs text-muted-foreground">
                    Réponse attendue : <span className="font-mono">{q.answer}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
        <Button type="submit" className="mt-2 w-full">
          Créer le challenge
        </Button>
      </form>
    </div>
  );
}