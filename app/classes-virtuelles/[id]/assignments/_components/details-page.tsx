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
  Filter,
  Calendar,
  TrendingUp,
  Award,
  Info
} from "lucide-react";
import clsx from "clsx";
import { useState } from "react";
import RedirectPayment from "../../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";

const FILTERS = [
  { label: "Tous", value: "all" },
  { label: "À rendre", value: "pending" },
  { label: "Soumis", value: "submitted" },
  { label: "En retard", value: "late" },
  { label: "Noté", value: "graded" },
];

function AssignmentFilterBar({ filter, setFilter }: { filter: string, setFilter: (f: string) => void }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
        <Filter className="w-4 h-4" />
        <span>Filtrer</span>
      </div>
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button
            key={f.value}
            className={clsx(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              filter === f.value
                ? "bg-primary text-white shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            )}
            onClick={() => setFilter(f.value)}
            type="button"
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function DetailsPage({ assignments, enrollment }: { assignments: any[], enrollment: any }) {
  const [filter, setFilter] = useState("all");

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
        <div className="mb-8">
          <Card className="relative overflow-hidden p-6 bg-gradient-to-br from-primary/6 to-secondary/4 ring-1 ring-primary/10">
            <div className="absolute -left-20 -top-20 w-56 h-56 rounded-full opacity-20 bg-primary/20 blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Mes Devoirs</h1>
                <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                  Gère tes devoirs, envoie tes soumissions et consulte tes notes pour la classe{" "}
                  <span className="font-semibold text-primary">{enrollment.VirtualClassroom.name}</span>.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    Niveau: {enrollment.VirtualClassroom.level ?? '—'}
                  </Badge>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-4">
                <FileText className="h-10 w-10 text-primary" />
              </div>
            </div>
          </Card>
        </div>

        {/* Info Banner - Nouveaux exercices hebdomadaires */}
        <div className="mb-8">
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-none">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm font-medium text-blue-100">Mise à jour hebdomadaire</span>
                  </div>
                  <h3 className="text-lg font-bold mb-1">Nouveaux exercices chaque semaine !</h3>
                  <p className="text-blue-100 text-sm">
                    Chaque semaine, de nouveaux devoirs sont ajoutés pour t'aider à mieux te préparer aux examens. 
                    Reste à jour et pratique régulièrement pour maximiser ta réussite ! 🎯
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats horizontales */}
        <div className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{totalAssignments}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{pendingCount}</div>
                    <div className="text-xs text-muted-foreground">À rendre</div>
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
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{submittedCount}</div>
                    <div className="text-xs text-muted-foreground">Soumis</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-4 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Award className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{gradedCount}</div>
                    <div className="text-xs text-muted-foreground">Notés</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Filtres */}
        <AssignmentFilterBar filter={filter} setFilter={setFilter} />

        {/* Liste des devoirs */}
        {filteredAssignments.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle className="text-xl mb-2">Aucun devoir trouvé</CardTitle>
              <CardDescription>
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