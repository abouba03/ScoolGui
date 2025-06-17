import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Search, MoreHorizontal, UserPlus } from "lucide-react";
import { prisma } from "@/lib/db";
import { enrollStudentToClassroom, removeStudentFromClassroom } from "@/lib/actions/student";
import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";

interface PageProps {
  params: { id: string }; // classroomId
}

export default async function StudentsPage({ params }: PageProps) {
  const classroomId = params.id;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  // Étudiants inscrits à cette classe et ayant payé
  const enrollments = await prisma.virtualClassroomEnrollment.findMany({
    where: {
      classroomId,
      paymentStatus: "COMPLETED",
    },
    include: {
      User: true,
      VirtualClassroom: true,
    },
  });

  // Tous les utilisateurs qui ne sont pas déjà inscrits
  const alreadyEnrolledIds = enrollments.map((e) => e.studentId);
  const users = await prisma.user.findMany({
    where: {
      NOT: { id: { in: alreadyEnrolledIds } },
    },
  });

  const classroom = await prisma.virtualClassroom.findUnique({
    where: { id: classroomId },
  });

  if (!classroom) {
    return <div className="p-6 text-center">Classe introuvable.</div>;
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Étudiants</h1>
          <p className="text-muted-foreground">
            Ajoutez des étudiants existants à la classe « <strong>{classroom.name}</strong> »
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Ajouter à la classe
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Ajouter un Étudiant</DialogTitle>
              <DialogDescription>
                Sélectionnez un étudiant existant à inscrire dans cette classe.
              </DialogDescription>
            </DialogHeader>

            <form action={enrollStudentToClassroom} className="grid gap-4 py-4">
              <input type="hidden" name="classroomId" value={classroomId} />
              <div className="grid gap-2">
                <Label htmlFor="studentId">Étudiant</Label>
                <select
                  id="studentId"
                  name="studentId"
                  required
                  className="w-full h-9 border rounded px-2 text-sm"
                >
                  <option value="">Choisir un étudiant</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName} - {u.email}
                    </option>
                  ))}
                </select>
              </div>

              <DialogFooter>
                <Button type="submit">Ajouter</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Étudiants inscrits</CardTitle>
              <CardDescription>
                {enrollments.length} étudiant{enrollments.length !== 1 ? "s" : ""} inscrit{enrollments.length !== 1 ? "s" : ""}
              </CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Rechercher un étudiant..." className="pl-9 w-[300px]" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Date d'inscription</TableHead>
                <TableHead>Classe</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((enrollment) => {
                const student = enrollment.User;
                return (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-medium">
                            {(student.firstName?.[0] ?? "") + (student.lastName?.[0] ?? "")}
                          </span>
                        </div>
                        <span className="font-medium">
                          {`${student.firstName ?? ""} ${student.lastName ?? ""}`.trim()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{student.email}</TableCell>
                    <TableCell>
                      {new Date(student.createAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{classroom.name}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-500 text-white">Payé</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students/${student.id}`}>
                              Voir le profil
                            </Link>
                          </DropdownMenuItem>
                          <form action={removeStudentFromClassroom}>
                            <input type="hidden" name="enrollmentId" value={enrollment.id} />
                            <input type="hidden" name="classroomId" value={classroomId} />
                            <button
                              type="submit"
                              className="text-red-600 w-full px-2 py-1 text-left hover:bg-red-50"
                            >
                              Retirer de la classe
                            </button>
                          </form>

                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
