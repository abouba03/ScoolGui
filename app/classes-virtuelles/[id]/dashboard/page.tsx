import { getCurrentUser } from "@/lib/utils/auth";
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  BookOpen, FileText, MessageSquare, HelpCircle, Clock, Calendar, GraduationCap, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, UserCheck, UserX, Users, CreditCard, Eye, TrendingUp, Pencil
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
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header with Card */}
        <Card className="mb-8 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Tableau de bord</h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-2xl">Salut <span className="font-semibold">{user.firstName || ""} {user.lastName || ""}</span> — aperçu rapide de <span className="px-2 py-1 rounded bg-primary/10 text-primary font-semibold">{className}</span></p>
              <div className="mt-3 flex items-center gap-3">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">{totalAssignments} devoirs</span>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium">{coursesForDisplay.length} cours récents</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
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
        </Card>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Cours", href: `/classes-virtuelles/${params.id}/courses`, tone: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300", icon: <BookOpen className="h-4 w-4" /> },
            { label: "Exercices", href: `/classes-virtuelles/${params.id}/exercices`, tone: "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300", icon: <Pencil className="h-4 w-4" /> },
            { label: "Devoirs", href: `/classes-virtuelles/${params.id}/assignments`, tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300", icon: <FileText className="h-4 w-4" /> },
            { label: "Chat", href: `/classes-virtuelles/${params.id}/chat`, tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300", icon: <MessageSquare className="h-4 w-4" /> },
          ].map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className={`group flex items-center justify-between rounded-2xl border border-slate-200/80 p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 ${action.tone}`}
            >
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-zinc-900/80">{action.icon}</div>
                <span className="text-sm font-semibold">{action.label}</span>
              </div>
              <ChevronUp className="h-4 w-4 rotate-90 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>

        {/* Stats Grid - Creative Modern Design */}
        <div className="mb-6 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {/* Progression globale */}
          <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/30 dark:border-blue-800/30 hover:shadow-lg hover:border-blue-300/50 dark:hover:border-blue-700/50 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 group-hover:from-blue-500/10 group-hover:to-blue-500/5 transition-all duration-300" />
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-blue-600/80 uppercase tracking-wider mb-0.5 sm:mb-1">Progression</p>
                <p className="text-xl sm:text-3xl font-bold text-blue-700 dark:text-blue-300">{completionPercent}%</p>
                <div className="mt-1 sm:mt-2 h-0.5 sm:h-1 w-12 sm:w-16 bg-gradient-to-r from-blue-500 to-blue-300 rounded-full" />
              </div>
              <div className="text-3xl sm:text-5xl font-bold text-blue-300/40 group-hover:text-blue-300/60 transition-colors flex-shrink-0">
                <GraduationCap className="w-7 h-7 sm:w-12 sm:h-12" />
              </div>
            </div>
          </div>

          {/* À rendre */}
          <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-amber-50 to-orange-100/50 dark:from-amber-950/30 dark:to-orange-900/20 border border-amber-200/30 dark:border-amber-800/30 hover:shadow-lg hover:border-amber-300/50 dark:hover:border-amber-700/50 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/5 to-amber-500/0 group-hover:from-amber-500/10 group-hover:to-amber-500/5 transition-all duration-300" />
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-2 sm:mb-3">
                <div>
                  <p className="text-[10px] sm:text-xs font-medium text-amber-600/80 uppercase tracking-wider">À rendre</p>
                  <p className="text-xl sm:text-3xl font-bold text-amber-700 dark:text-amber-300 mt-0.5 sm:mt-1">{assignmentsToDo.length}</p>
                </div>
                <div className="text-3xl sm:text-5xl font-bold text-amber-300/40 group-hover:text-amber-300/60 transition-colors flex-shrink-0">
                  <FileText className="w-7 h-7 sm:w-10 sm:h-10" />
                </div>
              </div>
              {assignmentsLate.length > 0 && (
                <div className="inline-block px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full bg-red-500/20 border border-red-300/50">
                  <span className="text-[9px] sm:text-xs font-bold text-red-700 dark:text-red-400">{assignmentsLate.length} retard</span>
                </div>
              )}
            </div>
          </div>

          {/* Déjà soumis */}
          <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-green-50 to-emerald-100/50 dark:from-green-950/30 dark:to-emerald-900/20 border border-green-200/30 dark:border-green-800/30 hover:shadow-lg hover:border-green-300/50 dark:hover:border-green-700/50 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-green-500/0 group-hover:from-green-500/10 group-hover:to-green-500/5 transition-all duration-300" />
            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] sm:text-xs font-medium text-green-600/80 uppercase tracking-wider mb-0.5 sm:mb-1">Soumis</p>
                  <p className="text-xl sm:text-3xl font-bold text-green-700 dark:text-green-300">{assignmentsSubmitted.length}</p>
                  <p className="text-[9px] sm:text-xs text-green-600/60 mt-0.5 sm:mt-1">{allAssignments.length > 0 ? Math.round((assignmentsSubmitted.length / allAssignments.length) * 100) : 0}%</p>
                </div>
                <div className="text-3xl sm:text-5xl font-bold text-green-300/40 group-hover:text-green-300/60 transition-colors flex-shrink-0">
                  <CheckCircle className="w-7 h-7 sm:w-12 sm:h-12" />
                </div>
              </div>
            </div>
          </div>

          {/* Cours terminés */}
          <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-purple-50 to-violet-100/50 dark:from-purple-950/30 dark:to-violet-900/20 border border-purple-200/30 dark:border-purple-800/30 hover:shadow-lg hover:border-purple-300/50 dark:hover:border-purple-700/50 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 group-hover:from-purple-500/10 group-hover:to-purple-500/5 transition-all duration-300" />
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-1.5 sm:mb-2">
                <div>
                  <p className="text-[10px] sm:text-xs font-medium text-purple-600/80 uppercase tracking-wider mb-0.5 sm:mb-1">Cours</p>
                  <p className="text-xl sm:text-3xl font-bold text-purple-700 dark:text-purple-300">{completedCourses}/{totalCourses}</p>
                </div>
                <div className="text-3xl sm:text-5xl font-bold text-purple-300/40 group-hover:text-purple-300/60 transition-colors flex-shrink-0">
                  <BookOpen className="w-7 h-7 sm:w-12 sm:h-12" />
                </div>
              </div>
              <div className="w-full h-1 sm:h-1.5 bg-purple-200/40 rounded-full overflow-hidden mt-1 sm:mt-2">
                <div className="h-full bg-gradient-to-r from-purple-500 to-violet-400 rounded-full transition-all duration-500" style={{ width: `${totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Next Assignment Alert */}
        {nextAssignment && (
          <Card className="mb-8 p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200 dark:border-amber-800">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{nextAssignment.title}</h3>
                    <p className="text-sm text-muted-foreground">{nextAssignment.description}</p>
                    <Badge variant="outline" className="mt-1">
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
              <Button asChild className="w-full md:w-auto">
                <Link href={enrollment ? `/classes-virtuelles/${enrollment.classroomId}/assignments/${nextAssignment.id}` : "#"}>
                  Commencer
                </Link>
              </Button>
            </div>
          </Card>
        )}

        {/* Grid Layout */}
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
                          <div className="text-xs text-muted-foreground">Cours</div>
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
                        <div>Basé sur les cours regardés/terminés</div>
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