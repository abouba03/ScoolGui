import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { DashboardLayout } from "@/components/dashboard/layout";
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
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, FileText, Download, Clock } from "lucide-react";
import { gradeSubmission } from "@/lib/actions/assignment";

interface PageProps {
  params: {
    id: string;
    submissionId: string;
  };
}

export default async function AssignmentSubmissionPage({ params }: PageProps) {
  const { id, submissionId } = params;
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get assignment with specific submission
  const assignment = await db.assignment.findUnique({
    where: { id },
    include: {
      classroom: true,
      submissions: {
        where: {
          id: submissionId
        },
        include: {
          student: true
        }
      }
    }
  });
  
  if (!assignment || !assignment.submissions.length) {
    return (
      <DashboardLayout role={user.role} user={user}>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Link href={`/admin/assignments/${id}/submissions`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Soumissions
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-medium mb-2">Soumission Non Trouvée</h3>
            <p className="text-muted-foreground mb-4">La soumission que vous recherchez n'existe pas.</p>
            <Link href={`/admin/assignments/${id}/submissions`}>
              <Button>
                Retour aux Soumissions
              </Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  const submission = assignment.submissions[0];
  const isLate = new Date(submission.submittedAt) > new Date(assignment.dueDate);
  
  return (
    <DashboardLayout role={user.role} user={user}>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <Link href={`/admin/assignments/${id}/submissions`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Soumissions
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Évaluation de la Soumission</h1>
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
                        {submission.student.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium">{submission.student.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {submission.student.email}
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
                      <p className="text-sm whitespace-pre-wrap">{submission.content}</p>
                    </div>
                  </div>
                  
                  {submission.attachments && (submission.attachments as any[]).length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Pièces Jointes</h4>
                      <div className="space-y-2">
                        {(submission.attachments as any[]).map((attachment, index) => (
                          <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-md">
                            <FileText className="h-5 w-5 text-primary" />
                            <div className="flex-grow">
                              <p className="text-sm font-medium">{attachment.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {attachment.type} - {(attachment.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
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
                <form action={gradeSubmission.bind(null, submission.id)} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="grade" className="text-sm font-medium">
                        Note (sur 100)
                      </label>
                      <Input 
                        id="grade"
                        name="grade"
                        type="number"
                        min="0"
                        max="100"
                        defaultValue={submission.grade || ''}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="feedback" className="text-sm font-medium">
                      Commentaires
                    </label>
                    <Textarea
                      id="feedback"
                      name="feedback"
                      rows={8}
                      defaultValue={submission.feedback || ''}
                      placeholder="Donnez un retour détaillé à l'étudiant..."
                    />
                  </div>
                  
                  <Button type="submit" className="w-full">
                    {submission.grade !== null ? 'Mettre à jour la Note' : 'Noter'}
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
                      {assignment.classroom.name}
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
    </DashboardLayout>
  );
}