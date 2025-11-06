import { getCurrentUser } from "@/lib/utils/auth";
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  BookOpen, FileText, MessageSquare, HelpCircle, Clock, Calendar, GraduationCap, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, UserCheck, UserX, Users, CreditCard, Eye
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import { getClassroomAssignments } from "@/lib/actions/assignment";
import { getChatMessages } from "@/lib/actions/chat";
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

  // Récupérer les cours de la classe et la progression de l'utilisateur
  const classroomCourses = await prisma.virtualCourse.findMany({
    where: { classroomId: enrollment.classroomId },
    select: { id: true, title: true, description: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const courseIds = classroomCourses.map((c) => c.id);

  const userCourseProgress = await prisma.courseProgress.findMany({
    where: { userId: user.id, courseId: { in: courseIds } },
    select: { courseId: true, progress: true, completed: true, lastAccess: true },
  });

  const courseProgressMap: Record<string, any> = Object.fromEntries(
    userCourseProgress.map((p) => [p.courseId, p])
  );

  const totalCourses = classroomCourses.length;
  const completedCourses = userCourseProgress.filter((p) => p.completed).length;
  const inProgressCourses = userCourseProgress.filter((p) => !p.completed && p.progress).length;
  const remainingCourses = Math.max(0, totalCourses - completedCourses);

  const extractPercent = (p: any) => {
    if (!p) return 0;
    if (typeof p === "number") return Math.max(0, Math.min(100, Math.round(p)));
    if (p && typeof p === "object") {
      if (typeof p.percent === "number") return Math.max(0, Math.min(100, Math.round(p.percent)));
      if (typeof p.completed === "number" && typeof p.total === "number" && p.total > 0)
        return Math.round((p.completed / p.total) * 100);
    }
    return 0;
  };

  const avgPercent = Math.round(
    (classroomCourses.reduce((acc, c) => acc + (extractPercent(courseProgressMap[c.id]?.progress) || 0), 0) || 0) /
      Math.max(1, totalCourses)
  );

  // Courses to display (most recent first)
  const coursesForDisplay = classroomCourses.slice(0, 6);

  // Chapters for these courses
  const chapters = await prisma.virtualCourseChapter.findMany({
    where: { courseId: { in: courseIds } },
    select: { id: true, courseId: true },
  });

  const chapterCounts: Record<string, number> = {};
  const chaptersByCourse: Record<string, string[]> = {};
  chapters.forEach((ch) => {
    chapterCounts[ch.courseId] = (chapterCounts[ch.courseId] || 0) + 1;
    chaptersByCourse[ch.courseId] = chaptersByCourse[ch.courseId] || [];
    chaptersByCourse[ch.courseId].push(ch.id);
  });

  // Helpers to interpret stored progress JSON
  const parseProgress = (progress: any) => {
    const watched = new Set<string>();
    const completed = new Set<string>();
    if (!progress) return { watched, completed };
    // If progress is array -> treat as completed chapter ids
    if (Array.isArray(progress)) {
      progress.forEach((id) => { if (id) { watched.add(String(id)); completed.add(String(id)); } });
      return { watched, completed };
    }
    if (typeof progress === 'number') {
      // unknown numeric progress -> ignore per-chapter
      return { watched, completed };
    }
    if (typeof progress === 'object') {
      // common shapes
      if (Array.isArray(progress.completed)) {
        progress.completed.forEach((id:any)=> completed.add(String(id)));
      }
      if (Array.isArray(progress.watched)) {
        progress.watched.forEach((id:any)=> watched.add(String(id)));
      }
      if (Array.isArray(progress.chapters)) {
        progress.chapters.forEach((c:any)=>{
          const id = c?.id || c?.chapterId || c?.chapter || null;
          if (id) {
            watched.add(String(id));
            if (c?.completed) completed.add(String(id));
          }
        });
      }
      // object keyed by chapterId
      Object.entries(progress).forEach(([k,v])=>{
        if (!k) return;
        if (typeof v === 'boolean') {
          if (v) { watched.add(k); completed.add(k); }
        } else if (v && typeof v === 'object') {
          const obj: any = v;
          if (obj.completed) completed.add(k);
          if (obj.watched || obj.viewed) watched.add(k);
        }
      });
    }
    return { watched, completed };
  };

  // Aggregate chapter-level stats for the class
  let chaptersWatched = 0;
  let chaptersCompleted = 0;
  let totalChapters = Object.values(chapterCounts || {}).reduce((a,b)=>a+(b||0),0);
  classroomCourses.forEach((c)=>{
    const cp = courseProgressMap[c.id];
    if (!cp) return;
    const { watched, completed } = parseProgress(cp.progress);
    // intersect with known chapters for this course
    const ids = new Set(chaptersByCourse[c.id] || []);
    let w = 0, f = 0;
    watched.forEach((id)=> { if (ids.has(id)) w++; });
    completed.forEach((id)=> { if (ids.has(id)) f++; });
    chaptersWatched += w;
    chaptersCompleted += f;
  });

  const overallChapterPercent = totalChapters > 0 ? Math.round((chaptersCompleted / totalChapters) * 100) : 0;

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

  // Chart / stats data
  const totalSubmitted = assignmentsSubmitted.length;
  const totalToDo = assignmentsToDo.length;
  const totalLate = assignmentsLate.length;

  // For responsive overflow/expand
  const [showAllCourses, setShowAllCourses] = [false, () => {}];
  const [showAllAssignments, setShowAllAssignments] = [false, () => {}];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent">
      {/* Decorative background blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="hidden md:block absolute -left-24 -top-24 w-80 h-80 rounded-full bg-primary/8 blur-3xl opacity-70" />
        <div className="hidden lg:block absolute -right-24 -bottom-24 w-64 h-64 rounded-full bg-secondary/8 blur-2xl opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-secondary/10 to-background/4 dark:from-primary/12 dark:via-secondary/18 transition-colors duration-500" />
      </div>
      <div className="relative z-10 p-4 sm:p-8 mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/8 flex items-center justify-center ring-1 ring-primary/10 shadow-sm">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold mb-1 text-slate-900 dark:text-white">Tableau de bord</h1>
              <p className="text-sm text-muted-foreground">Salut <span className="font-semibold">{user.firstName || ""} {user.lastName || ""}</span> — aperçu rapide de <span className="px-2 py-1 rounded bg-primary/10 text-primary font-semibold">{className}</span></p>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <Eye className="w-4 h-4" />
                <span>{totalAssignments} devoirs • {coursesForDisplay.length} cours récents</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex gap-2">
              <Badge className={`${paymentStatus ? "bg-green-500 text-white" : "bg-destructive/80 text-white"} px-3 py-2 rounded-full shadow-sm flex items-center gap-2`}>
                <CreditCard className="h-4 w-4" />
                <span className="text-sm">{paymentStatus ? "Compte payé" : "Paiement en attente"}</span>
              </Badge>
              <Badge className={`${isActive ? "bg-primary/80 text-white" : "bg-destructive/80 text-white"} px-3 py-2 rounded-full shadow-sm flex items-center gap-2`}>
                {isActive ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                <span className="text-sm">{isActive ? "Compte actif" : "Compte inactif"}</span>
              </Badge>
            </div>
          </div>
        </div>

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="flex flex-col items-start gap-3 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Progression globale</div>
                  <div className="text-2xl font-bold">{completionPercent}%</div>
                </div>
              </div>
              <Progress value={completionPercent} className="w-full mt-2" />
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="flex flex-col items-start gap-3 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">À rendre</div>
                  <div className="text-2xl font-bold">{assignmentsToDo.length}</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-1">{assignmentsLate.length} en retard</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="flex flex-col items-start gap-3 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Déjà soumis</div>
                  <div className="text-2xl font-bold">{assignmentsSubmitted.length}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Prochain devoir à rendre */}
        {nextAssignment && (
          <Card className="mb-8 rounded-2xl shadow-sm bg-gradient-to-br from-primary/6 to-background/6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{nextAssignment.title}</h3>
                      <p className="text-sm text-muted-foreground mb-1 line-clamp-2">{nextAssignment.description}</p>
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
                  </div>
                </div>
                <div className="flex-shrink-0 w-full md:w-auto">
                  <Button asChild className="w-full md:w-auto">
                    <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/assignments/${nextAssignment.id}` : "#"}>
                      Commencer
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Grille principale */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cours récents */}
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between w-full">
                <div>
                  <CardTitle>Cours de la classe</CardTitle>
                  <CardDescription>Vue synthétique des cours de cette classe et de votre progression</CardDescription>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/courses` : '#'}>
                    <Button variant="ghost" size="sm" className="hidden md:inline-flex">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Voir tous
                    </Button>
                  </Link>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {totalCourses === 0 ? (
                <div className="py-8 text-center">
                  <div className="text-muted-foreground mb-3">Aucun cours disponible pour cette classe.</div>
                  <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/courses` : '#'}>
                    <Button>Voir les cours</Button>
                  </Link>
                </div>
              ) : (
                <div>
                  {/* Chapter-level KPIs: compute chapters per class and user progress at chapter level */}
                  {
                    // fetch chapters and compute per-course chapter counts
                  }
                  <div>
                    <div className="mb-3">
                      <div className="text-sm text-muted-foreground">Statistiques basées sur les chapitres</div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                      {/* Compact KPI cards: icon + number + label */}
                      <div className="flex items-center gap-3 p-2 rounded-lg bg-white/95 dark:bg-zinc-900/75 border border-primary/6">
                        <div className="w-10 h-10 flex items-center justify-center rounded-md bg-primary/10 text-primary">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{(() => {
                            try { return Object.values(chapterCounts || {}).reduce((a:number,b:any)=>a+(b||0),0); } catch { return 0; }
                          })()}</div>
                          <div className="text-xs text-muted-foreground">Chapitres totaux</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-2 rounded-lg bg-white/95 dark:bg-zinc-900/75 border border-primary/6">
                        <div className="w-10 h-10 flex items-center justify-center rounded-md bg-amber-50 text-amber-600">
                          <Eye className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-amber-600">{(() => { try { return chaptersWatched || 0; } catch { return 0; } })()}</div>
                          <div className="text-xs text-muted-foreground">Regardés</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-2 rounded-lg bg-white/95 dark:bg-zinc-900/75 border border-primary/6">
                        <div className="w-10 h-10 flex items-center justify-center rounded-md bg-green-50 text-green-600">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-green-600">{(() => { try { return chaptersCompleted || 0; } catch { return 0; } })()}</div>
                          <div className="text-xs text-muted-foreground">Terminés</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-2 rounded-lg bg-white/95 dark:bg-zinc-900/75 border border-primary/6">
                        <div className="w-10 h-10 flex items-center justify-center rounded-md bg-destructive/10 text-destructive">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-destructive">{(() => { try { return Math.max(0, (Object.values(chapterCounts || {}).reduce((a:number,b:any)=>a+(b||0),0) || 0) - (chaptersCompleted || 0)); } catch { return 0; } })()}</div>
                          <div className="text-xs text-muted-foreground">Restants</div>
                        </div>
                      </div>
                    </div>

                    <div className="mb-3 flex items-center gap-4">
                      <div className="flex-1">
                        <div className="text-xs text-muted-foreground">Progression globale (chapitres)</div>
                        <div className="text-lg font-bold">{(() => { try { return overallChapterPercent || 0; } catch { return 0; } })()}%</div>
                        <div className="w-full bg-muted/10 rounded-full h-2 mt-2 overflow-hidden">
                          <div className="h-2 bg-primary" style={{ width: `${overallChapterPercent || 0}%` }} />
                        </div>
                      </div>

                      <div className="w-48 text-right text-xs text-muted-foreground">
                        <div>Basé sur chapitres regardés/terminés</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Devoirs à rendre */}
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <div className="flex items-start justify-between w-full">
                <div>
                  <CardTitle>Devoirs à rendre</CardTitle>
                  <CardDescription>Priorités & échéances — vue synthétique</CardDescription>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <Link href="/user/assignments">
                    <Button variant="ghost" size="sm">Voir tous</Button>
                  </Link>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                {assignmentsToDo.length === 0 && (
                  <div className="text-muted-foreground text-sm">Aucun devoir à rendre.</div>
                )}

                {/* Compact assignment rows */}
                {assignmentsToDo.map((assignment: any, idx: number) => {
                  const due = new Date(assignment.dueDate);
                  const now = new Date();
                  const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  // compute urgency color and small time-progress (from createdAt -> dueDate)
                  const created = assignment.createdAt ? new Date(assignment.createdAt) : null;
                  const totalMs = created ? Math.max(1, due.getTime() - created.getTime()) : null;
                  const elapsedMs = created ? Math.max(0, now.getTime() - created.getTime()) : null;
                  const timeProgress = totalMs ? Math.min(100, Math.round(((elapsedMs ?? 0) / totalMs) * 100)) : 0;
                  const urgent = diff <= 2;
                  const pillClass = urgent ? 'bg-destructive/10 text-destructive' : 'bg-primary/6 text-primary';

                  return (
                    <div key={assignment.id} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${urgent ? 'ring-1 ring-destructive/10' : 'hover:bg-primary/5'}`}>
                      <div className={`w-1.5 h-12 rounded-full ${urgent ? 'bg-destructive' : 'bg-primary/50'} flex-shrink-0`} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="font-medium text-sm truncate">{assignment.title}</div>
                              <span className={`text-[12px] px-2 py-0.5 rounded-full ${pillClass}`}>{diff > 0 ? `${diff}j` : 'Dernier jour'}</span>
                            </div>
                            <div className="text-xs text-muted-foreground line-clamp-1 mt-1">{assignment.description || 'Pas de description'}</div>
                          </div>

                          <div className="flex-shrink-0 text-right">
                            <div className="text-xs text-muted-foreground">Échéance</div>
                            <div className="text-sm font-semibold">{due.toLocaleDateString('fr-FR')}</div>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center gap-3">
                          <div className="flex-1">
                            <div className="w-full bg-muted/10 rounded-full h-2">
                              <div className="h-2 bg-primary" style={{ width: `${timeProgress}%` }} />
                            </div>
                          </div>
                          <div className="w-24 text-right text-xs text-muted-foreground">Temps écoulé: {timeProgress}%</div>
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        <Button asChild size="sm" variant={urgent ? 'destructive' : 'outline'}>
                          <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/assignments/${assignment.id}` : '#'}>Ouvrir</Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}

                {assignmentsToDo.length > 6 && (
                  <div className="flex justify-center mt-2">
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chat de classe (redesigned) */}
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <div className="flex items-start justify-between w-full">
                <div>
                  <CardTitle>Chat de classe</CardTitle>
                  <CardDescription>Discussions récentes</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-muted-foreground">{recentMessages.length} message{recentMessages.length > 1 ? 's' : ''}</div>
                  {/* unread badge if any (server may set a flag on messages) */}
                  {recentMessages.some((m:any)=>m.unread) && (
                    <div className="inline-flex items-center px-2 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium">Nouvel·le·s</div>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {recentMessages.length === 0 && (
                  <div className="text-muted-foreground text-sm">Aucun message récent. Le chat est silencieux pour le moment.</div>
                )}

                {recentMessages.map((msg: any) => {
                  const isUnread = !!msg.unread;
                  return (
                    <div
                      className={`flex gap-3 items-start p-2 rounded-lg transition-colors ${isUnread ? 'bg-destructive/6 ring-1 ring-destructive/10' : 'hover:bg-primary/5'}`}
                      key={msg.id}
                      aria-live={isUnread ? 'polite' : undefined}
                    >
                      <div className="flex-shrink-0">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold ${isUnread ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                          {msg.authorInitials || (msg.authorName ? msg.authorName.split(' ').map((s:string)=>s[0]).slice(0,2).join('') : '?')}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="text-sm font-semibold truncate">{msg.authorName || 'Anonyme'}</div>
                              {msg.authorRole && (
                                <div className="text-[11px] px-2 py-0.5 rounded-full bg-muted/10 text-muted-foreground">{msg.authorRole}</div>
                              )}
                              {isUnread && <div className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">Non lu</div>}
                            </div>
                            <div className="text-sm text-slate-700 dark:text-slate-200 mt-1 leading-snug line-clamp-2">{msg.content}</div>
                          </div>

                          <div className="flex-shrink-0 text-right text-xs text-muted-foreground">
                            <div>{msg.time}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="flex gap-2 mt-2">
                  <Button asChild className="flex-1">
                    <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/chat` : '#'}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Ouvrir le chat
                    </Link>
                  </Button>

                  <Button asChild variant="outline" className="w-36">
                    <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/chat#compose` : '#'}>
                      Nouveau message
                    </Link>
                  </Button>
                </div>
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