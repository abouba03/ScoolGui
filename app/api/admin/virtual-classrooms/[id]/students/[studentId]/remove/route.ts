import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function POST(
  req: Request,
  { params }: { params: { id: string; studentId: string } }
) {
  try {
    const { id: classroomId, studentId } = params;

    // Trouver l'enrollment à supprimer
    const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
      where: {
        studentId,
        classroomId,
      },
    });

    if (!enrollment) {
      return new Response("Inscription non trouvée", { status: 404 });
    }

    // Supprimer l'enrollment
    await prisma.virtualClassroomEnrollment.delete({
      where: { id: enrollment.id },
    });

    revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}/students`);

    return new Response("Étudiant retiré avec succès", { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la suppression:", error);
    return new Response("Erreur interne", { status: 500 });
  }
}