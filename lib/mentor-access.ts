import { getCurrentUser } from "@/lib/utils/auth";
import { prisma } from "@/lib/db";

export async function getMentorAccess(classroomId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, classroom: null, authorized: false };
  }

  const classroom = await prisma.virtualClassroom.findUnique({
    where: { id: classroomId },
    select: { id: true, name: true, level: true, description: true },
  });
  if (!classroom) {
    return { user, classroom: null, authorized: false };
  }

  if (user.role === "ADMIN") {
    return { user, classroom, authorized: true };
  }

  const [teacher, enrollment] = await Promise.all([
    prisma.virtualClassroomTeacher.findUnique({
      where: {
        classroomId_teacherId: { classroomId, teacherId: user.id },
      },
      select: { id: true },
    }),
    prisma.virtualClassroomEnrollment.findFirst({
      where: {
        classroomId,
        studentId: user.id,
        status: "ACTIVE",
        OR: [{ endDate: null }, { endDate: { gt: new Date() } }],
      },
      select: { id: true },
    }),
  ]);

  return {
    user,
    classroom,
    authorized: Boolean(teacher || enrollment),
  };
}

export function mentorAccessError(
  user: unknown,
  classroom: unknown
) {
  if (!user) {
    return { error: "Connectez-vous pour utiliser le Mentor IA.", status: 401 };
  }
  if (!classroom) {
    return { error: "Classe virtuelle introuvable.", status: 404 };
  }
  return { error: "Vous n’avez pas accès au Mentor IA de cette classe.", status: 403 };
}
