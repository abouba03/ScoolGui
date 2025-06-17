import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function getUserFullContext(userId: string, classId: string) {
  // 1. Profil utilisateur
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      dateOfBirth: true,
      city: true,
      school: true,
      academicLevel: true,
      image: true,
      role: true,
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
  const quizResults = await prisma.userQuizResult.findMany({
    where: { userId },
    select: {
      quiz: { select: { title: true } },
      score: true,
      maxScore: true,
      createAt: true,
    },
    orderBy: { createAt: "desc" },
    take: 5,
  });

  return {
    user,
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
