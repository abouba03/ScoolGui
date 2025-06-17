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
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, FileText, Clock, Filter } from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
  searchParams: {
    status?: 'all' | 'graded' | 'pending' | 'late';
  };
}

export default async function AssignmentSubmissionsPage({ params, searchParams }: PageProps) {
  const { id } = params;
  const status = searchParams.status || 'all';
  
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get assignment with submissions
  const assignment = await db.assignment.findUnique({
    where: { id },
    include: {
      classroom: true,
      submissions: {
        include: {
          student: true
        },
        orderBy: {
          submittedAt: 'desc'
        }
      }
    }
  });
  
  if (!assignment) {
    return (
      <DashboardLayout role={user.role} user={user}>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Link href="/admin/assignments">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour aux Devoirs
              </Button>
            </Link>
          </div>
          
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <h3 className="text-xl font-medium mb-2">Devoir Non Trouvé</h3>
            <p className="text-muted-foreground mb-4">Le devoir que vous recherchez n'existe pas.</p>
            <Link href="/admin/assignments">
              <Button>
                Retour aux Devoirs
              </Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  // Filter submissions based on status
  const filteredSubmissions = assignment.submissions.filter(submission => {
    const isLate = new Date(submission.submittedAt) > new Date(assignment.dueDate);
    
    switch (status) {
      case 'graded':
        return submission.grade !== null;
      case 'pending':
        return submission.grade === null && !isLate;
      case 'late':
        return isLate;
      default:
        return true;
    }
  });
  
  // Get counts for each status
  const counts = {
    all: assignment.submissions.length,
    graded: assignment.submissions.filter(s => s.grade !== null).length,
    pending: assignment.submissions.filter(s => s.grade === null && new Date(s.submittedAt) <= new Date(assignment.dueDate)).length,
    late: assignment.submissions.filter(s => new Date(s.submittedAt) > new Date(assignment.dueDate)).length
  };
  
  return (
    <DashboardLayout role={user.role} user={user}>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <Link href="/admin/assignments">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Soumissions du Devoir</h1>
              <p className="text-muted-foreground">
                Gérez et notez les soumissions des étudiants
              </p>
            </div>
          </div>
        </div>
        
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5 text-primary" />
              <Badge>
                {assignment.submissions.length} soumission{assignment.submissions.length !== 1 ? 's' : ''}
              </Badge>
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
          <CardContent>
            <div className="flex items-center gap-2 mb-4">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filtrer par statut:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/admin/assignments/${id}/submissions`}>
                <Button 
                  variant={status === 'all' ? "default" : "outline"} 
                  size="sm"
                >
                  Tous ({counts.all})
                </Button>
              </Link>
              <Link href={`/admin/assignments/${id}/submissions?status=graded`}>
                <Button 
                  variant={status === 'graded' ? "default" : "outline"} 
                  size="sm"
                >
                  Corrigés ({counts.graded})
                </Button>
              </Link>
              <Link href={`/admin/assignments/${id}/submissions?status=pending`}>
                <Button 
                  variant={status === 'pending' ? "default" : "outline"} 
                  size="sm"
                >
                  En Attente ({counts.pending})
                </Button>
              </Link>
              <Link href={`/admin/assignments/${id}/submissions?status=late`}>
                <Button 
                  variant={status === 'late' ? "default" : "outline"} 
                  size="sm"
                >
                  En Retard ({counts.late})
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubmissions.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucune Soumission</h3>
                <p className="text-muted-foreground">
                  {status === 'all' 
                    ? "Aucun étudiant n'a encore soumis ce devoir."
                    : "Aucune soumission ne correspond à ce filtre."}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredSubmissions.map((submission) => {
              const isLate = new Date(submission.submittedAt) > new Date(assignment.dueDate);
              
              return (
                <Card key={submission.id}>
                  <CardHeader>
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
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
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
                      
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Soumis le {new Date(submission.submittedAt).toLocaleDateString()} à {new Date(submission.submittedAt).toLocaleTimeString()}
                        </p>
                        
                        {submission.attachments && (
                          <p className="text-sm text-muted-foreground">
                            {(submission.attachments as any[]).length} pièce{(submission.attachments as any[]).length !== 1 ? 's' : ''} jointe{(submission.attachments as any[]).length !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" asChild>
                      <Link href={`/admin/assignments/${id}/submissions/${submission.id}`}>
                        {submission.grade !== null ? 'Modifier la Note' : 'Noter'}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}