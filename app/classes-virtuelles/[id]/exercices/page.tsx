import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { ClassroomExerciseFilter } from "@/components/classroom-exercise-filter";
import { RandomExerciseButton } from "./_components/RandomExerciseButton";
import { getCurrentUser } from "@/lib/utils/auth";
import { Star, CheckCircle2 } from "lucide-react";

export default async function ExercicesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ course?: string; q?: string; status?: string }> }) {
  const { id } = await params;
  const { course = "", q = "", status = "" } = (await searchParams) || {};

  const user = await getCurrentUser();

  const courses = await prisma.virtualCourse.findMany({
    where: { classroomId: id },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  const allExercices = await prisma.virtualClassroomExercise.findMany({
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

  const statuses = user
    ? await prisma.exerciseStatus.findMany({
        where: { userId: user.id, exerciseId: { in: allExercices.map((e) => e.id) } },
      })
    : [];
  const statusMap = Object.fromEntries(statuses.map((s) => [s.exerciseId, s]));

  let exercices = allExercices;
  if (status === "favorites") {
    exercices = exercices.filter((e) => statusMap[e.id]?.favorite);
  } else if (status === "unresolved") {
    exercices = exercices.filter((e) => !statusMap[e.id]?.resolved);
  } else if (status === "resolved") {
    exercices = exercices.filter((e) => statusMap[e.id]?.resolved);
  }

  // Unresolved exercises come first so you don't keep landing on ones you already finished
  exercices = [...exercices].sort((a, b) => {
    const aResolved = statusMap[a.id]?.resolved ? 1 : 0;
    const bResolved = statusMap[b.id]?.resolved ? 1 : 0;
    return aResolved - bResolved;
  });

  const courseMap = Object.fromEntries(courses.map((c) => [c.id, c.title]));
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-6 border-b border-slate-200 pb-6 dark:border-zinc-800">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Link href={`/classes-virtuelles/${id}`} className="text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                Retour à la classe
              </Link>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">Exercices</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Pratiquez les notions de vos cours avec des exercices organisés par matière.
              </p>
            </div>

            <div className="border-l border-slate-200 pl-4 dark:border-zinc-800 lg:text-right">
              <div className="text-2xl font-black leading-none text-slate-950 dark:text-white">{exercices.length}</div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                exercice{exercices.length > 1 ? "s" : ""} disponible{exercices.length > 1 ? "s" : ""}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5 overflow-x-auto">
              {[
                { key: "", label: "Tous" },
                { key: "unresolved", label: "Non résolus" },
                { key: "resolved", label: "Résolus" },
                { key: "favorites", label: "Favoris" },
              ].map((tab) => {
                const params = new URLSearchParams();
                if (course) params.set("course", course);
                if (q) params.set("q", q);
                if (tab.key) params.set("status", tab.key);
                const href = `/classes-virtuelles/${id}/exercices${params.toString() ? `?${params.toString()}` : ""}`;
                const isActive = status === tab.key || (!status && tab.key === "");
                return (
                  <Link
                    key={tab.key || "all"}
                    href={href}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-700"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
            {user && (
              <div className="sm:shrink-0">
                <RandomExerciseButton classroomId={id} />
              </div>
            )}
          </div>

          <form method="GET" className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-[1fr,220px,110px]">
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher un exercice..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            />
            <ClassroomExerciseFilter courses={courses} currentCourse={course} />
            <Button type="submit" size="sm" className="h-10 rounded-lg bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200">
              Filtrer
            </Button>
          </form>
        </header>

        {exercices.length === 0 ? (
          <Card className="w-full rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <CardContent className="p-8 text-center">
              <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-white">Aucun exercice trouvé</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Ajustez vos filtres ou revenez plus tard pour les prochains exercices.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {exercices.map((exo) => (
              <Card
                key={exo.id}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <CardContent className="p-4 sm:p-5">
                  <div className="mb-4 min-w-0">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      {exo.courseId ? (
                        <Badge className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-slate-300">
                          {courseMap[exo.courseId]}
                        </Badge>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-1.5">
                        {statusMap[exo.id]?.favorite && (
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        )}
                        {statusMap[exo.id]?.resolved && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                      </div>
                    </div>
                    <h3 className="line-clamp-2 text-base font-bold text-slate-950 dark:text-white">{exo.title}</h3>
                  </div>

                  <p className="mb-5 line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {exo.description ? exo.description.replace(/<[^>]+>/g, "").slice(0, 170) : "Aucune description disponible."}
                  </p>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-zinc-800">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {new Date(exo.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                    </span>
                    <Button asChild size="sm" className="h-8 rounded-md bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200">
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