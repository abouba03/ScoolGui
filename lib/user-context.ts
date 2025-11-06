import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function getUserFullContext(userId: string, classId: string) {
  // 1. Profil utilisateur
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      // Note: do not read academicLevel from the user here — use the virtualClassroom level instead
      image: true,
    },
  });

  // 2. Challenges
  const challenges = await prisma.challenge.findMany({
    where: { classroomId: classId },
    select: {
      id: true,
      title: true,
      description: true,
      reward: true,
    },
  });

  // 3. Attempts séparément
  const attempts = await prisma.challengeAttempt.findMany({
    where: {
      userId,
      challengeId: { in: challenges.map(c => c.id) }
    },
    select: {
      challengeId: true,
      score: true,
    }
  });

  // Associer les attempts aux challenges
  const challengesWithScores = challenges.map(challenge => {
    const attempt = attempts.find(a => a.challengeId === challenge.id);
    return {
      ...challenge,
      userScore: attempt?.score ?? null
    };
  });

  // 4. Cours virtuels
  const virtualCourses = await prisma.virtualCourse.findMany({
    where: { classroomId: classId },
    select: {
      id: true,
      title: true,
      description: true,
      chapters: {
        select: {
          id: true,
          title: true,
          description: true,
          position: true,
        },
        orderBy: { position: "asc" }
      }
    }
  });

  // 5. Devoirs
  const assignments = await prisma.assignment.findMany({
    where: { classroomId: classId },
    select: {
      id: true,
      title: true,
      description: true,
      dueDate: true,
      AssignmentSubmission: {
        where: { studentId: userId },
        select: {
          id: true,
          grade: true,
          feedback: true,
          submittedAt: true,
        }
      }
    }
  });

  // 6. Quiz
  // Pour être strict : nous n'extrayons ici que les résultats de quiz liés à cette classe virtuelle.
  // Implémentation prudente : chercher les quizzes dont le courseId correspond aux virtualCourses retournés.
  const virtualCourseIds = virtualCourses.map(vc => vc.id)
  const quizResults = virtualCourseIds.length
    ? await prisma.userQuizResult.findMany({
        where: { userId, quiz: { courseId: { in: virtualCourseIds } } },
        select: { quiz: { select: { title: true } }, score: true, maxScore: true, createAt: true },
        orderBy: { createAt: 'desc' },
        take: 5,
      })
    : []
  ;

  // 7. Récupérer le niveau de la classe virtuelle et l'injecter comme 'academicLevel'
  const classroom = classId
    ? await prisma.virtualClassroom.findUnique({ where: { id: classId }, select: { level: true, name: true } })
    : null
  ;

  const userProfile = {
    ...(user || { id: userId }),
    academicLevel: classroom?.level ?? null,
  }

  // 8. Vérifier l'inscription de l'utilisateur dans cette classe virtuelle (si besoin)
  let enrollment = null
  if (classId) {
    enrollment = await prisma.virtualClassroomEnrollment.findFirst({
      where: { studentId: userId, classroomId: classId },
      select: { id: true, paymentStatus: true, isActive: true, enrollmentDate: true, completionPercent: true }
    })
  }

  return {
    user: userProfile,
    virtualClassroom: classId ? { id: classId, name: classroom?.name ?? null, level: classroom?.level ?? null } : null,
    enrolled: !!enrollment,
    enrollment,
    virtualCourses,
    challenges: challengesWithScores,
    assignments: assignments.map(a => ({
      ...a,
      submitted: a.AssignmentSubmission.length > 0,
      grade: a.AssignmentSubmission[0]?.grade ?? null,
      feedback: a.AssignmentSubmission[0]?.feedback ?? null,
      submittedAt: a.AssignmentSubmission[0]?.submittedAt ?? null,
    })),
    quizResults,
  };
}
