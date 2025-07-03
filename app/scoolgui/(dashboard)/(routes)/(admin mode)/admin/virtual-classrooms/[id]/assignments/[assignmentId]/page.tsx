import { prisma } from "@/lib/db";
import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  CalendarClock,
  FileText,
  Users,
  ExternalLink
} from "lucide-react";

interface PageProps {
  params: {
    id: string;
    assignmentId: string;
  };
}

export default async function AssignmentDetailPage({ params }: PageProps) {
  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  const assignment = await prisma.assignment.findUnique({
    where: { id: params.assignmentId },
    include: {
      VirtualClassroom: true,
      AssignmentSubmission: true,
    },
  });

  if (!assignment) return notFound();

  const isExpired = new Date(assignment.dueDate) < new Date();
  const submissionCount = assignment.AssignmentSubmission.length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Détails du Devoir</h1>
          <p className="text-muted-foreground">Informations sur le devoir sélectionné</p>
        </div>
        <Link href={`/scoolgui/admin/virtual-classrooms/${params.id}`}>
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la classe
          </Button>
        </Link>
      </div>

      {/* Assignment Details */}
      <Card className="shadow-md border border-border rounded-xl">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">{assignment.title}</CardTitle>
          <CardDescription>
            Classe concernée : <strong>{assignment.VirtualClassroom.name}</strong>
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="text-muted-foreground whitespace-pre-wrap">{assignment.description}</div>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4" />
              <span>
                Date limite :{" "}
                <strong>
                  {new Date(assignment.dueDate).toLocaleDateString()}{" "}
                  à {new Date(assignment.dueDate).toLocaleTimeString()}
                </strong>
              </span>
              {isExpired && <Badge variant="destructive">Expiré</Badge>}
            </div>

            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>
                Nombre de soumissions : <strong>{submissionCount}</strong>
              </span>
            </div>

            {assignment.attachments && (
              <div className="flex items-center gap-2 mt-2 text-sm">
                <FileText className="h-4 w-4 text-blue-500" />
                <Link
                  href={assignment.attachments}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  Voir le fichier joint
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button variant="outline" asChild>
            <Link
              href={`/scoolgui/admin/virtual-classrooms/${params.id}/assignments/${assignment.id}/edit`}
            >
              Modifier
            </Link>
          </Button>

          {/* Redirection vers la page des soumissions */}
          <Button asChild>
            <Link
              href={`/scoolgui/admin/virtual-classrooms/${params.id}/assignments/${assignment.id}/submissions`}
            >
              Voir les Devoirs Rendus
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
