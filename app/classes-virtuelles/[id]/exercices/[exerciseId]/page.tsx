import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, BookOpen, Star, CalendarDays } from "lucide-react";
import PdfModal from "@/components/PdfModal";
import QuillViewer from "@/components/QuillViewer";
import ResultModal from "./_components/ResultModal";

export default async function ExerciceDetailPage({ params }: { params: { id: string; exerciseId: string } }) {
  const exercice = await prisma.virtualClassroomExercise.findUnique({
    where: { id: params.exerciseId },
    include: { VirtualCourse: { select: { title: true } } },
  });

  if (!exercice) return notFound();

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div className="mb-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/8 flex items-center justify-center ring-1 ring-primary/10 shadow-sm">
            <BookOpen className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{exercice.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{exercice.VirtualCourse?.title ?? 'Exercice'} • {new Date(exercice.createdAt).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr,320px] gap-6">
        <main>
          <Card className="shadow-lg border-primary/20">
            <CardContent className="space-y-6 p-6">
              {exercice.description && (
                <section>
                  <h2 className="font-semibold mb-2 text-lg">Énoncé</h2>
                  <div className="bg-white/60 dark:bg-zinc-900/60 rounded-lg p-4 prose max-w-none text-muted-foreground">
                    <QuillViewer html={exercice.description || ''} className="prose max-w-none text-muted-foreground" />
                  </div>
                </section>
              )}

              {exercice.instructions && (
                <section>
                  <h3 className="font-semibold mb-2 text-lg">Instructions</h3>
                  <div className="whitespace-pre-line text-muted-foreground bg-muted/40 rounded p-4">{exercice.instructions}</div>
                </section>
              )}
            </CardContent>
          </Card>
        </main>

        <aside className="sticky top-24">
          <Card className="shadow-md">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Points</div>
                  <div className="text-lg font-semibold">{typeof exercice.points === 'number' ? `${exercice.points} pts` : '-'}</div>
                </div>
                <div>
                  {exercice.VirtualCourse?.title && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-primary/10 text-primary text-xs font-semibold">
                      <BookOpen className="w-4 h-4" />
                      {exercice.VirtualCourse.title}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Button asChild className="w-full">
                  <Link href={`/classes-virtuelles/${params.id}/exercices`}>
                    Retour aux exercices
                  </Link>
                </Button>

                <div className="flex flex-col gap-2">
                  <PdfModal
                    fileUrl={exercice.correctionFiles ?? ''}
                    triggerLabel="Voir la correction (PDF)"
                    triggerVariant="ghost"
                    triggerClassName=""
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-muted/10 text-sm text-muted-foreground">
                Publié le {new Date(exercice.createdAt).toLocaleDateString('fr-FR')}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}