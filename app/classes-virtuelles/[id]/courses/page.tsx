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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Card - Inspired by mentor/chat pages */}
        <Card className="mb-8 border-0 bg-white/60 dark:bg-slate-950/40 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow">
          <div className="p-6 lg:p-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">Mes Cours</h1>
              <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed mb-4">
                Découvrez une collection complète de cours interactifs pensés pour votre classe. Accédez à des ressources pédagogiques de qualité, pratiquez avec des exercices adaptés à votre niveau, et suivez vos progrès en temps réel. Apprenez à votre rythme et progressez vers vos objectifs académiques avec un soutien continu.
              </p>
              
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-300/50 text-blue-700 dark:text-blue-300 text-xs sm:text-sm font-semibold hover:bg-blue-500/20 transition-colors">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  {enrollment.VirtualClassroom.name}
                </span>
                <Badge className="bg-primary/10 text-primary border border-primary/20 text-xs sm:text-sm font-medium hover:bg-primary/20 transition-colors">
                  {courses.length} cours disponible{courses.length > 1 ? 's' : ''}
                </Badge>
                {accessEndLabel && (
                  <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-300/40 text-xs sm:text-sm font-medium">
                    {isTrial48h ? "Essai 48h" : "Accès"} • Expire le {accessEndLabel}
                    {daysLeft !== null && daysLeft >= 0 ? ` (${daysLeft}j)` : ""}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </Card>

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
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {courses.map((course, index) => {
              const courseProgress = courseProgressList.find((cp) => cp.courseId === course.id);
              // Assume progress is a record of chapterId (string or number) to boolean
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
              const progressPercent = chapters.length > 0
                ? Math.round((completedChapters / chapters.length) * 100)
                : 0;

              // Nettoyer la description
              let desc = course.description ?? "";
              let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
              let truncated = plainDesc.length > 100 ? plainDesc.slice(0, 100) + "..." : plainDesc;

              // Couleurs pour les cartes
              const colors = [
                { bg: "from-blue-50 to-blue-100/50", border: "border-blue-200/30", accent: "bg-blue-500/10", text: "text-blue-600", progressBg: "bg-blue-200/40", progressFill: "bg-blue-500" },
                { bg: "from-purple-50 to-purple-100/50", border: "border-purple-200/30", accent: "bg-purple-500/10", text: "text-purple-600", progressBg: "bg-purple-200/40", progressFill: "bg-purple-500" },
                { bg: "from-green-50 to-green-100/50", border: "border-green-200/30", accent: "bg-green-500/10", text: "text-green-600", progressBg: "bg-green-200/40", progressFill: "bg-green-500" },
                { bg: "from-amber-50 to-amber-100/50", border: "border-amber-200/30", accent: "bg-amber-500/10", text: "text-amber-600", progressBg: "bg-amber-200/40", progressFill: "bg-amber-500" },
                { bg: "from-rose-50 to-rose-100/50", border: "border-rose-200/30", accent: "bg-rose-500/10", text: "text-rose-600", progressBg: "bg-rose-200/40", progressFill: "bg-rose-500" },
              ];
              const color = colors[index % colors.length];

              return (
                <a
                  key={course.id}
                  href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}/courses/${course.id}`}
                  className={`group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br ${color.bg} ${color.border} border transition-all duration-300 hover:shadow-xl hover:scale-[1.02] cursor-pointer dark:from-slate-900/40 dark:to-slate-800/30 dark:border-slate-700/30 dark:hover:border-slate-600/50`}
                >
                  {/* Premium shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 group-hover:from-white/0 group-hover:via-white/20 group-hover:to-white/0 transition-all duration-500 pointer-events-none" />
                  
                  {/* Content */}
                  <div className="relative z-10 flex flex-col h-full">
                    {/* Top section */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex-1 min-w-0">
                        <Badge className={`${color.accent} ${color.text} border-0 text-xs font-semibold mb-1.5 inline-block`}>
                          {chapters.length} leçons
                        </Badge>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight">
                          {course.title}
                        </h3>
                      </div>
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg ${color.accent} flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform`}>
                        <BookOpen className={`h-4 w-4 sm:h-5 sm:w-5 ${color.text}`} />
                      </div>
                    </div>

                    {/* Description - very compact */}
                    {truncated && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 mb-2.5 opacity-80">
                        {truncated}
                      </p>
                    )}

                    {/* Progress bar - sleek */}
                    <div className="space-y-1.5 mb-3">
                      <div className={`w-full h-1 sm:h-1.5 ${color.progressBg} rounded-full overflow-hidden`}>
                        <div 
                          className={`h-full ${color.progressFill} rounded-full transition-all duration-700`} 
                          style={{ width: `${progressPercent}%` }} 
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{progressPercent}%</span>
                        <span className="text-xs text-slate-600 dark:text-slate-400">{completedChapters}/{chapters.length}</span>
                      </div>
                    </div>

                    {/* Footer stats - pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${color.accent} ${color.text} inline-flex items-center gap-1`}>
                        <Clock className="w-3 h-3" />
                        <span>~8h</span>
                      </div>
                      {progressPercent === 100 && (
                        <div className="px-2 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-700 dark:text-green-400 inline-flex items-center gap-1">
                          <span>✓ Terminé</span>
                        </div>
                      )}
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
