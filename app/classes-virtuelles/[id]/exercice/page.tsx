import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, BookOpen } from "lucide-react";

// Server Component
export default async function ExercicesPage({ params, searchParams }: { params: { id: string }, searchParams: { course?: string } }) {
  // Récupère tous les cours/matières de la classe virtuelle
  const courses = await prisma.virtualCourse.findMany({
    where: { classroomId: params.id },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  // Filtre par courseId si présent dans l’URL
  const courseId = searchParams?.course || "";

  // Récupère les exercices filtrés
  const exercices = await prisma.virtualClassroomExercise.findMany({
    where: {
      classroomId: params.id,
      ...(courseId ? { courseId } : {}),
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

  // Pour afficher le nom du cours sur chaque carte
  const courseMap = Object.fromEntries(courses.map(c => [c.id, c.title]));

  return (
    <div className="max-w-5xl mx-auto py-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Pencil className="w-7 h-7 text-primary" />
          Exercices de la classe
        </h1>
        <form method="GET" className="flex items-center gap-2">
          <label htmlFor="course" className="font-medium text-sm mr-2">
            Filtrer par matière :
          </label>
          <select
            id="course"
            name="course"
            className="border rounded px-3 py-2"
            defaultValue={courseId}
            onChange={e => {
              // Redirige côté client pour garder le filtre dans l’URL
              window.location.search = e.target.value
                ? `?course=${e.target.value}`
                : "";
            }}
          >
            <option value="">Toutes les matières</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </form>
      </div>
      {exercices.length === 0 ? (
        <div className="text-muted-foreground text-center py-12">
          Aucun exercice pour cette matière.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {exercices.map((exo) => (
            <Card key={exo.id} className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle className="truncate flex items-center gap-2">
                  {exo.title}
                  {exo.courseId && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-primary/10 text-primary text-xs flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {courseMap[exo.courseId]}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground mb-2 line-clamp-3">
                  {exo.description
                    ? exo.description.replace(/<[^>]+>/g, "").slice(0, 120)
                    : "Aucune description"}
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-zinc-500">
                    Points : <b>{exo.points ?? "-"}</b>
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/classes-virtuelles/${params.id}/exercices/${exo.id}`}>
                      Voir
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}