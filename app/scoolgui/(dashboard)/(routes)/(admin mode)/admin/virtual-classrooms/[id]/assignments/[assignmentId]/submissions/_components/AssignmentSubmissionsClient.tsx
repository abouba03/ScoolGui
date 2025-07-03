"use client";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft, FileText, Clock } from "lucide-react";

export default function AssignmentSubmissionsClient({
  assignment,
  classroomId,
  assignmentId,
}: {
  assignment: any;
  classroomId: string;
  assignmentId: string;
}) {
  // Regroupement par statut
  const submissionsPending = assignment.AssignmentSubmission.filter(
    (s: any) => (s.grade === null || s.grade === undefined) && new Date(s.submittedAt) <= new Date(assignment.dueDate)
  );
  const submissionsGraded = assignment.AssignmentSubmission.filter(
    (s: any) => s.grade !== null && s.grade !== undefined
  );
  const submissionsLate = assignment.AssignmentSubmission.filter(
    (s: any) => (s.grade === null || s.grade === undefined) && new Date(s.submittedAt) > new Date(assignment.dueDate)
  );

  const [openSections, setOpenSections] = useState({
    pending: true,
    graded: true,
    late: true,
  });

  function toggleSection(section: "pending" | "graded" | "late") {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  }

  return (
    <div className="p-6">
      <div className="mb-6">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Soumissions du Devoir</h1>
            <p className="text-muted-foreground">Gérez et notez les soumissions des étudiants</p>
          </div>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-5 w-5 text-primary" />
            <Badge>{assignment.AssignmentSubmission.length} soumission{assignment.AssignmentSubmission.length !== 1 ? "s" : ""}</Badge>
          </div>
          <CardTitle>{assignment.title}</CardTitle>
          <CardDescription>{assignment.description}</CardDescription>
          <div className="flex items-center gap-2 mt-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Date limite: {new Date(assignment.dueDate).toLocaleDateString()}
            </span>
          </div>
        </CardHeader>
      </Card>

      {/* Section En Attente */}
      <div className="mb-8">
        <div
          className="flex items-center justify-between cursor-pointer select-none mb-2 group"
          onClick={() => toggleSection("pending")}
        >
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <span
              className={`transition-transform duration-200 ${openSections.pending ? "rotate-90" : ""}`}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                <path d="M6 8L10 12L14 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            En Attente
          </h2>
          <span className="text-xs text-muted-foreground bg-primary/10 rounded-full px-2 py-1 font-semibold">
            {submissionsPending.length}
          </span>
        </div>
        {openSections.pending && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {submissionsPending.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Aucune soumission en attente</h3>
                </CardContent>
              </Card>
            ) : (
              submissionsPending.map((submission: any) => {
                return (
                  <Card key={submission.id}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium">
                            {(submission.User.firstName ?? "??").substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-medium">
                            {(submission.User.firstName ?? "") + " " + (submission.User.lastName ?? "")}
                          </h3>
                          <p className="text-sm text-muted-foreground">{submission.User.email}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">En attente de correction</Badge>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Soumis le {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
                          </p>
                          {submission.attachments && (
                            <p className="text-sm text-muted-foreground">
                              {(submission.attachments as any[]).length} pièce{(submission.attachments as any[]).length !== 1 ? "s" : ""} jointe{(submission.attachments as any[]).length !== 1 ? "s" : ""}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button className="w-full" asChild>
                        <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/${assignmentId}/submissions/${submission.id}`}>
                          Noter
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Section Corrigés */}
      <div className="mb-8">
        <div
          className="flex items-center justify-between cursor-pointer select-none mb-2 group"
          onClick={() => toggleSection("graded")}
        >
          <h2 className="text-xl font-bold text-green-700 dark:text-green-400 flex items-center gap-2">
            <span
              className={`transition-transform duration-200 ${openSections.graded ? "rotate-90" : ""}`}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                <path d="M6 8L10 12L14 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            Corrigés
          </h2>
          <span className="text-xs text-muted-foreground bg-green-100 dark:bg-green-900/30 rounded-full px-2 py-1 font-semibold">
            {submissionsGraded.length}
          </span>
        </div>
        {openSections.graded && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {submissionsGraded.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Aucune soumission corrigée</h3>
                </CardContent>
              </Card>
            ) : (
              submissionsGraded.map((submission: any) => (
                <Card key={submission.id}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {(submission.User.firstName ?? "??").substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-medium">
                          {(submission.User.firstName ?? "") + " " + (submission.User.lastName ?? "")}
                        </h3>
                        <p className="text-sm text-muted-foreground">{submission.User.email}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-primary/10">
                          Note: {submission.grade}/20
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Soumis le {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
                        </p>
                        {submission.attachments && (
                          <p className="text-sm text-muted-foreground">
                            {(submission.attachments as any[]).length} pièce{(submission.attachments as any[]).length !== 1 ? "s" : ""} jointe{(submission.attachments as any[]).length !== 1 ? "s" : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" asChild>
                      <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/${assignmentId}/submissions/${submission.id}`}>
                        Modifier la Note
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        )}
      </div>

      {/* Section En Retard */}
      <div className="mb-8">
        <div
          className="flex items-center justify-between cursor-pointer select-none mb-2 group"
          onClick={() => toggleSection("late")}
        >
          <h2 className="text-xl font-bold text-destructive flex items-center gap-2">
            <span
              className={`transition-transform duration-200 ${openSections.late ? "rotate-90" : ""}`}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                <path d="M6 8L10 12L14 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            En Retard
          </h2>
          <span className="text-xs text-muted-foreground bg-destructive/10 rounded-full px-2 py-1 font-semibold">
            {submissionsLate.length}
          </span>
        </div>
        {openSections.late && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {submissionsLate.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Aucune soumission en retard</h3>
                </CardContent>
              </Card>
            ) : (
              submissionsLate.map((submission: any) => (
                <Card key={submission.id}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {(submission.User.firstName ?? "??").substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-medium">
                          {(submission.User.firstName ?? "") + " " + (submission.User.lastName ?? "")}
                        </h3>
                        <p className="text-sm text-muted-foreground">{submission.User.email}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">En retard</Badge>
                        <Badge variant="outline">En attente de correction</Badge>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Soumis le {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
                        </p>
                        {submission.attachments && (
                          <p className="text-sm text-muted-foreground">
                            {(submission.attachments as any[]).length} pièce{(submission.attachments as any[]).length !== 1 ? "s" : ""} jointe{(submission.attachments as any[]).length !== 1 ? "s" : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" asChild>
                      <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}/assignments/${assignmentId}/submissions/${submission.id}`}>
                        Noter
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
      <style jsx>{`
        .animate-fade-in {
          animation: fade-in 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px);}
          to { opacity: 1; transform: translateY(0);}
        }
      `}</style>
    </div>
  );
}
