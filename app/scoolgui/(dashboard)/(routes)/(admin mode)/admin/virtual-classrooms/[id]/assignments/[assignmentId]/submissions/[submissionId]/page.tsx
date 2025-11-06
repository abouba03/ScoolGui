import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { ArrowLeft, FileText, Download, Clock } from "lucide-react";
import { gradeSubmission } from "@/lib/actions/assignment";
import { prisma } from "@/lib/db";
import sanitizeHtml from "sanitize-html";
import QuillViewer from "@/components/QuillViewer";

interface PageProps {
  params: {
    id: string;
    assignmentId: string;
    submissionId: string;
  };
}

export default async function AssignmentSubmissionPage({ params }: PageProps) {
  const { id, assignmentId, submissionId } = params;
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get assignment with specific submission
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      VirtualClassroom: true,
      AssignmentSubmission: {
        where: {
          id: submissionId
        },
        include: {
          User: true
        }
      }
    }
  });

  if (!assignment || !assignment.AssignmentSubmission.length) {
    return (
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Link href={`/scoolgui/admin/virtual-classrooms/${id}/assignments/${assignmentId}/submissions`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Soumissions
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-medium mb-2">Soumission Non Trouvée</h3>
            <p className="text-muted-foreground mb-4">La soumission que vous recherchez n'existe pas.</p>
            <Link href={`/scoolgui/admin/virtual-classrooms/${id}/assignments/${assignmentId}/submissions`}>
              <Button>
                Retour aux Soumissions
              </Button>
            </Link>
          </div>
        </div>
    );
  }

  const submission = assignment.AssignmentSubmission[0];
  const isLate = new Date(submission.submittedAt) > new Date(assignment.dueDate);

  // Gestion des pièces jointes de la soumission
  let submissionAttachments: any[] = [];
  if (submission.attachments) {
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
      <div className="p-6">
        <div className="mb-6">
            <Link href={`/scoolgui/admin/virtual-classrooms/${id}/assignments/${assignmentId}/submissions`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Soumissions
              </Button>
            </Link>
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">Correction de la Soumission</h1>
              <p className="text-muted-foreground">
                Évaluez et notez la soumission de l'étudiant
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {(submission.User.firstName ?? "").substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium">
                        {(submission.User.firstName ?? "") + " " + (submission.User.lastName ?? "")}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {submission.User.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isLate && (
                      <Badge variant="destructive">En retard</Badge>
                    )}
                    {submission.grade !== null ? (
                      <Badge variant="outline" className="bg-primary/10">
                        Note: {submission.grade}/100
                      </Badge>
                    ) : (
                      <Badge variant="outline">En attente de correction</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Contenu de la Soumission</h4>
                    <div className="bg-muted/40 p-4 rounded-md">
                      {/* Affichage HTML propre du contenu via QuillViewer (sanitisation adaptée) */}
                      {(() => {
                        const sanitized = sanitizeHtml(submission.content || "", {
                          allowedAttributes: {
                            // autoriser class et les data-* (ex: ql-formula data-value)
                            '*': ['class', 'data-*'],
                          },
                        });

                        return (
                          <QuillViewer
                            html={sanitized}
                            className="prose dark:prose-invert text-base leading-relaxed"
                          />
                        );
                      })()}
                    </div>
                  </div>
                  
                  {submissionAttachments.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Pièces Jointes</h4>
                      <div className="space-y-2">
                        {submissionAttachments.map((attachment, index) =>
                          typeof attachment === "string" ? (
                            <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-md">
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
                            <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-md">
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
                </div>
              </CardContent>
              <CardFooter className="text-sm text-muted-foreground">
                Soumis le {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Évaluation</CardTitle>
                <CardDescription>
                  Notez le travail de l'étudiant et fournissez des commentaires détaillés
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form action={gradeSubmission.bind(null, submission.id)} className="space-y-8">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-2">
                      <label htmlFor="grade" className="block text-base font-semibold text-primary dark:text-secondary mb-1">
                        Note <span className="text-xs text-muted-foreground">(sur 20)</span>
                      </label>
                      <div className="relative flex items-center">
                        <Input
                          id="grade"
                          name="grade"
                          type="number"
                          min="0"
                          max="20"
                          step="0.5"
                          defaultValue={submission.grade ?? ""}
                          required
                          className="w-full h-14 text-3xl font-bold rounded-xl border-2 border-primary/30 dark:border-secondary/30 shadow focus:ring-2 focus:ring-primary/40 dark:focus:ring-secondary/40 transition bg-white dark:bg-[#18181b] dark:text-white px-6"
                          style={{ maxWidth: 180 }}
                        />
                        <span className="absolute right-4 text-lg font-bold text-primary/60 dark:text-secondary/70">/ 20</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="feedback" className="block text-base font-semibold text-primary dark:text-secondary mb-1">
                      Commentaires
                    </label>
                    <Textarea
                      id="feedback"
                      name="feedback"
                      rows={6}
                      defaultValue={submission.feedback || ''}
                      placeholder="Donnez un retour détaillé à l'étudiant..."
                      className="rounded-xl border-2 border-primary/20 dark:border-secondary/20 shadow focus:ring-2 focus:ring-primary/30 dark:focus:ring-secondary/30 transition bg-white dark:bg-[#18181b] dark:text-white"
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-primary/90 to-green-800 text-white shadow-lg hover:from-primary hover:to-secondary hover:scale-105 hover:shadow-xl transition-all duration-200"
                  >
                    {submission.grade !== null && submission.grade !== undefined
                      ? 'Mettre à jour la Note'
                      : 'Noter'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
          
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Détails du Devoir</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium mb-1">{assignment.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {assignment.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>
                      Date limite: {new Date(assignment.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-1">Classe</h4>
                    <p className="text-sm text-muted-foreground">
                      {assignment.VirtualClassroom.name}
                    </p>
                  </div>
                  
                  {isLate && (
                    <div className="p-3 bg-destructive/10 rounded-md">
                      <p className="text-sm text-destructive">
                        Cette soumission a été faite après la date limite
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
  );
}