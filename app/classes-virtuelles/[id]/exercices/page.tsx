import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Pencil, BookOpen, Star, CalendarDays, Search, Layers3, Info, Target } from "lucide-react";
import { prisma } from "@/lib/db";
import { ClassroomExerciseFilter } from "@/components/classroom-exercise-filter";

export default async function ExercicesPage({ params, searchParams }: { params: { id: string }; searchParams?: { course?: string; q?: string } }) {
  const { id } = (await params) as { id: string };
  const { course = "", q = "" } = searchParams || {};

  const courses = await prisma.virtualCourse.findMany({
    where: { classroomId: id },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  const exercices = await prisma.virtualClassroomExercise.findMany({
    where: {
      classroomId: id,
      ...(course ? { courseId: course } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      points: true,
      createdAt: true,
      courseId: true,
    },
  });

  const courseMap = Object.fromEntries(courses.map((c) => [c.id, c.title]));
  const totalPoints = exercices.reduce((acc, exo) => acc + (exo.points || 0), 0);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="h-full w-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl p-4 sm:p-8">
        <header className="mb-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70 sm:p-6">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <Link href={`/classes-virtuelles/${id}`} className="group">
                <Button
                  variant="outline"
                  size="sm"
                  className="relative h-10 overflow-hidden rounded-xl border-slate-200/80 bg-white/90 px-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-700/80 dark:bg-zinc-900"
                >
                  <ArrowLeft className="h-4 w-4 sm:mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  <span className="hidden text-xs font-semibold sm:inline">Retour à la classe</span>
                  <span className="text-xs font-semibold sm:hidden">Retour</span>
                </Button>
              </Link>

              <div className="flex items-center gap-2">
                <Badge className="rounded-xl border border-blue-200/70 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                  <Layers3 className="mr-2 h-3.5 w-3.5" />
                  Pratique
                </Badge>
                <button
                  type="button"
                  aria-label="Informations sur les exercices"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:text-sky-300"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h1 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-3xl">Exercices</h1>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Entraine-toi avec des exercices ciblés et progresse régulièrement sur chaque matière.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <Badge className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                    <Star className="mr-1.5 h-3.5 w-3.5" />
                    {totalPoints} points
                  </Badge>
                  <Badge className="rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                    {exercices.length} exercice{exercices.length > 1 ? "s" : ""}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-[20px] border border-slate-200/80 bg-white/80 p-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    <span>Objectif</span>
                    <Target className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-slate-900 dark:text-white">Progression</div>
                </div>

                <div className="rounded-[20px] border border-violet-200/80 bg-violet-50/80 p-2.5 shadow-sm dark:border-violet-900 dark:bg-violet-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                    <span>Matières</span>
                    <BookOpen className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-violet-700 dark:text-violet-300">{courses.length}</div>
                </div>

                <div className="rounded-[20px] border border-emerald-200/80 bg-emerald-50/80 p-2.5 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">
                    <span>Score</span>
                    <Star className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-emerald-700 dark:text-emerald-300">{totalPoints}</div>
                </div>
              </div>

              <form method="GET" className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-1 lg:grid-cols-[1fr,280px,110px] lg:items-center">
                <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200/90 bg-white/85 px-3 shadow-sm dark:border-zinc-700/80 dark:bg-zinc-900/85">
                  <Search className="h-4 w-4 text-slate-500" />
                  <input
                    name="q"
                    defaultValue={q}
                    placeholder="Rechercher un exercice..."
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200"
                  />
                </div>

                <ClassroomExerciseFilter courses={courses} currentCourse={course} />

                <Button type="submit" size="sm" className="h-10 rounded-xl bg-slate-900 text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 lg:w-full">
                  Filtrer
                </Button>
              </form>
            </div>
          </div>
        </header>

        {exercices.length === 0 ? (
          <Card className="w-full rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
            <CardContent className="p-8 text-center">
              <Pencil className="mx-auto mb-4 h-12 w-12 text-slate-400" />
              <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">Aucun exercice trouvé</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Ajustez vos filtres ou revenez plus tard pour les prochains exercices.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {exercices.map((exo) => (
              <Card
                key={exo.id}
                className="group relative overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/85"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-violet-500 to-emerald-500" />

                <CardContent className="p-4 sm:p-5">
                  <div className="mb-3 flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-violet-600 text-white shadow-md shadow-sky-500/20">
                      <Pencil className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="mb-2 line-clamp-2 text-base font-bold text-slate-900 dark:text-white">{exo.title}</h3>
                      {exo.courseId && (
                        <Badge className="border border-violet-200 bg-violet-50 text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300">
                          {courseMap[exo.courseId]}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {exo.description ? exo.description.replace(/<[^>]+>/g, "").slice(0, 170) : "Aucune description"}
                  </p>

                  <div className="space-y-3 border-t border-slate-200/80 pt-3 dark:border-zinc-700/80">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{exo.points ?? "-"} pts</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span>{new Date(exo.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                      </div>
                    </div>

                    <Button asChild size="sm" className="w-full rounded-xl bg-slate-900 text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
                      <Link href={`/classes-virtuelles/${id}/exercices/${exo.id}`}>Commencer</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}