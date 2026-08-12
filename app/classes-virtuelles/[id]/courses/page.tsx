import { getCurrentUser } from "@/lib/utils/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, GraduationCap, Sparkles, BarChart3 } from "lucide-react";
import { activate48hTrialAccess, getUserEnrollment } from "@/lib/actions/virtual-classroom";
import { prisma } from "@/lib/db";
import RedirectPayment from "../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import { RequiredProfileModal } from "../_components/required-profile-modal";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

export default async function CoursesPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      firstName: true,
      lastName: true,
      phone: true,
      dateOfBirth: true,
      city: true,
      school: true,
      academicLevel: true,
    },
  });

  const isMissingInfo = !dbUser?.firstName ||
    !dbUser?.lastName ||
    !dbUser?.phone ||
    !dbUser?.dateOfBirth ||
    !dbUser?.city ||
    !dbUser?.school ||
    !dbUser?.academicLevel;

  const enrollment = await getUserEnrollment();

  const activateTrialAction = async () => {
    "use server";
    await activate48hTrialAccess(id);
  };

  const hasNeverHadEnrollment = !enrollment;

  // ✅ Vérification simplifiée - le composant RedirectPayment gère la logique
  if (hasNeverHadEnrollment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
        {isMissingInfo && (
          <RequiredProfileModal
            userId={user.id}
            existingData={dbUser ? {
              ...dbUser,
              dateOfBirth: dbUser.dateOfBirth ? dbUser.dateOfBirth.toISOString().split('T')[0] : null,
            } : undefined}
          />
        )}

        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
          <Card className="border-0 bg-white/70 dark:bg-slate-950/50 backdrop-blur-sm shadow-lg">
            <div className="p-6 sm:p-8 text-center space-y-5">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Clock className="w-7 h-7 text-primary" />
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Accès Découverte 48h</h1>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Vous n&apos;avez encore jamais eu d&apos;abonnement à une classe virtuelle. Activez un accès d&apos;essai de 48h pour découvrir la plateforme.
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 flex-wrap">
                <Badge className="bg-primary/10 text-primary border border-primary/20">Essai unique</Badge>
                <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-300/40">Valable 48 heures</Badge>
              </div>

              <form action={activateTrialAction} className="pt-1">
                <Button type="submit" className="w-full sm:w-auto rounded-lg font-semibold h-10 px-6">
                  Activer mon accès 48h
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (enrollment.VirtualClassroom.id !== id) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

  const accessEndDate = enrollment.endDate ? new Date(enrollment.endDate) : null;
  const accessEndLabel = accessEndDate
    ? accessEndDate.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
    : null;
  const daysLeft = accessEndDate
    ? Math.ceil((accessEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  const isTrial48h = enrollment.durationMonths === 0;

// Fetch courses with title, id, chapters, and description
const courses = await prisma.virtualCourse.findMany({
  where: { classroomId: enrollment.VirtualClassroom.id },
  select: {
    id: true,
    title: true,
    chapters: {
      select: { id: true }
    },
    description: true,
  },
});

  const courseProgressList = await prisma.courseProgress.findMany({
    where: {
      userId: user.id,
      courseId: { in: courses.map((c: any) => c.id) },
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      {isMissingInfo && (
        <RequiredProfileModal
          userId={user.id}
          existingData={dbUser ? {
            ...dbUser,
            dateOfBirth: dbUser.dateOfBirth ? dbUser.dateOfBirth.toISOString().split('T')[0] : null,
          } : undefined}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.09),_transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.95),rgba(248,250,252,0.9),rgba(241,245,249,0.92))] p-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.12),_transparent_35%),linear-gradient(135deg,rgba(9,12,20,0.96),rgba(15,23,42,0.88),rgba(17,24,39,0.9))] sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300">
                <span className="h-2 w-2 rounded-full bg-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.8)]" />
                {enrollment.VirtualClassroom.name}
              </span>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">Mes Cours</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Accédez à vos contenus, avancez à votre rythme et gardez un suivi clair de votre progression.
              </p>
            </div>

            <div className="grid w-full max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-2.5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Cours</span>
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                </div>
                <div className="mt-2 text-xl font-black leading-none text-slate-900 dark:text-white">{courses.length}</div>
              </div>

              <div className="rounded-2xl border border-violet-200/80 bg-violet-50/80 p-2.5 shadow-sm dark:border-violet-900 dark:bg-violet-950/30">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-300">Leçons</span>
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                </div>
                <div className="mt-2 text-xl font-black leading-none text-violet-700 dark:text-violet-200">{courses.reduce((acc, course) => acc + (course.chapters?.length ?? 0), 0)}</div>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-2.5 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-300">Terminé</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </div>
                <div className="mt-2 text-xl font-black leading-none text-emerald-700 dark:text-emerald-200">{courses.filter((course) => {
                  const courseProgress = courseProgressList.find((cp) => cp.courseId === course.id);
                  if (!courseProgress?.progress) return false;
                  const chapters = course.chapters ?? [];
                  const progressObj = typeof courseProgress.progress === "object" && courseProgress.progress !== null ? courseProgress.progress as Record<string, boolean> : {};
                  const completed = chapters.filter((ch) => progressObj[ch.id]).length;
                  return chapters.length > 0 && completed === chapters.length;
                }).length}</div>
              </div>

              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 p-2.5 shadow-sm dark:border-amber-900 dark:bg-amber-950/25">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-300">Accès</span>
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                </div>
                <div className="mt-2 text-sm font-black leading-none text-amber-700 dark:text-amber-200">{isTrial48h ? "48h" : "Actif"}</div>
              </div>
            </div>
          </div>
        </div>

        {courses.length === 0 ? (
          <Card className="py-16">
            <div className="text-center">
              <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground text-lg font-medium">
                Aucun cours disponible pour le moment.
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((course, index) => {
              const courseProgress = courseProgressList.find((cp) => cp.courseId === course.id);
              let progressObj: Record<string | number, boolean> = {};
              if (courseProgress?.progress) {
                if (typeof courseProgress.progress === "string") {
                  try {
                    progressObj = JSON.parse(courseProgress.progress);
                  } catch {
                    progressObj = {};
                  }
                } else if (typeof courseProgress.progress === "object" && courseProgress.progress !== null) {
                  progressObj = courseProgress.progress as Record<string | number, boolean>;
                }
              }

              const chapters = course.chapters ?? [];
              const completedChapters = chapters.filter((ch: { id: string | number }) => progressObj[ch.id]).length;
              const progressPercent = chapters.length > 0 ? Math.round((completedChapters / chapters.length) * 100) : 0;

              const plainDesc = (course.description ?? "").replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
              const truncated = plainDesc.length > 110 ? `${plainDesc.slice(0, 110)}...` : plainDesc;

              const colors = [
                { accent: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300", panel: "from-sky-50 to-sky-100/40 dark:from-sky-950/20 dark:to-slate-900", bar: "bg-sky-500" },
                { accent: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300", panel: "from-violet-50 to-violet-100/40 dark:from-violet-950/20 dark:to-slate-900", bar: "bg-violet-500" },
                { accent: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300", panel: "from-emerald-50 to-emerald-100/40 dark:from-emerald-950/20 dark:to-slate-900", bar: "bg-emerald-500" },
                { accent: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300", panel: "from-amber-50 to-amber-100/40 dark:from-amber-950/20 dark:to-slate-900", bar: "bg-amber-500" },
              ];
              const color = colors[index % colors.length];

              return (
                <a
                  key={course.id}
                  href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}/courses/${course.id}`}
                  className={`group relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-gradient-to-br ${color.panel} p-4 shadow-[0_18px_35px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-zinc-800`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.45),transparent_35%)] opacity-80" />
                  <div className="relative flex h-full flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${color.accent}`}>
                          {chapters.length} leçons
                        </span>
                        <h3 className="mt-3 line-clamp-2 text-base font-black text-slate-900 dark:text-white">{course.title}</h3>
                      </div>
                      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 shadow-sm dark:bg-zinc-900/80 ${color.accent}`}>
                        <BookOpen className="h-4 w-4" />
                      </div>
                    </div>

                    <p className="line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{truncated || "Aucune description pour ce cours."}</p>

                    <div className="mt-auto space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                        <span>Progression</span>
                        <span>{progressPercent}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-zinc-800">
                        <div className={`h-full rounded-full ${color.bar}`} style={{ width: `${progressPercent}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{completedChapters}/{chapters.length} chapitres</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">~8h</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {progressPercent === 100 ? "Terminé" : "À poursuivre"}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                        Ouvrir
                        <span aria-hidden>→</span>
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
