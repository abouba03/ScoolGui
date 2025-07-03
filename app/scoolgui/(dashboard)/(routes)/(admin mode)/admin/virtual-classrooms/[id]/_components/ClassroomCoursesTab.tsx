"use client";

import { VirtualCourse } from "@prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTransition } from "react";

interface ClassroomCoursesTabProps {
  courses: VirtualCourse[];
  classroomId: string;
}

export default function ClassroomCoursesTab({
  courses,
  classroomId,
}: ClassroomCoursesTabProps) {
  // Utilise useTransition pour la suppression
  const [isPending, startTransition] = useTransition();

  // Appelle l'API server action via fetch (évite les server actions inline)
  async function handleDeleteCourse(courseId: string) {
    startTransition(async () => {
      await fetch(
        `/api/admin/virtual-classrooms/${classroomId}/courses/${courseId}/delete`,
        {
          method: "POST",
        }
      );
      // Rafraîchit la page pour voir la liste à jour
      window.location.reload();
    });
  }

  return (
    <Card className="w-full overflow-x-auto">
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <CardTitle className="text-xl">Cours disponibles</CardTitle>
          <CardDescription>
            Gérez les cours associés à cette classe virtuelle.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/courses/create`}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un cours
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
        {courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed text-center">
            <CardTitle className="text-lg mb-2">Aucun cours</CardTitle>
            <p className="text-sm text-muted-foreground mb-4">
              Commencez par ajouter un cours à cette classe.
            </p>
            <Button asChild>
              <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/courses/create`}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un premier cours
              </Link>
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Ordre</TableHead>
                <TableHead>Titre</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>{course.order}</TableCell>
                  <TableCell className="font-medium">{course.title}</TableCell>
                  <TableCell>
                    <Badge variant={course.isPublished ? "default" : "outline"}>
                      {course.isPublished ? "Publié" : "Brouillon"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          Options
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/courses/${course.id}`}>
                            Ouvrir
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDeleteCourse(course.id)}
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
        )}
      </CardContent>
    </Card>
  );
}
