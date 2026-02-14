import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, BookOpen, Star, CalendarDays, Search, TrendingUp, CheckCircle } from "lucide-react";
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
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="mb-8">
          <Card className="relative overflow-hidden p-6 bg-gradient-to-br from-primary/6 to-secondary/4 ring-1 ring-primary/10">
            <div className="absolute -left-20 -top-20 w-56 h-56 rounded-full opacity-20 bg-primary/20 blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Exercices</h1>
                <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                  Parcourez et pratiquez avec les exercices de la classe — Améliorez vos compétences à votre rythme.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    {exercices.length} exercice{exercices.length > 1 ? 's' : ''} disponible{exercices.length > 1 ? 's' : ''}
                  </Badge>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-4">
                <Pencil className="h-10 w-10 text-primary" />
              </div>
            </div>
          </Card>
        </div>

        {/* Info Banner - Nouveaux exercices (plus compact) */}
        <div className="mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">
                  <span className="font-bold">Nouveaux exercices chaque semaine !</span> Entraîne-toi régulièrement pour maximiser ta réussite aux examens. 🎯
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Pencil className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{exercices.length}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">0</div>
                    <div className="text-xs text-muted-foreground">Complétés</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Star className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">0</div>
                    <div className="text-xs text-muted-foreground">Points</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{courses.length}</div>
                    <div className="text-xs text-muted-foreground">Matières</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Filtres et Recherche */}
        <Card className="mb-6 p-4">
          <form method="GET" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr,220px,120px] gap-3">
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input 
                name="q" 
                defaultValue={q} 
                placeholder="Rechercher un exercice..." 
                className="bg-transparent text-sm outline-none placeholder:text-muted-foreground w-full" 
              />
            </div>

            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <select 
                id="course" 
                name="course" 
                className="bg-transparent border-0 text-sm outline-none p-1 pr-6 w-full" 
                defaultValue={course}
              >
                <option value="">Toutes les matières</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <Button type="submit" size="sm" className="w-full">Appliquer</Button>
          </form>
        </Card>

        {/* Liste des exercices */}
        {exercices.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 text-center">
              <Pencil className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">Aucun exercice trouvé</h3>
              <p className="text-sm text-muted-foreground">
                Essayez d'élargir vos filtres ou revenez plus tard pour voir les nouveaux exercices.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exercices.map((exo) => (
              <Card 
                key={exo.id} 
                className="group relative overflow-hidden hover:shadow-lg transition-all"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary" />
                
                <CardContent className="p-5 pl-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Pencil className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base line-clamp-2 text-slate-900 dark:text-white mb-2">
                        {exo.title}
                      </h3>
                      {exo.courseId && (
                        <Badge variant="secondary" className="text-xs">
                          {courseMap[exo.courseId]}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {exo.description ? exo.description.replace(/<[^>]+>/g, "").slice(0, 160) : 'Aucune description'}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span className="font-medium">{exo.points ?? '-'} pts</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarDays className="w-4 h-4" />
                        <span>{new Date(exo.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    </div>

                    <Button asChild size="sm" variant="default">
                      <Link href={`/classes-virtuelles/${id}/exercices/${exo.id}`}>
                        Commencer
                      </Link>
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