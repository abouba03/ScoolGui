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
  Info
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
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/6 dark:from-primary/20 dark:via-secondary/20 dark:to-background/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="relative mb-8">
          <Card className="relative overflow-hidden p-6 bg-gradient-to-br from-primary/6 to-secondary/4 ring-1 ring-primary/10">
            <div className="absolute -left-20 -top-20 w-56 h-56 rounded-full opacity-20 bg-primary/20 blur-3xl" />
            <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Mes Devoirs</h1>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  Gère tes devoirs, envoie tes soumissions et consulte tes notes pour la classe{" "}
                  <span className="font-semibold text-primary">{enrollment.VirtualClassroom.name}</span>.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200">
                    {totalAssignments} devoir{totalAssignments > 1 ? "s" : ""}
                  </Badge>
                  <Badge className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                    {pendingCount} à rendre
                  </Badge>
                  <Badge className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {submittedCount} soumis
                  </Badge>
                  <Badge className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                    Niveau: {enrollment.VirtualClassroom.level ?? '—'}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <div className="hidden md:flex items-center gap-4">
                  <FileText className="h-10 w-10 text-primary" />
                </div>

                <button
                  type="button"
                  aria-label="Afficher l'information sur les devoirs"
                  onClick={() => setShowInfoToast(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-primary shadow-sm transition hover:bg-primary/10"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>

          {showInfoToast && (
            <div className="pointer-events-none absolute right-0 top-full z-20 mt-3 w-[min(90vw,320px)] rounded-xl border border-blue-200 bg-white/95 p-3 text-sm text-slate-700 shadow-xl backdrop-blur-sm dark:border-blue-900/60 dark:bg-zinc-900/95 dark:text-slate-200">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  <Info className="h-3.5 w-3.5" />
                </div>
                <p className="leading-relaxed">
                  Les devoirs sont envoyés de manière quotidienne.
                </p>
              </div>
            </div>
          )}
        </div>

        <AssignmentFilterBar
          filter={filter}
          setFilter={setFilter}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        {/* Liste des devoirs */}
        {filteredAssignments.length === 0 ? (
          <Card className="mx-auto w-full max-w-7xl">
            <CardContent className="p-8 text-center sm:p-10">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <CardTitle className="mb-2 text-xl">Aucun devoir trouvé</CardTitle>
              <CardDescription className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {filter === "all"
                  ? "Aucun devoir n'a encore été assigné dans cette classe. Reviens plus tard !"
                  : "Aucun devoir ne correspond à ce filtre. Essaie un autre filtre."
                }
              </CardDescription>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssignments.map((assignment) => {
              const isSubmitted = assignment.AssignmentSubmission.length > 0;
              const isLate = new Date(assignment.dueDate) < new Date() && !isSubmitted;
              const submission = assignment.AssignmentSubmission[0];
              const isGraded = submission?.grade !== undefined && submission?.grade !== null;

              // Nettoyer la description
              let desc = assignment.description ?? "";
              let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
              let truncated = plainDesc.length > 100 ? plainDesc.slice(0, 100) + "..." : plainDesc;

              // Calculer les jours restants
              const daysLeft = Math.ceil((new Date(assignment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

              return (
                <Card
                  key={assignment.id}
                  className={clsx(
                    "hover:shadow-lg transition-shadow",
                    isLate && !isSubmitted && "ring-2 ring-red-500/20"
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className={clsx(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        isLate && !isSubmitted 
                          ? "bg-red-500/10"
                          : isSubmitted
                          ? "bg-green-500/10"
                          : "bg-primary/10"
                      )}>
                        <FileText className={clsx(
                          "h-5 w-5",
                          isLate && !isSubmitted 
                            ? "text-red-600"
                            : isSubmitted
                            ? "text-green-600"
                            : "text-primary"
                        )} />
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        {new Date(assignment.dueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{assignment.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-sm">{truncated}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Status */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {isSubmitted ? (
                        <Badge className="bg-green-500 text-white">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Soumis
                        </Badge>
                      ) : isLate ? (
                        <Badge className="bg-red-500 text-white">
                          <XCircle className="h-3 w-3 mr-1" />
                          En retard
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-primary/30">
                          <Clock className="h-3 w-3 mr-1" />
                          À rendre
                        </Badge>
                      )}

                      {isGraded && (
                        <Badge variant="secondary" className="bg-purple-500/10 text-purple-700 dark:text-purple-300">
                          <Award className="h-3 w-3 mr-1" />
                          {submission.grade}/20
                        </Badge>
                      )}
                    </div>

                    {/* Days left warning */}
                    {!isSubmitted && !isLate && daysLeft <= 3 && (
                      <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                        <AlertCircle className="h-3 w-3" />
                        {daysLeft} jour{daysLeft > 1 ? 's' : ''} restant{daysLeft > 1 ? 's' : ''}
                      </div>
                    )}

                    {/* Action Button */}
                    {isLate && !isSubmitted ? (
                      <Button
                        className="w-full"
                        variant="secondary"
                        disabled
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Non disponible
                      </Button>
                    ) : (
                      <Button
                        asChild
                        className="w-full"
                        variant={isSubmitted ? "outline" : "default"}
                      >
                        <Link href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}/assignments/${assignment.id}`}>
                          {isSubmitted ? (
                            <>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Voir le devoir
                            </>
                          ) : (
                            <>
                              <ArrowRight className="h-4 w-4 mr-2" />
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