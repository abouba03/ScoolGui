//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(admin mode)\admin\virtual-classrooms\[id]\assignments\[id]\submissions\page.tsx
import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";
import AssignmentSubmissionsClient from "./_components/AssignmentSubmissionsClient";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface PageProps {
  params: {
    id: string;
    assignmentId: string;
  };
  searchParams?: {
    status?: "all" | "graded" | "pending" | "late";
  };
}

export default async function AssignmentSubmissionsPage({ params }: PageProps) {
  const { id, assignmentId } = params;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) return null;

  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      VirtualClassroom: true,
      AssignmentSubmission: {
        include: { User: true },
        orderBy: { submittedAt: "desc" },
      },
    },
  });

  if (!assignment) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link href={`/scoolgui/admin/virtual-classrooms/${id}/assignments`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux Devoirs
            </Button>
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg border border-dashed">
          <h3 className="text-xl font-medium mb-2">Devoir Non Trouvé</h3>
          <p className="text-muted-foreground mb-4">Le devoir que vous recherchez n'existe pas.</p>
          <Link href={`/scoolgui/admin/virtual-classrooms/${id}/assignments`}>
            <Button>Retour aux Devoirs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AssignmentSubmissionsClient
      assignment={JSON.parse(JSON.stringify(assignment))}
      classroomId={id}
      assignmentId={assignmentId}
    />
  );
}
