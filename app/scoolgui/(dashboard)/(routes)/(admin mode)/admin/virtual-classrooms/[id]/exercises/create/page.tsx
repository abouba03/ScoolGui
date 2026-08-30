"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FileText, ListChecks, CheckCircle2, Sparkles } from "lucide-react";
import ExerciseAttachmentUploader from "@/components/ExerciseAttachmentUploader";
import Editor from "@/components/editor";

export default function CreateExercisePage() {
  const router = useRouter();
  const params = useParams();
  const classroomId = params.id as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [points, setPoints] = useState<number | "">("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState<string | undefined>(undefined);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [courseId, setCourseId] = useState<string>("");

  useEffect(() => {
    fetch(`/api/virtual-classrooms/${classroomId}/courses`)
      .then((res) => res.json())
      .then((data) => setCourses(Array.isArray(data) ? data : []));
  }, [classroomId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch(
      `/api/virtual-classrooms/${classroomId}/exercices`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          instructions,
          points: points === "" ? null : Number(points),
          answer,
          correctionFiles: fileUrl ?? "",
          courseId: courseId || null,
        }),
      }
    );

    if (res.ok) {
      router.push(
        `/scoolgui/admin/virtual-classrooms/${classroomId}?tab=exercises`
      );
    } else {
      const data = await res.json();
      setError(data.error || "Erreur lors de la création de l'exercice.");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
          <Sparkles className="h-4 w-4" />
          Générateur d'exercice
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Créer un nouvel exercice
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
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Titre de l'exercice"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-sm font-medium">
                  Cours associé <span className="text-muted-foreground font-normal">(optionnel)</span>
                </label>
                <select
                  className="w-full border rounded-md px-3 py-2 bg-background"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                >
                  <option value="">Aucun</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium">
                  Points <span className="text-muted-foreground font-normal">(optionnel)</span>
                </label>
                <Input
                  type="number"
                  min={0}
                  value={points}
                  onChange={(e) =>
                    setPoints(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  placeholder="Nombre de points"
                />
              </div>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">Description</label>
              <Editor value={description} onChange={setDescription} />
            </div>
          </CardContent>
        </Card>

        {/* Contenu / Instructions */}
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
            disabled={loading}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="animate-spin h-4 w-4 mr-2" />}
            Créer l'exercice
          </Button>
        </div>
      </form>
    </div>
  );
}
