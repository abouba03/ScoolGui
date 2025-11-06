"use client";

import { Plus, FileText, MoreVertical } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTransition } from "react";

// Utility function to strip HTML tags from a string
function stripHtml(html?: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>?/gm, "");
}

interface Exercise {
  id: string;
  title: string;
  description?: string;
  points?: number;
  createdAt: string;
}

interface Props {
  classroomId: string;
  exercises: Exercise[];
}

export function ClassroomExercisesTab({ classroomId, exercises }: Props) {
  const [isPending, startTransition] = useTransition();

  async function handleDeleteExercise(exerciseId: string) {
    startTransition(async () => {
      await fetch(
        `/api/admin/virtual-classrooms/${classroomId}/exercises/${exerciseId}/delete`,
        { method: "POST" }
      );
      window.location.reload();
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle>Exercices</CardTitle>
          <CardDescription>Gérez les exercices de cette classe virtuelle</CardDescription>
        </div>
        <Button asChild>
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/exercises/create`}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un exercice
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
        {exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed shadow-sm">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun exercice</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Commencez à ajouter des exercices pour cette classe
            </p>
            <Button asChild>
              <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/exercises/create`}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter le premier exercice
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>Date de création</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exercises.map((exercise) => (
                  <TableRow key={exercise.id}>
                    <TableCell className="font-medium text-foreground">{exercise.title}</TableCell>
                    <TableCell>
                      {stripHtml(exercise.description)?.slice(0, 80) || "-"}
                      {stripHtml(exercise.description).length > 80 ? "…" : ""}
                    </TableCell>
                    <TableCell>{exercise.points ?? "-"}</TableCell>
                    <TableCell>
                      {new Date(exercise.createdAt).toLocaleDateString("fr-FR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/scoolgui/admin/virtual-classrooms/${classroomId}/exercises/${exercise.id}`}
                            >
                              Voir
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/scoolgui/admin/virtual-classrooms/${classroomId}/exercises/${exercise.id}/edit`}
                            >
                              Modifier
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteExercise(exercise.id)}
                            disabled={isPending}
                          >
                            {isPending ? "Suppression..." : "Supprimer"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}