"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, FileText, ListChecks, CheckCircle2, Sparkles } from "lucide-react";
import ExerciseAttachmentUploader from "@/components/ExerciseAttachmentUploader";
import Editor from "@/components/editor"; // Ton composant Editor custom

export default function EditExercisePage() {
  const router = useRouter();
  const params = useParams();
  const classroomId = params.id as string;
  const exerciseId = params.exerciseId as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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
    setSubmitting(true);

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
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="text-center py-10">Chargement...</div>;
  }
  if (error) {
    return <div className="text-center text-red-600 py-10">{error}</div>;
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
          <Sparkles className="h-4 w-4" />
          Générateur d'exercice
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Modifier l'exercice
        </h1>
        <p className="text-sm text-muted-foreground">
          Seul le titre est obligatoire. Remplis le reste selon tes besoins.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations principales */}
        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4 text-blue-600" />
              Informations générales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block mb-1 text-sm font-medium">Titre *</label>
              <Input
                name="title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">
                Points <span className="text-muted-foreground font-normal">(optionnel)</span>
              </label>
              <Input
                name="points"
                type="number"
                min={0}
                value={points}
                onChange={e => setPoints(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">Description</label>
              <Editor value={description} onChange={setDescription} />
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="h-4 w-4 text-blue-600" />
              Instructions pour l'élève
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Editor value={instructions} onChange={setInstructions} />
            <div>
              <label className="block mb-1 text-sm font-medium">
                Fichier de l'exercice <span className="text-muted-foreground font-normal">(optionnel)</span>
              </label>
              <ExerciseAttachmentUploader
                name="correctionFiles"
                defaultValue={fileUrl}
                onChange={setFileUrl}
              />
            </div>
          </CardContent>
        </Card>

        {/* Résolution */}
        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Résolution <span className="text-muted-foreground text-sm font-normal">(optionnel)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Editor value={answer} onChange={setAnswer} />
          </CardContent>
        </Card>

        {error && <div className="text-red-600 text-sm">{error}</div>}

        <div className="flex gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={submitting}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="animate-spin h-4 w-4 mr-2" />}
            Enregistrer
          </Button>
        </div>
      </form>
    </div>
  );
}