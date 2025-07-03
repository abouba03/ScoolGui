import { getCurrentUser } from "@/lib/utils/auth";
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  BookOpen, FileText, MessageSquare, HelpCircle, Clock, Calendar, GraduationCap, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, UserCheck, UserX, BarChart2, Users, CreditCard, Eye
} from "lucide-react";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import { getClassroomAssignments } from "@/lib/actions/assignment";
import { getChatMessages } from "@/lib/actions/chat";
import DashboardDonutChart from "./DashboardDonutChart";
import RedirectPayment from "../_components/redirect-payement";
import { updateExpiredSubscriptions, isSubscriptionValid } from "@/lib/utils/subscription";
import { getActualStatus } from "@/lib/utils/enrollment-status";

export default async function UserDashboardPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  // Vérifier et mettre à jour les abonnements expirés
  await updateExpiredSubscriptions();

  const enrollment = await getUserEnrollment();

  // ✅ Vérification stricte du statut actif
  if (!enrollment || enrollment.VirtualClassroom.id !== params.id) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

  const allAssignments = enrollment
    ? await getClassroomAssignments(enrollment.classroomId)
    : [];

  // Devoirs à rendre = non soumis et pas en retard
  const assignmentsToDo = allAssignments.filter(
    (a: any) =>
      !a.AssignmentSubmission?.length &&
      new Date(a.dueDate) > new Date()
  );

  // Devoirs soumis
  const assignmentsSubmitted = allAssignments.filter(
    (a: any) => a.AssignmentSubmission?.length > 0
  );

  // Devoirs en retard
  const assignmentsLate = allAssignments.filter(
    (a: any) =>
      !a.AssignmentSubmission?.length &&
      new Date(a.dueDate) <= new Date()
  );

  // Prochain devoir à rendre
  const nextAssignment = assignmentsToDo.length > 0
    ? assignmentsToDo.reduce((prev: any, curr: any) =>
        new Date(prev.dueDate) < new Date(curr.dueDate) ? prev : curr
      )
    : null;

  // Cours récents : ici on prend les 4 premiers devoirs comme exemple
  const recentCourses = allAssignments.slice(0, 3);

  const recentMessages = enrollment
    ? await getChatMessages(enrollment.classroomId, 5)
    : [];

  const completionPercent = allAssignments.length > 0
    ? Math.round((assignmentsSubmitted.length / allAssignments.length) * 100)
    : 0;

  // Statistiques fictives pour illustration
  const paymentStatus = enrollment?.paymentStatus === "COMPLETED";
  const isActive = enrollment?.isActive;
  const className = enrollment?.VirtualClassroom?.name || "Classe virtuelle";
  const totalAssignments = allAssignments.length;

  // Chart data
  const totalSubmitted = assignmentsSubmitted.length;
  const totalToDo = assignmentsToDo.length;
  const totalLate = assignmentsLate.length;
  const donutSeries = [totalSubmitted, totalToDo, totalLate];
  const donutLabels = ["Soumis", "À rendre", "En retard"];

  // For responsive overflow/expand
  const [showAllCourses, setShowAllCourses] = [false, () => {}];
  const [showAllAssignments, setShowAllAssignments] = [false, () => {}];

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Background gradient & overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>
      <div className="relative z-10 p-4 sm:p-8 mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold mb-2 text-primary dark:text-white tracking-tight drop-shadow-lg">
              Tableau de Bord
            </h1>
            <p className="text-lg text-muted-foreground dark:text-gray-300 font-medium">
              Bienvenue, <span className="font-semibold">{user.firstName || ""} {user.lastName || ""}</span> dans <span className="ml-1 px-2 py-1 rounded bg-primary/10 dark:bg-secondary/20 text-primary dark:text-white font-semibold shadow-sm">{className}</span>
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge className={`flex items-center gap-1 px-3 py-2 rounded-full font-semibold ${paymentStatus ? "bg-green-500 text-white" : "bg-destructive/80 text-white"}`}>
              <CreditCard className="h-4 w-4 mr-1" />
              {paymentStatus ? "Compte payé" : "Paiement en attente"}
            </Badge>
            <Badge className={`flex items-center gap-1 px-3 py-2 rounded-full font-semibold ${isActive ? "bg-primary/80 text-white" : "bg-destructive/80 text-white"}`}>
              {isActive ? <UserCheck className="h-4 w-4 mr-1" /> : <UserX className="h-4 w-4 mr-1" />}
              {isActive ? "Compte actif" : "Compte inactif"}
            </Badge>
          </div>
        </div>

        {/* Diagramme de répartition en premier */}
        <div className="mb-8 flex flex-col items-center">
          <Card className="w-full mx-auto border-0 shadow-lg py-2 px-0 bg-gradient-to-br from-primary/10 to-background">
            <CardContent className="flex flex-col items-center py-2 px-0">
              <div className="w-full flex flex-col items-center">
                <div className="w-full flex flex-col sm:flex-row items-center justify-between px-3">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart2 className="h-7 w-7 text-primary dark:text-secondary" />
                    <span className="text-lg font-semibold">Répartition des devoirs</span>
                  </div>
                  {/* Custom legend */}
                  <div className="flex gap-4 flex-wrap justify-end z-20">
                    {donutLabels.map((label, idx) => (
                      <div key={label} className="flex items-center gap-2">
                        <span
                          className="inline-block w-3 h-3 rounded-full"
                          style={{
                            background:
                              idx === 0
                                ? "hsl(var(--primary))"
                                : idx === 1
                                ? "hsl(var(--secondary))"
                                : "#ef4444",
                          }}
                        />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="w-full flex justify-center">
                  <div className="w-full max-w-xs h-48">
                    <DashboardDonutChart
                      series={donutSeries}
                      labels={donutLabels}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-primary/10 to-background border-0 shadow-lg py-2">
            <CardContent className="flex flex-col items-center py-2">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-2 shadow">
                <GraduationCap className="h-7 w-7 text-primary" />
              </div>
              <span className="text-2xl font-bold">{completionPercent}%</span>
              <span className="text-sm text-muted-foreground">Progression Globale</span>
              <Progress value={completionPercent} className="w-full mt-2" />
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg py-2">
            <CardContent className="flex flex-col items-center py-2">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2 shadow">
                <FileText className="h-7 w-7 text-blue-600 dark:text-blue-300" />
              </div>
              <span className="text-2xl font-bold">{assignmentsToDo.length}</span>
              <span className="text-sm text-muted-foreground">À rendre</span>
              <span className="text-xs text-muted-foreground mt-1">{assignmentsLate.length} en retard</span>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg py-2">
            <CardContent className="flex flex-col items-center py-2">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2 shadow">
                <CheckCircle className="h-7 w-7 text-green-600 dark:text-green-300" />
              </div>
              <span className="text-2xl font-bold">{assignmentsSubmitted.length}</span>
              <span className="text-sm text-muted-foreground">Déjà soumis</span>
            </CardContent>
          </Card>
        </div>

        {/* Prochain devoir à rendre */}
        {nextAssignment && (
          <Card className="mb-8 border-primary/30 shadow-lg bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <CardTitle>Prochain devoir à rendre</CardTitle>
              </div>
              <CardDescription>
                Ne ratez pas la prochaine échéance !
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{nextAssignment.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{nextAssignment.description}</p>
                  <Badge variant={(() => {
                    const diff = Math.ceil((new Date(nextAssignment.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                    return diff <= 2 ? "destructive" : "default";
                  })()}>
                    {(() => {
                      const diff = Math.ceil((new Date(nextAssignment.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                      return diff > 0
                        ? `${diff} jour${diff > 1 ? "s" : ""} restant${diff > 1 ? "s" : ""}`
                        : "Dernier jour";
                    })()}
                  </Badge>
                </div>
                <Button asChild className="w-full sm:w-auto">
                  <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/assignments/${nextAssignment.id}` : "#"}>
                    Commencer
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Grille principale */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cours récents */}
          <Card>
            <CardHeader>
              <CardTitle>Cours récents</CardTitle>
              <CardDescription>
                Continuez votre apprentissage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 overflow-x-auto max-h-96 pr-2">
                {recentCourses.length === 0 && (
                  <div className="text-muted-foreground text-sm">Aucun cours récent.</div>
                )}
                {recentCourses.map(
                  (course: any, index: number) => (
                    <Link
                      key={course.id ?? index}
                      href={
                        enrollment
                          ? `/classes-virtuelles/${enrollment.classroomId}/courses/${course.id}`
                          : "#"
                      }
                      className="block"
                    >
                      <div
                        className="flex p-3 bg-muted/30 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
                      >
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-3 flex-shrink-0">
                          <span className="font-bold">{index + 1}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium mb-1 truncate">{course.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">{course.description}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {new Date(course.updatedAt).toLocaleDateString("fr-FR", {
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                )}
                {recentCourses.length > 4 && (
                  <div className="flex justify-center mt-2">
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                  </div>
                )}
                <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/courses` : "#"}>
                  <Button className="w-full mt-2">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Voir Tous les Cours
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Devoirs à rendre */}
          <Card>
            <CardHeader>
              <CardTitle>Devoirs à rendre</CardTitle>
              <CardDescription>
                Prochaines échéances
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 overflow-x-auto max-h-96 pr-2">
                {assignmentsToDo.length === 0 && (
                  <div className="text-muted-foreground text-sm">Aucun devoir à rendre.</div>
                )}
                {assignmentsToDo.map((assignment: any, idx: number) => {
                  const due = new Date(assignment.dueDate);
                  const now = new Date();
                  const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={assignment.id} className="p-4 bg-muted/30 rounded-lg border border-border flex flex-col">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{assignment.title}</h3>
                        <Badge variant={diff <= 2 ? "destructive" : "default"}>
                          {diff > 0 ? `${diff} jour${diff > 1 ? "s" : ""} restant${diff > 1 ? "s" : ""}` : "Dernier jour"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {assignment.description}
                      </p>
                      <Button variant="outline" className="w-full" asChild>
                        <Link
                          href={
                            enrollment
                              ? `/classes-virtuelles/${enrollment.classroomId}/assignments/${assignment.id}`
                              : "#"
                          }
                        >
                          Commencer
                        </Link>
                      </Button>
                    </div>
                  );
                })}
                {assignmentsToDo.length > 4 && (
                  <div className="flex justify-center mt-2">
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                  </div>
                )}
                <Link href="/user/assignments">
                  <Button className="w-full mt-2">
                    <FileText className="h-4 w-4 mr-2" />
                    Voir Tous les Devoirs
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Chat de classe */}
          <Card>
            <CardHeader>
              <CardTitle>Chat de Classe</CardTitle>
              <CardDescription>
                Discussions récentes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 flex flex-col max-h-64 overflow-y-auto pr-2">
                {recentMessages.length === 0 && (
                  <div className="text-muted-foreground text-sm">Aucun message récent.</div>
                )}
                {recentMessages.map((msg: any) => (
                  <div className="flex gap-3" key={msg.id}>
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium">{msg.authorInitials}</span>
                    </div>
                    <div className="flex-grow">
                      <div className="bg-muted p-3 rounded-lg">
                        <p className="text-sm">{msg.content}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {msg.authorName} • {msg.time}
                      </p>
                    </div>
                  </div>
                ))}
                <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/chat` : "#"}>
                  <Button className="w-full mt-2">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Ouvrir le Chat
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Mentor IA */}
          <Card>
            <CardHeader>
              <CardTitle>Mentor IA</CardTitle>
              <CardDescription>
                Obtenez de l'aide personnalisée
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-br from-primary/10 to-muted/30 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground mb-4">
                    Votre assistant d'apprentissage personnel est là pour vous aider avec vos cours et devoirs.
                  </p>
                  <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/mentor` : "#"}>
                    <Button className="w-full" variant="secondary">
                      <HelpCircle className="h-4 w-4 mr-2" />
                      Poser une Question
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}