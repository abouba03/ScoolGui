"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { FileText, Clock, AlertCircle, ArrowRight, CheckCircle, XCircle, Filter } from "lucide-react";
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
      <div className="flex items-center gap-3 mb-3">
        <Filter className="w-5 h-5 text-muted-foreground" />
        <div className="text-sm text-muted-foreground">Filtrer</div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(f => (
          <button
            key={f.value}
            className={clsx(
              "whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 flex items-center gap-2 shadow-sm",
              filter === f.value
                ? "bg-gradient-to-r from-primary/10 ring-1 ring-primary/20"
                : "bg-muted/10 text-muted-foreground hover:bg-muted/20"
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

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-primary/8 via-secondary/10 to-background/6 dark:from-primary/12 dark:via-secondary/14 transition-colors">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="hidden md:block absolute -left-20 -top-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="hidden md:block absolute -right-20 -bottom-24 w-56 h-56 rounded-full bg-secondary/10 blur-2xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6 mb-8">
          <div className="flex items-center justify-center shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-primary/30 to-secondary/10 ring-1 ring-primary/10">
            <FileText className="h-8 w-8 text-primary" />
          </div>

          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">Mes Devoirs</h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-2xl">Gère tes devoirs, envoie tes soumissions et consulte tes notes pour la classe <span className="font-semibold text-primary">{enrollment.VirtualClassroom.name}</span>.</p>
          </div>
        </div>

        <div className="mb-6">
          <AssignmentFilterBar filter={filter} setFilter={setFilter} />
        </div>

        {filteredAssignments.length === 0 ? (
          <Card className="max-w-2xl mx-auto bg-white/90 dark:bg-zinc-900/80 border-none rounded-2xl shadow-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader>
              <div className="flex items-center gap-3">
                <AlertCircle className="h-6 w-6 text-muted-foreground" />
                <CardTitle className="text-lg">Aucun devoir</CardTitle>
              </div>
              <CardDescription className="text-sm text-muted-foreground">
                {filter === "all" 
                  ? "Aucun devoir n'a encore été assigné dans cette classe."
                  : "Aucun devoir ne correspond à ce filtre."
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 text-center text-muted-foreground">Reviens plus tard ou contacte ton enseignant pour plus d'informations.</div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssignments.map((assignment) => {
              const isSubmitted = assignment.AssignmentSubmission.length > 0;
              const isLate = new Date(assignment.dueDate) < new Date() && !isSubmitted;
              const submission = assignment.AssignmentSubmission[0];
              const isGraded = submission?.grade !== undefined && submission?.grade !== null;

              // Nettoyer la description
              let desc = assignment.description ?? "";
              let plainDesc = desc.replace(/<\/?p[^>]*>/gi, "").replace(/<[^>]+>/g, "");
              let truncated = plainDesc.length > 120 ? plainDesc.slice(0, 120) + "..." : plainDesc;

              return (
                <Card
                  key={assignment.id}
                  className={clsx(
                    `flex flex-col rounded-2xl overflow-hidden shadow-sm transition-transform duration-200 group bg-white dark:bg-zinc-900 ring-1 ring-primary/8`,
                    isLate && !isSubmitted && "ring-destructive/60"
                  )}
                >
                  {/* Smaller decorative overlay to avoid tall cards */}
                  <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/10 rounded-full blur-2xl opacity-30 pointer-events-none" />

                  <div className="flex items-start gap-3 p-4 border-b border-primary/6">
                    <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/5 text-primary shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-semibold text-base text-slate-900 dark:text-white line-clamp-1">{assignment.title}</div>
                        <div className="text-right text-xs text-muted-foreground">{new Date(assignment.dueDate).toLocaleDateString()}</div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{truncated}</div>
                    </div>
                  </div>

                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {isSubmitted ? (
                        <Badge className="bg-green-500 text-white px-3 py-1 rounded-full text-sm">Soumis</Badge>
                      ) : isLate ? (
                        <Badge variant="destructive" className="px-3 py-1 rounded-full text-sm">En retard</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-primary/10 text-primary border-none px-3 py-1 rounded-full text-sm">À rendre</Badge>
                      )}

                      {isGraded && (
                        <div className="text-sm text-muted-foreground">Note: <span className="font-semibold text-primary">{submission.grade}</span></div>
                      )}
                    </div>

                    <div className="flex-shrink-0">
                      {isLate && !isSubmitted ? (
                        <button
                          className="inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md bg-destructive/10 text-destructive cursor-not-allowed opacity-70"
                          disabled
                          title="Ce devoir est en retard, vous ne pouvez plus le faire."
                        >
                          <XCircle className="h-4 w-4" />
                          Non dispo
                        </button>
                      ) : (
                        <Link
                          href={`/classes-virtuelles/${enrollment.VirtualClassroom.id}/assignments/${assignment.id}`}
                          className={clsx(
                            `inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-shadow shadow-sm
                            bg-primary/10`,
                            isSubmitted && 'bg-green-100 text-green-700'
                          )}
                        >
                          {isSubmitted ? (
                            <>
                              <CheckCircle className="h-4 w-4" />
                              <span className="hidden sm:inline">Voir</span>
                            </>
                          ) : (
                            <>
                              <ArrowRight className="h-4 w-4" />
                              <span className="hidden sm:inline">Commencer</span>
                            </>
                          )}
                        </Link>
                      )}
                    </div>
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