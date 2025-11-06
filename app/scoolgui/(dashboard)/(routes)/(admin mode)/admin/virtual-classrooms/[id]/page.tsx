import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import ClassroomHeaderActions from "./_components/ClassroomHeaderActions";
import { ClassroomOverviewCard } from "./_components/ClassroomOverviewCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ClassroomCoursesTab from "./_components/ClassroomCoursesTab";
import { ClassroomAssignmentsTab } from "./_components/ClassroomAssignmentsTab";
import { ClassroomStudentsTab } from "./_components/ClassroomStudentsTab";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Trophy } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClassroomExercisesTab } from "./_components/ClassroomExercises";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function AdminVirtualClassroomDetailsPage({
  params,
}: PageProps) {
  const { id } = params;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  const classroom = await prisma.virtualClassroom.findUnique({
    where: { id },
    include: {
      User: true,
      VirtualClassroomEnrollment: {
        include: { User: true },
      },
      VirtualCourse: { orderBy: { order: "asc" } },
      Assignment: { orderBy: { dueDate: "asc" } },
    },
  });

  // Récupérer les challenges de la classe
  const challenges = await prisma.challenge.findMany({
    where: { classroomId: id },
    orderBy: { createdAt: "desc" },
  });

  // Récupérer les exercices de la classe
  const exercisesRaw = await prisma.virtualClassroomExercise.findMany({
    where: { classroomId: id },
    orderBy: { createdAt: "desc" },
  });

  // Adapter les exercices pour le composant (description: null -> undefined)
  const exercises = exercisesRaw.map((ex) => ({
    ...ex,
    description: ex.description ?? undefined,
    instructions: ex.instructions ?? undefined,
    points: ex.points ?? undefined,
    answer: ex.answer ?? undefined,
    createdAt: ex.createdAt.toISOString(),
    updatedAt: ex.updatedAt.toISOString(),
  }));

  if (!classroom) {
    return (
      <div className="p-6">
        <div className="text-center py-20 border rounded-xl border-dashed bg-muted/30 shadow-sm">
          <h2 className="text-2xl font-semibold mb-3">Classe introuvable</h2>
          <p className="text-muted-foreground mb-6">
            Cette classe n'existe pas ou a été supprimée.
          </p>
          <Button asChild>
            <a href="/scoolgui/admin/virtual-classrooms">Retour à la liste</a>
          </Button>
        </div>
      </div>
    );
  }

  const formattedTeacher = classroom.User
    ? {
        name: `${classroom.User.firstName || ""} ${
          classroom.User.lastName || ""
        }`.trim(),
        email: classroom.User.email,
      }
    : null;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-screen-2xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-foreground">
          Gestion de la classe virtuelle
        </h1>
      </div>
      <ClassroomHeaderActions id={id} />

      <ClassroomOverviewCard
        classroom={{
          ...classroom,
          price: parseFloat(classroom.price.toString()),
          User: formattedTeacher,
        }}
      />

      <Tabs defaultValue="courses" className="w-full mt-4">
        <TabsList className="w-full grid grid-cols-5 gap-2 rounded-xl bg-muted p-1 shadow-sm">
          <TabsTrigger
            value="courses"
            className="text-sm md:text-base rounded-lg transition-colors data-[state=active]:bg-primary data-[state=active]:text-white"
          >
            Cours
          </TabsTrigger>
          <TabsTrigger
            value="assignments"
            className="text-sm md:text-base rounded-lg transition-colors data-[state=active]:bg-primary data-[state=active]:text-white"
          >
            Devoirs
          </TabsTrigger>
          <TabsTrigger
            value="students"
            className="text-sm md:text-base rounded-lg transition-colors data-[state=active]:bg-primary data-[state=active]:text-white"
          >
            Étudiants
          </TabsTrigger>
          <TabsTrigger
            value="challenges"
            className="text-sm md:text-base rounded-lg transition-colors data-[state=active]:bg-primary data-[state=active]:text-white"
          >
            Challenges
          </TabsTrigger>

          <TabsTrigger
            value="exercises"
            className="text-sm md:text-base rounded-lg transition-colors data-[state=active]:bg-primary data-[state=active]:text-white"
          >
            Exercices
          </TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="mt-6">
          <ClassroomCoursesTab
            classroomId={id}
            courses={classroom.VirtualCourse}
          />
        </TabsContent>

        <TabsContent value="assignments" className="mt-6">
          <ClassroomAssignmentsTab
            classroomId={id}
            assignments={classroom.Assignment}
          />
        </TabsContent>

        <TabsContent value="students" className="mt-6">
          <ClassroomStudentsTab
            classroomId={id}
            enrollments={classroom.VirtualClassroomEnrollment.map((enr) => ({
              ...enr,
              student: {
                id: enr.User?.id || "",
                name: `${enr.User?.firstName || ""} ${
                  enr.User?.lastName || ""
                }`.trim(),
                email: enr.User?.email || "",
              },
            }))}
          />
        </TabsContent>

        <TabsContent value="exercises" className="mt-6">
          <ClassroomExercisesTab classroomId={id} exercises={exercises} />
        </TabsContent>

        <TabsContent value="challenges" className="mt-6">
          <div className=" mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Challenges de la classe</h2>
              <Button asChild>
                <Link
                  href={`/scoolgui/admin/virtual-classrooms/${id}/challenges/create`}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un challenge
                </Link>
              </Button>
            </div>
            {challenges.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed text-center">
                <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
                <div className="text-lg font-semibold mb-2">
                  Aucun challenge
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Commencez par ajouter un challenge à cette classe.
                </p>
                <Button asChild>
                  <Link
                    href={`/scoolgui/admin/virtual-classrooms/${id}/challenges/create`}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un premier challenge
                  </Link>
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Titre</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Récompense</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {challenges.map((challenge) => {
                    const expired =
                      challenge.expiresAt &&
                      new Date(challenge.expiresAt) < new Date();
                    return (
                      <TableRow key={challenge.id}>
                        <TableCell className="font-medium">
                          {challenge.title}
                        </TableCell>
                        <TableCell>{challenge.description}</TableCell>
                        <TableCell>{challenge.reward}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              expired
                                ? "bg-destructive/10 text-destructive"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {expired ? "Expiré" : "Actif"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild size="sm" variant="ghost">
                            <Link
                              href={`/scoolgui/admin/virtual-classrooms/${id}/challenges/${challenge.id}`}
                            >
                              Gérer
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
