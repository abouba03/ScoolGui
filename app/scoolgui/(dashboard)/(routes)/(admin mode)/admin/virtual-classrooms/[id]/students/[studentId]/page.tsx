import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { 
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  Calendar,
  Edit
} from "lucide-react";
import { prisma } from "@/lib/db";

interface PageProps {
  params: {
    id: string;
    studentId: string;
  };
}

export default async function StudentProfilePage({ params }: PageProps) {
  const { id: classroomId, studentId } = params;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  const student = await prisma.user.findUnique({
    where: { id: studentId },
  });

  const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
    where: {
      studentId,
      classroomId,
    },
    include: {
      VirtualClassroom: true,
    },
  });

  const completedAssignments = await prisma.assignmentSubmission.count({
    where: {
      studentId,
      Assignment: { classroomId },
    },
  });

  const courseProgress = await prisma.courseProgress.findMany({
    where: {
      userId: studentId,
      // Assuming you want all courseProgress for courses in this classroom,
      // you may need to fetch courseIds for the classroom first.
      // If you have a single courseId, use: courseId: "someCourseId"
      // Otherwise, fetch courseIds and use: courseId: { in: [...] }
    },
  });

  // Replace 'score' with the correct numeric field name from your AssignmentSubmission model, e.g., 'grade'
  const averageScore = await prisma.assignmentSubmission.aggregate({
    where: {
      studentId,
      Assignment: { classroomId },
    },
    _avg: { grade: true }, // Change 'grade' to your actual numeric field name
  });

  const classroomName = enrollment?.VirtualClassroom?.name ?? "Classe inconnue";

  if (!student || !enrollment) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux Étudiants
            </Button>
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
          <h3 className="text-xl font-medium mb-2">Étudiant Non Trouvé</h3>
          <p className="text-muted-foreground mb-4">Aucune inscription trouvée pour cet étudiant dans cette classe.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/students`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Profil Étudiant</h1>
            <p className="text-muted-foreground">
              Détails et progression de l'étudiant dans la classe « {classroomName} »
            </p>
          </div>
        </div>
        <Button>
          <Edit className="h-4 w-4 mr-2" />
          Modifier
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations Personnelles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 mb-6">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {`${(student.firstName ?? "")[0] ?? ""}${(student.lastName ?? "")[0] ?? ""}`.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">{`${student.firstName ?? ""} ${student.lastName ?? ""}`.trim()}</h2>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{student.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Inscrit le {new Date(student.createAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <span className="text-2xl font-bold">{courseProgress.length}</span>
                      <span className="text-sm text-muted-foreground">Cours Suivis</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <span className="text-2xl font-bold">{completedAssignments}</span>
                      <span className="text-sm text-muted-foreground">Devoirs Rendus</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <GraduationCap className="h-6 w-6 text-primary" />
                      </div>
                      <span className="text-2xl font-bold">{Math.round(averageScore._avg.grade ?? 0)}%</span>
                      <span className="text-sm text-muted-foreground">Moyenne Générale</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Classe Virtuelle</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/30 rounded-lg">
                  <h3 className="font-medium mb-1">{classroomName}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Date d'inscription: {new Date(enrollment.enrollmentDate).toLocaleDateString()}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Progression Globale</span>
                    <span className="text-sm font-medium">{enrollment.completionPercent ?? 0}%</span>
                  </div>
                  <Progress value={enrollment.completionPercent ?? 0} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
