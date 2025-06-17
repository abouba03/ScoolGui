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

const FILTERS = [
  { label: "Tous", value: "all" },
  { label: "À rendre", value: "pending" },
  { label: "Soumis", value: "submitted" },
  { label: "En retard", value: "late" },
  { label: "Noté", value: "graded" },
];

function AssignmentFilterBar({ filter, setFilter }: { filter: string, setFilter: (f: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 items-center mb-6">
      <Filter className="w-5 h-5 text-muted-foreground" />
      {FILTERS.map(f => (
        <button
          key={f.value}
          className={clsx(
            "px-3 py-1 rounded-full font-medium text-sm transition-all duration-150",
            filter === f.value
              ? "bg-gradient-to-r from-primary/80 to-secondary/80 text-white shadow border-none"
              : "bg-primary/10 text-primary dark:bg-primary/10 dark:text-secondary hover:bg-primary/20"
          )}
          onClick={() => setFilter(f.value)}
          type="button"
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

export default function DetailsPage({ assignments, enrollment }: { assignments: any[], enrollment: any }) {
  const [filter, setFilter] = useState("all");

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

  if (!enrollment) {
    return (
      <div className="relative min-h-[60vh] flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors">
        <div className="absolute inset-0 z-0 pointer-events-none" />
        <AlertCircle className="h-10 w-10 text-destructive mb-4" />
        <h1 className="text-3xl font-bold mb-2 text-primary dark:text-white">Mes Devoirs</h1>
        <p className="text-muted-foreground mb-6">
          Gérez vos devoirs et soumissions
        </p>
        <Card className="max-w-md w-full bg-white/80 dark:bg-zinc-900/80 border-none rounded-2xl shadow-xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20">
          <CardHeader>
            <CardTitle>Aucune inscription</CardTitle>
            <CardDescription>
              Vous n'êtes pas encore inscrit à une classe virtuelle.<br />
              Veuillez vous inscrire à une classe pour voir les devoirs.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors">
      <div className="absolute inset-0 z-0 pointer-events-none" />
      <div className="relative z-10 p-4 sm:p-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
          <FileText className="h-10 w-10 text-primary shrink-0" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary dark:text-white drop-shadow-lg">Mes Devoirs</h1>
            <p className="text-muted-foreground text-base dark:text-gray-300">
              Gérez vos devoirs, soumissions et notes de façon moderne.
            </p>
          </div>
        </div>

        <AssignmentFilterBar filter={filter} setFilter={setFilter} />

        {filteredAssignments.length === 0 ? (
          <Card className="max-w-lg mx-auto bg-white/80 dark:bg-zinc-900/80 border-none rounded-2xl shadow-xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Aucun devoir</CardTitle>
              </div>
              <CardDescription>
                Aucun devoir ne correspond à ce filtre.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
                    `flex flex-col shadow-xl border-none rounded-2xl backdrop-blur-md
                    bg-white/80 dark:bg-zinc-900/80 ring-1 ring-primary/10 dark:ring-secondary/20
                    hover:shadow-2xl hover:scale-[1.025] hover:-translate-y-1 transition-all duration-300
                    relative overflow-hidden group`,
                    isLate && !isSubmitted && "ring-destructive/60"
                  )}
                  style={{
                    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.10)",
                  }}
                >
                  {/* Decorative gradient overlay */}
                  <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-primary/30 to-secondary/10 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-5 w-5 text-primary" />
                      {isSubmitted ? (
                        <Badge className="bg-green-500 text-white flex items-center gap-1 shadow">
                          <CheckCircle className="h-4 w-4" /> Soumis
                        </Badge>
                      ) : isLate ? (
                        <Badge variant="destructive" className="flex items-center gap-1 shadow">
                          <XCircle className="h-4 w-4" /> En retard
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="flex items-center gap-1 bg-primary/10 text-primary border-none shadow">
                          À rendre
                        </Badge>
                      )}
                      {isGraded && (
                        <Badge variant="outline" className="bg-primary/10 ml-2 border-none shadow">
                          Note: {submission.grade}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="line-clamp-1 text-lg text-primary dark:text-white font-bold">{assignment.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-zinc-600 dark:text-zinc-300">
                      {truncated}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground dark:text-gray-400">
                        <Clock className="h-4 w-4" />
                        <span>
                          Date limite :{" "}
                          <span className={isLate && !isSubmitted ? "text-destructive font-semibold" : ""}>
                            {new Date(assignment.dueDate).toLocaleDateString()}
                          </span>
                        </span>
                      </div>

                      {isSubmitted && submission?.grade && (
                        <div className="flex items-center gap-2">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary font-bold text-lg text-primary shadow">
                            {submission.grade}
                          </div>
                          <span className="text-sm text-muted-foreground">Note</span>
                        </div>
                      )}

                      {isLate && !isSubmitted ? (
                        <button
                          className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-md mt-2 bg-destructive/10 text-destructive cursor-not-allowed opacity-60"
                          disabled
                          title="Ce devoir est en retard, vous ne pouvez plus le faire."
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Devoir non disponible
                        </button>
                      ) : (
                        <Link
                          href={`/classes-virtuelles/${enrollment.classroomId}/assignments/${assignment.id}`}
                          className={clsx(
                            `inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg mt-2 transition-all shadow
                            bg-gradient-to-r from-primary/90 to-secondary/90 dark:from-secondary/90 dark:to-primary/90 text-white
                            hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl duration-200`,
                            isSubmitted &&
                              "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-200 dark:hover:bg-green-900/60"
                          )}
                        >
                          {isSubmitted ? (
                            <>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Voir la soumission
                            </>
                          ) : (
                            <>
                              <ArrowRight className="h-4 w-4 mr-1" />
                              Commencer le devoir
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