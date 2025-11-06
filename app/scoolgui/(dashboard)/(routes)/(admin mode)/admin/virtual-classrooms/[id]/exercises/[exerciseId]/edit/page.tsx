"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ExerciseAttachmentUploader from "@/components/ExerciseAttachmentUploader";
import Editor from "@/components/editor"; // Ton composant Editor custom

export default function EditExercisePage() {
  const router = useRouter();
  const params = useParams();
  const classroomId = params.id as string;
  const exerciseId = params.exerciseId as string;

  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [points, setPoints] = useState<number | "">("");
  const [answer, setAnswer] = useState("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/virtual-classrooms/${classroomId}/exercices/${exerciseId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data || data.error) {
          setError("Exercice introuvable");
        } else {
          setExercise(data);
          setTitle(data.title || "");
          setDescription(data.description || "");
          setInstructions(data.instructions || "");
          setPoints(data.points ?? "");
          setAnswer(data.answer || "");
          setFileUrl(data.correctionFiles || "");
        }
        setLoading(false);
      });
  }, [classroomId, exerciseId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const res = await fetch(
      `/api/virtual-classrooms/${classroomId}/exercices`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseId,
          title,
          description,
          instructions,
          points: points === "" ? null : Number(points),
          answer,
          correctionFiles: fileUrl ?? "",
        }),
      }
    );

    if (res.ok) {
      router.push(`/scoolgui/admin/virtual-classrooms/${classroomId}?tab=exercises`);
    } else {
      const data = await res.json();
      setError(data.error || "Erreur lors de la modification.");
    }
  }

  if (loading) {
    return <div className="text-center py-10">Chargement...</div>;
  }
  if (error) {
    return <div className="text-center text-red-600 py-10">{error}</div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>Modifier l'exercice</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block mb-1 font-medium">Titre *</label>
              <Input
                name="title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Description</label>
              <Editor value={description} onChange={setDescription} />
            </div>
            <div>
              <label className="block mb-1 font-medium">Instructions</label>
              <Textarea
                name="instructions"
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Points</label>
              <Input
                name="points"
                type="number"
                min={0}
                value={points}
                onChange={e => setPoints(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Réponse attendue</label>
              <Input
                name="answer"
                value={answer}
                onChange={e => setAnswer(e.target.value)}
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Fichier de l'exercice</label>
              <ExerciseAttachmentUploader
                name="correctionFiles"
                defaultValue={fileUrl}
                onChange={setFileUrl}
              />
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <div className="flex gap-2">
              <Button type="submit">Enregistrer</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Annuler
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}