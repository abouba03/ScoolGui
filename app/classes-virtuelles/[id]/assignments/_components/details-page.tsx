"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  FileText, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  CheckCircle, 
  XCircle,
  Search,
  Award,
  Info,
  ArrowLeft,
  Layers3,
  Target,
  Sparkles
} from "lucide-react";
import clsx from "clsx";
import { useEffect, useState } from "react";
import RedirectPayment from "../../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FILTERS = [
  { label: "Tous", value: "all" },
  { label: "À rendre", value: "pending" },
  { label: "Soumis", value: "submitted" },
  { label: "En retard", value: "late" },
  { label: "Noté", value: "graded" },
];

function AssignmentFilterBar({
  filter,
  setFilter,
  searchTerm,
  setSearchTerm,
}: {
  filter: string;
  setFilter: (f: string) => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
}) {
  return (
    <div className="mb-6 grid gap-3 lg:grid-cols-[1fr,220px] lg:items-center">
      <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200/90 bg-white/85 px-3 shadow-sm dark:border-zinc-700/80 dark:bg-zinc-900/85">
        <Search className="h-4 w-4 text-slate-500" />
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher un devoir..."
          className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200"
        />
      </div>

      <Select value={filter} onValueChange={setFilter}>
        <SelectTrigger className="h-11 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
          <SelectValue placeholder="Tous" />
        </SelectTrigger>
        <SelectContent className="max-h-[300px] overflow-y-auto">
          {FILTERS.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function DetailsPage({ assignments, enrollment }: { assignments: any[], enrollment: any }) {
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showInfoToast, setShowInfoToast] = useState(false);

  useEffect(() => {
    if (!showInfoToast) return;

    const timer = setTimeout(() => setShowInfoToast(false), 5000);
    return () => clearTimeout(timer);
  }, [showInfoToast]);

  // ✅ Vérification d'abonnement comme dans le dashboard
  if (!enrollment) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

  const filteredAssignments = assignments.filter((assignment) => {
    const isSubmitted = assignment.AssignmentSubmission.length > 0;
    const isLate = new Date(assignment.dueDate) < new Date() && !isSubmitted;
    const isGraded = assignment.AssignmentSubmission[0]?.grade !== undefined && assignment.AssignmentSubmission[0]?.grade !== null;

    const matchesSearch = !searchTerm
      ? true
      : assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (assignment.description || "").replace(/<[^>]+>/g, "").toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === "all") return true;
    if (filter === "pending") return !isSubmitted && !isLate;
    if (filter === "submitted") return isSubmitted;
    if (filter === "late") return isLate;
    if (filter === "graded") return isGraded;
    return true;
  });

  // Statistiques
  const totalAssignments = assignments.length;
  const pendingCount = assignments.filter(a => a.AssignmentSubmission.length === 0 && new Date(a.dueDate) >= new Date()).length;
  const submittedCount = assignments.filter(a => a.AssignmentSubmission.length > 0).length;
  const gradedCount = assignments.filter(a => a.AssignmentSubmission[0]?.grade !== undefined && a.AssignmentSubmission[0]?.grade !== null).length;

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
              <Link href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}`} className="group">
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
                  Travail
                </Badge>
                <button
                  type="button"
                  aria-label="Informations sur les devoirs"
                  onClick={() => setShowInfoToast(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:text-sky-300"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h1 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-3xl">Mes devoirs</h1>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Gardez un suivi clair des tâches à rendre, des rendus déjà envoyés et des notes à consulter.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <Badge className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                    <Clock className="mr-1.5 h-3.5 w-3.5" />
                    {pendingCount} à rendre
                  </Badge>
                  <Badge className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                    {submittedCount} soumis
                  </Badge>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-4">
                <div className="rounded-[20px] border border-slate-200/80 bg-white/80 p-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    <span>Total</span>
                    <FileText className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-slate-900 dark:text-white">{totalAssignments}</div>
                </div>

                <div className="rounded-[20px] border border-amber-200/80 bg-amber-50/80 p-2.5 shadow-sm dark:border-amber-900 dark:bg-amber-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
                    <span>À rendre</span>
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-amber-700 dark:text-amber-300">{pendingCount}</div>
                </div>

                <div className="rounded-[20px] border border-emerald-200/80 bg-emerald-50/80 p-2.5 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">
                    <span>Soumis</span>
                    <CheckCircle className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-emerald-700 dark:text-emerald-300">{submittedCount}</div>
                </div>

                <div className="rounded-[20px] border border-violet-200/80 bg-violet-50/80 p-2.5 shadow-sm dark:border-violet-900 dark:bg-violet-950/30">
                  <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                    <span>Noté</span>
                    <Target className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-2 text-base font-black leading-none text-violet-700 dark:text-violet-300">{gradedCount}</div>
                </div>
              </div>

              <AssignmentFilterBar
                filter={filter}
                setFilter={setFilter}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
              />
            </div>
          </div>
        </header>

        {showInfoToast && (
          <div className="pointer-events-none mb-4 flex justify-end">
            <div className="w-[min(90vw,320px)] rounded-xl border border-blue-200 bg-white/95 p-3 text-sm text-slate-700 shadow-xl backdrop-blur-sm dark:border-blue-900/60 dark:bg-zinc-900/95 dark:text-slate-200">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  <Info className="h-3.5 w-3.5" />
                </div>
                <p className="leading-relaxed">
                  Les devoirs sont envoyés de manière quotidienne.
                </p>
              </div>
            </div>
          </div>
        )}

        {filteredAssignments.length === 0 ? (
          <Card className="mx-auto w-full max-w-7xl rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900">
            <CardContent className="p-8 text-center sm:p-10">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-slate-400" />
              <CardTitle className="mb-2 text-xl text-slate-900 dark:text-white">Aucun devoir trouvé</CardTitle>
              <CardDescription className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {filter === "all"
                  ? "Aucun devoir n'a encore été assigné dans cette classe. Reviens plus tard !"
                  : "Aucun devoir ne correspond à ce filtre. Essaie un autre filtre."
                }
              </CardDescription>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredAssignments.map((assignment) => {
              const isSubmitted = assignment.AssignmentSubmission.length > 0;
              const isLate = new Date(assignment.dueDate) < new Date() && !isSubmitted;
              const submission = assignment.AssignmentSubmission[0];
              const isGraded = submission?.grade !== undefined && submission?.grade !== null;

              let desc = assignment.description ?? "";
              let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
              let truncated = plainDesc.length > 100 ? plainDesc.slice(0, 100) + "..." : plainDesc;
              const daysLeft = Math.ceil((new Date(assignment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

              return (
                <Card
                  key={assignment.id}
                  className={clsx(
                    "group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl dark:border-zinc-800/80 dark:bg-zinc-900",
                    isLate && !isSubmitted && "border-red-200/80 shadow-red-100/60 dark:border-red-900/70"
                  )}
                >
                  <div className={clsx(
                    "absolute inset-x-0 top-0 h-1",
                    isLate && !isSubmitted
                      ? "bg-gradient-to-r from-red-500 via-orange-500 to-red-500"
                      : isSubmitted
                        ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500"
                        : "bg-gradient-to-r from-blue-700 via-violet-600 to-blue-700"
                  )} />

                  <CardHeader className="pb-3 pt-5">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className={clsx(
                        "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl",
                        isLate && !isSubmitted
                          ? "bg-red-500/10 text-red-600 dark:bg-red-950/40 dark:text-red-300"
                          : isSubmitted
                            ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "bg-blue-500/10 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                      )}>
                        <FileText className="h-5 w-5" />
                      </div>

                      <div className="text-right text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {new Date(assignment.dueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>

                    <CardTitle className="line-clamp-2 text-lg font-bold text-slate-900 dark:text-white">{assignment.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{truncated || "Aucune description"}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isSubmitted ? (
                        <Badge className="bg-emerald-500 text-white">
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Soumis
                        </Badge>
                      ) : isLate ? (
                        <Badge className="bg-red-500 text-white">
                          <XCircle className="mr-1 h-3 w-3" />
                          En retard
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary">
                          <Clock className="mr-1 h-3 w-3" />
                          À rendre
                        </Badge>
                      )}

                      {isGraded && (
                        <Badge variant="secondary" className="bg-violet-500/10 text-violet-700 dark:text-violet-300">
                          <Award className="mr-1 h-3 w-3" />
                          {submission.grade}/20
                        </Badge>
                      )}
                    </div>

                    {!isSubmitted && !isLate && daysLeft <= 3 && (
                      <div className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                        <AlertCircle className="h-3 w-3" />
                        {daysLeft} jour{daysLeft > 1 ? 's' : ''} restant{daysLeft > 1 ? 's' : ''}
                      </div>
                    )}

                    {isLate && !isSubmitted ? (
                      <Button className="w-full rounded-xl" variant="secondary" disabled>
                        <XCircle className="mr-2 h-4 w-4" />
                        Non disponible
                      </Button>
                    ) : (
                      <Button asChild className="w-full rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200" variant={isSubmitted ? "outline" : "default"}>
                        <Link href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}/assignments/${assignment.id}`}>
                          {isSubmitted ? (
                            <>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Voir le devoir
                            </>
                          ) : (
                            <>
                              <ArrowRight className="mr-2 h-4 w-4" />
                              Commencer
                            </>
                          )}
                        </Link>
                      </Button>
                    )}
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