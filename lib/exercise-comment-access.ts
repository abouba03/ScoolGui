import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";

export async function getExerciseCommentAccess(
  classroomId: string,
  exerciseId: string
) {
  const user = await getCurrentUser();
  if (!user) return { user: null, exercise: null, authorized: false };

  const exercise = await prisma.virtualClassroomExercise.findFirst({
    where: { id: exerciseId, classroomId },
    select: { id: true },
  });
  if (!exercise) return { user, exercise: null, authorized: false };

  if (user.role === "ADMIN") {
    return { user, exercise, authorized: true };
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
    exercise,
    authorized: Boolean(teacher || enrollment),
  };
}
