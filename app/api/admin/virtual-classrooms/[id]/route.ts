import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const classroomId = params.id;

  // Récupérer les détails de la classe virtuelle
  const classroom = await prisma.virtualClassroom.findUnique({
    where: { id: classroomId },
    include: {
      Announcement: true,
      Assignment: true,
      User: true,
      VirtualClassroomEnrollment: {
        include: {
          User: true,
        },
      },
    },
  });

  if (!classroom) {
    return new Response("Classe virtuelle non trouvée", { status: 404 });
  }

  return new Response(JSON.stringify(classroom), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const classroomId = params.id;
  const { name, description, level, price, imageUrl } = await req.json();

  // Mettre à jour les détails de la classe virtuelle
  const updatedClassroom = await prisma.virtualClassroom.update({
    where: { id: classroomId },
    data: {
      name,
      description,
      level,
      price,
      imageUrl,
      updatedAt: new Date(),
    },
  });

  revalidatePath(`/scoolgui/admin/virtual-classrooms/${classroomId}`);

  return new Response(JSON.stringify(updatedClassroom), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const classroomId = params.id;

  // Supprimer la classe virtuelle
  await prisma.virtualClassroom.delete({
    where: { id: classroomId },
  });

  revalidatePath("/scoolgui/admin/virtual-classrooms");

  return new Response("Classe virtuelle supprimée", { status: 204 });
}