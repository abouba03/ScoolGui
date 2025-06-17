import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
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
import Link from "next/link";
import { Plus, FileText, Clock, Users, School } from "lucide-react";

export default async function AdminAssignmentsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  
  // Get all assignments with their classrooms and submission counts
  const assignments = await prisma.assignment.findMany({
    include: {
      VirtualClassroom: true,
      AssignmentSubmission: true
    }
  });
  
  return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Gestion des Devoirs</h1>
            <p className="text-muted-foreground">
              Gérez les devoirs et évaluations de toutes les classes
            </p>
          </div>
          <Link href="/scoolgui/admin/assignments/create">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Créer un Devoir
            </Button>
          </Link>
        </div>
        
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
            <School className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun Devoir</h3>
            <p className="text-muted-foreground mb-4">Commencez par créer votre premier devoir</p>
            <Link href="/scoolgui/admin/assignments/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Créer un Devoir
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.map((assignment) => {
              const isOverdue = new Date(assignment.dueDate) < new Date();
              const submissionCount = assignment.AssignmentSubmission.length;
              
              return (
                <Card key={assignment.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <Badge variant={isOverdue ? "destructive" : "default"}>
                        {isOverdue ? "En retard" : "En cours"}
                      </Badge>
                    </div>
                    <CardTitle className="line-clamp-1">{assignment.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {assignment.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>Classe: {assignment.VirtualClassroom?.name ?? 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>
                          Date limite: {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium">{submissionCount}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {submissionCount === 0 ? 'Aucune soumission' : 
                           submissionCount === 1 ? '1 soumission' : 
                           `${submissionCount} soumissions`}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t pt-4">
                    <div className="flex gap-2 w-full">
                      <Button variant="outline" className="flex-1" asChild>
                        <Link href={`/scoolgui/admin/assignments/${assignment.id}/edit`}>
                          Modifier
                        </Link>
                      </Button>
                      <Button className="flex-1" asChild>
                        <Link href={`/scoolgui/admin/assignments/${assignment.id}/submissions`}>
                          Voir les Soumissions
                        </Link>
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
  );
}