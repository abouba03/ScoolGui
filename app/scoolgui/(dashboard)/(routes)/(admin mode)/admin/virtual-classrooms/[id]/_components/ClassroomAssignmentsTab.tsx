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

interface Assignment {
  id: string;
  title: string;
  dueDate: Date;
}

interface Props {
  classroomId: string;
  assignments: Assignment[];
}

export function ClassroomAssignmentsTab({ classroomId, assignments }: Props) {
  const [isPending, startTransition] = useTransition();

  async function handleDeleteAssignment(assignmentId: string) {
    startTransition(async () => {
      await fetch(
        `/api/admin/virtual-classrooms/${classroomId}/assignments/${assignmentId}/delete`,
        { method: "POST" }
      );
      window.location.reload();
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle>Devoirs</CardTitle>
          <CardDescription>Gérez les devoirs de cette classe virtuelle</CardDescription>
        </div>
        <Button asChild>
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/create`}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un devoir
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed shadow-sm">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun devoir</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Commencez à ajouter des devoirs pour cette classe
            </p>
            <Button asChild>
              <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/create`}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter le premier devoir
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Date limite</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium text-foreground">{assignment.title}</TableCell>
                    <TableCell>
                      {new Date(assignment.dueDate).toLocaleDateString("fr-FR", {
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
                              href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/${assignment.id}`}
                            >
                              Voir
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/${assignment.id}/edit`}
                            >
                              Modifier
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteAssignment(assignment.id)}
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
