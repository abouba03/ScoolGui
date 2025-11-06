import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";

interface PageProps {
  params: { id: string; exerciseId: string };
}

export default async function ExerciseDetailsPage({ params }: PageProps) {
  const exercise = await prisma.virtualClassroomExercise.findUnique({
    where: { id: params.exerciseId },
    include: {
      VirtualCourse: { select: { title: true } },
    },
  });

  if (!exercise) return notFound();

  return (
    <div className="max-w-2xl mx-auto py-10">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{exercise.title}</CardTitle>
            <Button asChild variant="outline" size="icon">
              <Link href={`/scoolgui/admin/virtual-classrooms/${params.id}?tab=exercises`}>
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
          </div>
          <CardDescription>
            {exercise.VirtualCourse?.title && (
              <span className="text-sm text-muted-foreground">
                Cours associé : <b>{exercise.VirtualCourse.title}</b>
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <span className="font-semibold">Points :</span>{" "}
            {exercise.points ?? "-"}
          </div>
          {exercise.description && (
            <div>
              <span className="font-semibold">Description :</span>
              <div className="text-muted-foreground">{exercise.description}</div>
            </div>
          )}
          {exercise.instructions && (
            <div>
              <span className="font-semibold">Instructions :</span>
              <div className="text-muted-foreground whitespace-pre-line">{exercise.instructions}</div>
            </div>
          )}
          {exercise.correctionFiles && (
            <div>
              <span className="font-semibold">Fichier de l'exercice :</span>
              <div className="flex items-center gap-2 mt-1">
                <FileText className="w-5 h-5 text-primary" />
                <a
                  href={exercise.correctionFiles}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-blue-600"
                >
                  Voir le fichier
                </a>
              </div>
            </div>
          )}
          {exercise.answer && (
            <div>
              <span className="font-semibold">Réponse attendue :</span>
              <div className="text-muted-foreground">{exercise.answer}</div>
            </div>
          )}
          <div className="text-xs text-muted-foreground pt-4">
            Créé le {new Date(exercise.createdAt).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}