"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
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
    <div className="max-w-2xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>Créer un nouvel exercice</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Informations principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-1 font-medium">Titre *</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Titre de l'exercice"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">
                  Cours associé (optionnel)
                </label>
                <select
                  className="w-full border rounded px-3 py-2"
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
                <label className="block mb-1 font-medium">Points</label>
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
            {/* Contenu */}
            <div className="space-y-4">
              <div>
                <label className="block mb-1 font-medium">Description</label>
                <Editor value={description} onChange={setDescription} />
              </div>
              <div>
                <label className="block mb-1 font-medium">Instructions</label>
                <Textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Consignes détaillées pour l'élève"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">
                  Fichier de l'exercice (optionnel)
                </label>
                <ExerciseAttachmentUploader
                  name="correctionFiles"
                  onChange={setFileUrl}
                />
              </div>
            </div>
            {/* Correction */}
            <div>
              <label className="block mb-1 font-medium">
                Réponse attendue (optionnel)
              </label>
              <Input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Réponse attendue"
              />
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="animate-spin h-4 w-4 mr-2" />}
                Créer l'exercice
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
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
