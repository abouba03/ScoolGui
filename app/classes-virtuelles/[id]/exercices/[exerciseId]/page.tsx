import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import PdfModal from "@/components/PdfModal";
import QuillViewer from "@/components/QuillViewer";
import SolutionReveal from "./_components/SolutionReveal";
import { ExerciseStatusActions } from "./_components/ExerciseStatusActions";
import { RandomExerciseButton } from "../_components/RandomExerciseButton";
import { getCurrentUser } from "@/lib/utils/auth";
import ExerciseDiscussion from "./_components/ExerciseDiscussion";

export default async function ExerciceDetailPage({ params }: { params: { id: string; exerciseId: string } }) {
  const exercice = await prisma.virtualClassroomExercise.findUnique({
    where: { id: params.exerciseId },
    include: { VirtualCourse: { select: { title: true } } },
  });

  if (!exercice) return notFound();

  const user = await getCurrentUser();
  const status = user
    ? await prisma.exerciseStatus.findUnique({
        where: { userId_exerciseId: { userId: user.id, exerciseId: exercice.id } },
      })
    : null;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="h-full w-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl p-4 sm:p-8">
        <header className="mb-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Link href={`/classes-virtuelles/${params.id}/exercices`} className="group">
              <Button
                variant="outline"
                size="sm"
                className="relative h-10 overflow-hidden rounded-xl border-slate-200/80 bg-white/90 px-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-700/80 dark:bg-zinc-900"
              >
                <span className="text-xs font-semibold">Retour aux exercices</span>
              </Button>
            </Link>

            <div className="flex items-center gap-2">
              <RandomExerciseButton classroomId={params.id} currentExerciseId={exercice.id} />
              <Badge className="rounded-xl border border-blue-200/70 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                Exercice
              </Badge>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-black leading-tight text-slate-900 dark:text-white sm:text-2xl">{exercice.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {exercice.VirtualCourse?.title && (
                <Badge className="border border-violet-200 bg-violet-50 text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300">
                  {exercice.VirtualCourse.title}
                </Badge>
              )}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {new Date(exercice.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              </span>
            </div>

            {user && (
              <div className="mt-4">
                <ExerciseStatusActions
                  classroomId={params.id}
                  exerciseId={exercice.id}
                  initialFavorite={status?.favorite ?? false}
                  initialResolved={status?.resolved ?? false}
                />
              </div>
            )}
          </div>
        </header>

        <div className="space-y-6">
          {exercice.description && (
            <Card className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <CardContent className="p-5 sm:p-6">
                <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">Énoncé</h2>
                <QuillViewer html={exercice.description || ""} className="prose max-w-none prose-sm text-slate-600 dark:text-slate-300" />
              </CardContent>
            </Card>
          )}

          {exercice.instructions && (
            <Card className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <CardContent className="p-5 sm:p-6">
                <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">Instructions</h2>
                <QuillViewer html={exercice.instructions || ""} className="prose max-w-none prose-sm text-slate-600 dark:text-slate-300" />
              </CardContent>
            </Card>
          )}

          {exercice.answer && <SolutionReveal html={exercice.answer} />}

          {exercice.correctionFiles && (
            <Card className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <CardContent className="p-4">
                <PdfModal
                  fileUrl={exercice.correctionFiles ?? ""}
                  triggerLabel="Voir la correction (PDF)"
                  triggerVariant="outline"
                  triggerClassName="rounded-xl border-slate-200/80 dark:border-zinc-700/80"
                />
              </CardContent>
            </Card>
          )}

          {!exercice.correctionFiles && !exercice.answer && (
            <Card className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/85">
              <CardContent className="p-4 text-xs text-slate-500 dark:text-slate-400">
                Aucune correction disponible pour le moment.
              </CardContent>
            </Card>
          )}
        </div>
        <ExerciseDiscussion
          classroomId={params.id}
          exerciseId={exercice.id}
          signedIn={Boolean(user)}
        />
      </div>
    </div>
  );
}
