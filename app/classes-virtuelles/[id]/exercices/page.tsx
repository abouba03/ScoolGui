import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, BookOpen, Star, CalendarDays, Search } from "lucide-react";
import { prisma } from "@/lib/db";

export default async function ExercicesPage({ params, searchParams }: { params: { id: string }; searchParams?: { course?: string; q?: string } }) {
  // Next.js App Router sometimes provides params as a thenable — await it before accessing properties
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
      ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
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

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
      <div className="relative mb-6">
        <div className="hidden md:block absolute -left-16 -top-12 w-48 h-48 rounded-full bg-primary/8 blur-3xl pointer-events-none" />

        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/30 to-secondary/10 flex items-center justify-center ring-1 ring-primary/10 shadow-sm">
              <Pencil className="w-6 h-6 text-primary" />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Exercices</h1>
              <p className="text-sm text-muted-foreground mt-1">Parcourez les exercices de la classe — clair et optimisé pour tous les écrans.</p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <div className="inline-flex items-center gap-2 bg-muted/10 px-2 py-1 rounded">{exercices.length} résultat{exercices.length > 1 ? 's' : ''}</div>
                <div className="text-muted-foreground">•</div>
                <div className="text-muted-foreground">Affinez avec recherche et filtres</div>
              </div>
            </div>
          </div>

          {/* Toolbar: stacked on small, inline on larger screens */}
          <form method="GET" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr,220px,120px] gap-2">
            <div className="flex items-center gap-2 bg-muted/10 rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input name="q" defaultValue={q} placeholder="Rechercher un exercice..." className="bg-transparent text-sm outline-none placeholder:text-muted-foreground w-full" />
            </div>

            <div className="flex items-center gap-2 bg-muted/10 rounded-xl px-3 py-2">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <select id="course" name="course" className="bg-transparent border-0 text-sm outline-none p-1 pr-6 w-full" defaultValue={course}>
                <option value="">Toutes les matières</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <select name="sort" defaultValue="recent" className="bg-transparent text-sm border border-muted/10 rounded px-2 py-1 w-full">
                <option value="recent">Plus récent</option>
                <option value="points">Plus de points</option>
              </select>
              <Button type="submit" size="sm" className="ml-0 w-full sm:w-auto">Appliquer</Button>
            </div>
          </form>
        </div>
      </div>

      {exercices.length === 0 ? (
        <div className="text-muted-foreground text-center py-20">
          <Pencil className="mx-auto mb-2 w-14 h-14 opacity-30" />
          <div className="text-xl font-semibold">Aucun exercice trouvé</div>
          <div className="text-sm mt-2">Essayez d'élargir vos filtres ou créez un nouvel exercice.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {exercices.map((exo) => (
            <Card key={exo.id} className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition transform hover:-translate-y-1">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary" />
              <div className="p-5 pl-6 flex flex-col h-full">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-md bg-primary/6 flex items-center justify-center text-primary shrink-0">
                    <Pencil className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-base line-clamp-2 text-slate-900 dark:text-white">{exo.title}</div>
                      <div className="flex items-center gap-2">
                        {exo.courseId && (
                          <Badge className="bg-primary/10 text-primary text-xs">{courseMap[exo.courseId]}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground mt-2 line-clamp-3">{exo.description ? exo.description.replace(/<[^>]+>/g, "").slice(0, 160) : 'Aucune description'}</div>
                  </div>
                </div>

                <div className="mt-4 mb-1 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500" /> <span className="font-medium">{exo.points ?? '-'}</span></div>
                    <div className="flex items-center gap-1"><CalendarDays className="w-4 h-4" /> <span>{new Date(exo.createdAt).toLocaleDateString('fr-FR')}</span></div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button asChild size="sm" className="hidden sm:inline-flex">
                      <Link href={`/classes-virtuelles/${id}/exercices/${exo.id}`}>Voir</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}