import { getCurrentUser } from "@/lib/utils/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { BookOpen, Clock, GraduationCap } from "lucide-react";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import { prisma } from "@/lib/db";
import RedirectPayment from "../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";

type Props = { params: Promise<{ id: string }> };

export default async function CoursesPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const enrollment = await getUserEnrollment();

  // ✅ Vérification simplifiée - le composant RedirectPayment gère la logique
  if (!enrollment || enrollment.VirtualClassroom.id !== id) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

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
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Background gradient & overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>
      <div className="relative z-10 p-4 sm:p-8  mx-auto">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold mb-2 text-primary dark:text-white tracking-tight drop-shadow-lg">
              Mes Cours
            </h1>
            <p className="text-lg text-muted-foreground dark:text-gray-300 font-medium">
              Découvrez et progressez dans les cours de votre classe
              <span className="ml-2 px-2 py-1 rounded bg-primary/10 dark:bg-secondary/20 text-primary dark:text-white font-semibold shadow-sm">
                « {enrollment.VirtualClassroom.name} »
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Badge className="bg-gradient-to-r from-primary/80 to-secondary/80 text-white shadow-lg px-4 py-2 text-base rounded-full border-none">
              <BookOpen className="inline-block mr-2 h-5 w-5" />
              {courses.length} cours
            </Badge>
          </div>
        </div>

        {courses.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <p className="text-muted-foreground text-center dark:text-gray-400 text-lg font-medium">
              Aucun cours disponible pour le moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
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

              // Nettoyer la description pour retirer les balises <p>...</p> et autres balises HTML, puis tronquer si besoin
              let desc = course.description ?? "";
              let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
              let truncated = plainDesc.length > 120 ? plainDesc.slice(0, 120) + "..." : plainDesc;

              return (
                <Card
                  key={course.id}
                  className={`
                    flex flex-col shadow-xl hover:shadow-2xl duration-300
                    bg-white/70 dark:bg-background/70 border-none rounded-2xl
                    backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20
                    hover:scale-[1.025] hover:-translate-y-1 transition-transform
                    relative overflow-hidden group
                  `}
                  style={{
                    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.10)",
                  }}
                >
                  {/* Decorative gradient overlay */}
                  <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-primary/30 to-secondary/10 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between mb-2">
                      <Badge
                        variant="outline"
                        className="text-xs font-bold bg-gradient-to-r from-secondary/30 to-primary/20 dark:from-primary/30 dark:to-secondary/20 border-none shadow-sm px-3 py-1 rounded-full"
                      >
                        Matière {index + 1}
                      </Badge>
                      <GraduationCap className="h-5 w-5 text-primary dark:text-secondary" />
                    </div>
                    <CardTitle className="text-xl font-bold line-clamp-1 text-primary dark:text-white drop-shadow-sm">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-base text-muted-foreground dark:text-gray-300 mt-1">
                      {truncated}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-between mb-1 text-sm font-semibold text-primary ">
                        <span>Progression</span>
                        <span>{progressPercent}%</span>
                      </div>
                      <Progress
                        value={progressPercent}
                        className="h-2 rounded-full bg-secondary/30 dark:bg-primary/20"
                        style={{
                          boxShadow: "0 2px 8px 0 rgba(80, 80, 200, 0.10)",
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground dark:text-gray-400">
                      <Clock className="h-4 w-4" />
                      <span>Durée estimée: <span className="font-semibold text-primary">+8 heures</span></span>
                    </div>
                    <div className="pt-2">
                      <Link
                        href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}/courses/${course.id}`}
                        className={`
                          inline-block w-full text-center rounded-lg
                          bg-gradient-to-r from-primary/90 to-green-800 
                          text-white text-base py-2 font-bold shadow-md
                          hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl
                          transition-all duration-200
                        `}
                      >
                        Continuer le cours
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
