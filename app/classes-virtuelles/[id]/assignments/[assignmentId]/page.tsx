import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Calendar, FileText, Upload, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CloudinaryUpload } from "@/components/cloudinary-upload";
import { useState } from "react";
import { submitAssignment } from "@/lib/actions/assignment";
import FileUpload from "./_components/file-upload";
import EditorField from "./_components/editor-field";
import QuillViewer from "@/components/QuillViewer";
import sanitizeHtml from "sanitize-html";

interface PageProps {
  params: {
    id: string;
    assignmentId: string;
  };
}

// Server action pour la soumission
async function submitAssignmentAction(formData: FormData) {
  "use server";
  const assignmentId = formData.get("assignmentId") as string;
  await submitAssignment(assignmentId, formData);
}

export default async function AssignmentDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const { id, assignmentId } = resolvedParams;
  const user = await getCurrentUser();
  if (!user) redirect('/unauthorized');

  // Vérifie l'inscription de l'utilisateur à la classe
  const enrollment = await prisma.virtualClassroomEnrollment.findUnique({
    where: { studentId: user.id }
  });
  if (!enrollment || enrollment.classroomId !== id) {
    redirect('/classes-virtuelles');
  }

  // Récupère le devoir et la soumission éventuelle de l'élève
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      AssignmentSubmission: {
        where: { studentId: user.id }
      }
    }
  });

  if (!assignment || assignment.classroomId !== id) {
    redirect(`/classes-virtuelles/${id}/assignments`);
  }

  const submission = assignment.AssignmentSubmission[0];
  const isSubmitted = !!submission;
  const isLate = new Date(assignment.dueDate) < new Date() && !isSubmitted;
  const isGraded = submission?.grade !== null && submission?.grade !== undefined;

  // Gestion des pièces jointes du devoir
  let assignmentAttachments: any[] = [];
  if (assignment.attachments) {
    try {
      assignmentAttachments = Array.isArray(assignment.attachments)
        ? assignment.attachments
        : JSON.parse(assignment.attachments);
    } catch {
      assignmentAttachments = [assignment.attachments];
    }
  }

  // Gestion des pièces jointes de la soumission
  let submissionAttachments: any[] = [];
  if (submission?.attachments) {
    try {
      submissionAttachments = Array.isArray(submission.attachments)
        ? submission.attachments
        : (typeof submission.attachments === "string"
            ? JSON.parse(submission.attachments)
            : [submission.attachments]);
    } catch {
      submissionAttachments = [submission.attachments];
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Background gradient & overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/20 to-accent/10 dark:from-primary/20 dark:via-secondary/30 dark:to-background/10 transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent dark:from-secondary/20 opacity-60" />
      </div>
      <div className="relative z-10 p-4 sm:p-8 max-w-7xl mx-auto">
        <div className="flex items-center mb-8">
          <Link href={`/classes-virtuelles/${id}/assignments`}>
            <Button
              variant="outline"
              size="sm"
              className="bg-white/70 dark:bg-background/70 backdrop-blur-md border-none shadow hover:shadow-md hover:bg-primary/10 dark:hover:bg-secondary/20 transition"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux Devoirs
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-8">
            <Card
              className="shadow-xl bg-white/80 dark:bg-background/80 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31,38,135,0.10)" }}
            >
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Devoir</span>
                </div>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <CardTitle className="text-2xl font-bold text-primary dark:text-white">{assignment.title}</CardTitle>
                  <div className="flex gap-2">
                    {isSubmitted && (
                      <Badge className="bg-green-500 text-white flex items-center gap-1 shadow">
                        <CheckCircle className="h-4 w-4" /> Soumis
                      </Badge>
                    )}
                    {!isSubmitted && isLate && (
                      <Badge variant="destructive" className="flex items-center gap-1 shadow">
                        <XCircle className="h-4 w-4" /> En retard
                      </Badge>
                    )}
                    {!isSubmitted && !isLate && (
                      <Badge variant="outline" className="flex items-center gap-1 bg-primary/10 text-primary border-none shadow">
                        À rendre
                      </Badge>
                    )}
                    {isGraded && (
                      <Badge variant="outline" className="bg-primary/10 border-none shadow">
                        Note: {submission.grade}/100
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Date limite: <span className="font-semibold text-primary dark:text-secondary">{new Date(assignment.dueDate).toLocaleDateString()} à {new Date(assignment.dueDate).toLocaleTimeString()}</span>
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose dark:prose-invert max-w-none text-base text-muted-foreground dark:text-gray-300">
                  <p>{assignment.description}</p>
                </div>
                {assignmentAttachments.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-medium mb-3">Pièces Jointes</h3>
                    <div className="space-y-2">
                      {assignmentAttachments.map((attachment, index) =>
                        typeof attachment === "string" ? (
                          <div key={index} className="flex items-center gap-2 p-3 bg-muted/60 dark:bg-zinc-900/60 rounded-lg shadow-sm">
                            <FileText className="h-5 w-5 text-primary" />
                            <div className="flex-grow">
                              <p className="text-sm font-medium">Fichier joint</p>
                              <a
                                href={attachment}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline text-xs"
                              >
                                Télécharger
                              </a>
                            </div>
                          </div>
                        ) : (
                          <div key={index} className="flex items-center gap-2 p-3 bg-muted/60 dark:bg-zinc-900/60 rounded-lg shadow-sm">
                            <FileText className="h-5 w-5 text-primary" />
                            <div className="flex-grow">
                              <p className="text-sm font-medium">{attachment.name || "Fichier joint"}</p>
                              <p className="text-xs text-muted-foreground">
                                {attachment.type || ""} {attachment.size ? `- ${(attachment.size / 1024).toFixed(1)} KB` : ""}
                              </p>
                              {attachment.url && (
                                <a
                                  href={attachment.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary underline text-xs"
                                >
                                  Télécharger
                                </a>
                              )}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card
              className="shadow-xl bg-white/80 dark:bg-background/80 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31,38,135,0.10)" }}
            >
              <CardHeader>
                <CardTitle className="text-lg font-bold text-primary dark:text-white">{isSubmitted ? 'Votre Soumission' : 'Soumettre le Devoir'}</CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300">
                  {isSubmitted
                    ? 'Votre soumission a été reçue.'
                    : isLate
                      ? 'Ce devoir est en retard, mais vous pouvez encore le soumettre.'
                      : 'Soumettez votre travail pour ce devoir.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isSubmitted ? (
                  <div className="space-y-4">
                    <div className="bg-muted/40 p-4 rounded-md">
                      {(() => {
                        const sanitized = sanitizeHtml(submission.content || "", {
                          allowedAttributes: { '*': ['class', 'data-*'] },
                        });

                        return (
                          <QuillViewer html={sanitized} className="prose dark:prose-invert" />
                        );
                      })()}
                    </div>
                    {submissionAttachments.length > 0 && (
                      <div>
                        <h3 className="text-sm font-medium mb-2">Vos Pièces Jointes</h3>
                        <div className="space-y-2">
                          {submissionAttachments.map((attachment, index) =>
                            typeof attachment === "string" ? (
                              <div key={index} className="flex items-center gap-2 p-3 bg-muted/60 dark:bg-zinc-900/60 rounded-lg shadow-sm">
                                <FileText className="h-5 w-5 text-primary" />
                                <div className="flex-grow">
                                  <p className="text-sm font-medium">Fichier joint</p>
                                  <a
                                    href={attachment}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary underline text-xs"
                                  >
                                    Télécharger
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <div key={index} className="flex items-center gap-2 p-3 bg-muted/60 dark:bg-zinc-900/60 rounded-lg shadow-sm">
                                <FileText className="h-5 w-5 text-primary" />
                                <div className="flex-grow">
                                  <p className="text-sm font-medium">{attachment.name || "Fichier joint"}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {attachment.type || ""} {attachment.size ? `- ${(attachment.size / 1024).toFixed(1)} KB` : ""}
                                  </p>
                                  {attachment.url && (
                                    <a
                                      href={attachment.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-primary underline text-xs"
                                    >
                                      Télécharger
                                    </a>
                                  )}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Soumis le {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <form action={submitAssignmentAction}>
                    <input type="hidden" name="assignmentId" value={assignmentId} />
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label htmlFor="content" className="block text-sm font-medium">
                          Votre Réponse
                        </label>
                        <EditorField />
                      </div>
                      <FileUpload resetTrigger={0} />
                    </div>
                    <div className="mt-6 flex justify-end">
                      <Button
                        type="submit"
                        className="bg-gradient-to-r from-primary/90 to-green-800 text-white font-bold shadow-md hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl transition-all duration-200"
                      >
                        Soumettre le Devoir
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            {isGraded && (
              <Card
                className="shadow-xl bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
                style={{ boxShadow: "0 8px 32px 0 rgba(31,38,135,0.10)" }}
              >
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-primary dark:text-white">Retour de l'Enseignant</CardTitle>
                  <CardDescription className="text-base text-muted-foreground dark:text-gray-300">
                    Commentaires de votre enseignant sur ce devoir
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary dark:text-secondary">{submission.grade}</span>
                      </div>
                      <div>
                        <p className="font-medium">Votre Note</p>
                        <p className="text-sm text-muted-foreground">Sur 20 points</p>
                      </div>
                    </div>
                    <div className="bg-muted/40 p-4 rounded-md">
                      <p className="text-sm">{submission.feedback || "Aucun commentaire détaillé fourni."}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Colonne latérale */}
          <div className="lg:col-span-1 space-y-8">
            <Card
              className="shadow-xl bg-white/80 dark:bg-background/80 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20"
              style={{ boxShadow: "0 8px 32px 0 rgba(31,38,135,0.10)" }}
            >
              <CardHeader>
                <CardTitle className="text-lg font-bold text-primary dark:text-white">Détails du Devoir</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">Date Limite</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(assignment.dueDate).toLocaleDateString()} à {new Date(assignment.dueDate).toLocaleTimeString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Statut</p>
                    <div className="flex gap-2 mt-1">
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
                        <Badge variant="outline" className="bg-primary/10 shadow">
                          Noté
                        </Badge>
                      )}
                    </div>
                  </div>
                  {isSubmitted && (
                    <div>
                      <p className="text-sm font-medium">Date de Soumission</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
                      </p>
                    </div>
                  )}
                  {isGraded && (
                    <div>
                      <p className="text-sm font-medium">Note</p>
                      <p className="text-sm font-medium">{submission.grade}/100</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card
              className="shadow-xl bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 border-none rounded-2xl backdrop-blur-md ring-1 ring-primary/10 dark:ring-secondary/20 mt-6"
              style={{ boxShadow: "0 8px 32px 0 rgba(31,38,135,0.10)" }}
            >
              <CardHeader>
                <CardTitle className="text-lg font-bold text-primary dark:text-white">Mentor IA</CardTitle>
                <CardDescription className="text-base text-muted-foreground dark:text-gray-300">
                  Obtenez de l'aide pour ce devoir
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-gradient-to-r from-primary/90 to-green-800 text-white font-bold shadow-md hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl transition-all duration-200" asChild>
                  <Link href={`/classes-virtuelles/${enrollment.classroomId}/mentor`}>
                    Demander de l'Aide au Mentor IA
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}