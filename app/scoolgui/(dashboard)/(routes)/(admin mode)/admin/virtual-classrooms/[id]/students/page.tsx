import { getCurrentUser, checkAdminAccess } from "@/lib/utils/auth";
import { enrollStudentToClassroom, removeStudentFromClassroom, syncClassroomEnrollmentStatuses } from "@/lib/actions/student";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { UserPlus, MoreHorizontal, Calendar, Clock, RefreshCw } from "lucide-react";
import { ManageSubscriptionModal } from "../_components/ManageSubscriptionModal";
import Link from "next/link";

interface PageProps {
  params: { id: string };
}

export default async function StudentsPage({ params }: PageProps) {
  const classroomId = params.id;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  // Correction de la requête - récupérer les enrollments directement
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

  // Utilisateurs non inscrits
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

  // Fonction pour déterminer le statut réel basé sur les dates
  const getActualStatusForEnrollment = (enrollment: any) => {
    return getActualStatus(enrollment);
  };

  // Fonction pour le badge de statut
  const getStatusBadge = (enrollment: any) => {
    const actualStatus = getActualStatusForEnrollment(enrollment);
    
    switch (actualStatus) {
      case "ACTIVE":
        return <Badge className="bg-green-500 text-white">Actif</Badge>;
      case "PAUSE":
        return <Badge className="bg-yellow-400 text-white">En pause</Badge>;
      case "NOT":
        return <Badge className="bg-gray-500 text-white">Non abonné</Badge>;
      case "EXPIRED":
        return <Badge className="bg-red-500 text-white">Expiré</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Étudiants</h1>
          <p className="text-muted-foreground">
            Gérez les étudiants de la classe « <strong>{classroom.name}</strong> »
          </p>
        </div>

        <div className="flex gap-2">
          <form
            action={async (formData) => {
              // Call the action and ignore the result to satisfy the type
              await syncClassroomEnrollmentStatuses(formData);
            }}
          >
            <input type="hidden" name="classroomId" value={classroomId} />
            <Button type="submit" variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Synchroniser les statuts
            </Button>
          </form>

          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Ajouter à la classe
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Ajouter un Étudiant</DialogTitle>
                <DialogDescription>
                  Sélectionnez un étudiant et configurez son abonnement.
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
                    className="w-full h-10 border rounded-md px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary max-h-40 overflow-y-auto"
                    size={users.length > 5 ? 5 : undefined}
                  >
                    <option value="">Choisir un étudiant</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.firstName} {u.lastName} - {u.email}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">
                    {users.length} utilisateur(s) disponible(s) pour inscription
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="status">Statut d'abonnement</Label>
                  <select
                    id="status"
                    name="status"
                    required
                    className="w-full h-10 border rounded-md px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    defaultValue="ACTIVE"
                  >
                    <option value="ACTIVE">Actif</option>
                    <option value="PAUSE">En pause</option>
                    <option value="NOT">Non abonné</option>
                  </select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="durationMonths">Durée d'abonnement (mois)</Label>
                  <Input
                    id="durationMonths"
                    name="durationMonths"
                    type="number"
                    min="1"
                    max="24"
                    defaultValue="1"
                    required
                  />
                  <span className="text-xs text-muted-foreground">
                    L'abonnement commencera aujourd'hui et se terminera automatiquement après cette durée.
                  </span>
                </div>

                <DialogFooter>
                  <Button type="submit">Ajouter l'étudiant</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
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
          </div>
        </CardHeader>
        <CardContent>
          {enrollments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun étudiant inscrit dans cette classe.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Date d'inscription</TableHead>
                  <TableHead>Statut d'abonnement</TableHead>
                  <TableHead>Période</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.map((enrollment) => {
                  const student = enrollment.User;
                  const actualStatus = getActualStatusForEnrollment(enrollment);
                  const daysLeft = enrollment.endDate 
                    ? Math.ceil((new Date(enrollment.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                    : null;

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
                        {new Date(enrollment.enrollmentDate).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {getStatusBadge(enrollment)}
                          {actualStatus === "ACTIVE" && daysLeft !== null && (
                            <div className="text-xs text-muted-foreground">
                              {daysLeft > 0 ? `${daysLeft} jours restants` : "Expire aujourd'hui"}
                            </div>
                          )}
                          {actualStatus === "EXPIRED" && (
                            <div className="text-xs text-red-600">
                              Expiré depuis {daysLeft ? Math.abs(daysLeft) : 0} jours
                            </div>
                          )}
                          {enrollment.status !== actualStatus && (
                            <div className="text-xs text-amber-600">
                              (Statut DB: {enrollment.status})
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {enrollment.startDate && enrollment.endDate ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {new Date(enrollment.startDate).toLocaleDateString("fr-FR")} - {new Date(enrollment.endDate).toLocaleDateString("fr-FR")}
                              </span>
                            </div>
                            {enrollment.durationMonths && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span>{enrollment.durationMonths} mois</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">Non défini</span>
                        )}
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
                            <DropdownMenuItem>
                              Gérer l'abonnement
                            </DropdownMenuItem>
                            <form action={removeStudentFromClassroom}>
                              <input type="hidden" name="enrollmentId" value={enrollment.id} />
                              <input type="hidden" name="classroomId" value={classroomId} />
                              <button
                                type="submit"
                                className="text-red-600 w-full px-2 py-1 text-left text-sm hover:bg-red-50 rounded"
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
