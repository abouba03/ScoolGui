import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";
import { getMentorSources } from "@/lib/mentor-sources";
import callDeepSeek from "@/lib/deepseek-api";

type PlanTaskDraft = {
  dayOffset: number;
  type: "cours" | "exercice" | "devoir" | "challenge" | "revision";
  title: string;
  instructions: string;
  minutes: number;
  resourceId: string | null;
};

const taskTypes = new Set(["cours", "exercice", "devoir", "challenge", "revision"]);

function extractModelText(result: Awaited<ReturnType<typeof callDeepSeek>>) {
  const parsed = result.parsed as {
    choices?: Array<{ message?: { content?: string }; text?: string }>;
  } | null;
  return parsed?.choices?.[0]?.message?.content ?? parsed?.choices?.[0]?.text ?? result.raw ?? "";
}

function getWeekStart(date: Date) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  return start;
}

function getWeekDates(weekStart: Date) {
  return Array.from({ length: 7 }, (_, dayOffset) => {
    const date = new Date(weekStart);
    date.setUTCDate(date.getUTCDate() + dayOffset);
    return date.toISOString().slice(0, 10);
  });
}

function parsePlan(text: string): { title: string; summary: string; tasks: PlanTaskDraft[] } | null {
  const normalized = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = normalized.indexOf("{");
  const end = normalized.lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  try {
    const parsed: unknown = JSON.parse(normalized.slice(start, end + 1));
    if (typeof parsed !== "object" || parsed === null) return null;
    const value = parsed as Record<string, unknown>;
    if (
      typeof value.title !== "string" ||
      typeof value.summary !== "string" ||
      !Array.isArray(value.tasks)
    ) return null;

    const tasks = value.tasks.filter((item): item is Record<string, unknown> => (
      typeof item === "object" && item !== null && !Array.isArray(item)
    )).map((item) => ({
      dayOffset: Number(item.dayOffset),
      type: typeof item.type === "string" && taskTypes.has(item.type)
        ? item.type as PlanTaskDraft["type"]
        : "revision",
      title: typeof item.title === "string" ? item.title.trim() : "",
      instructions: typeof item.instructions === "string" ? item.instructions.trim() : "",
      minutes: Number(item.minutes),
      resourceId: typeof item.resourceId === "string" ? item.resourceId : null,
    })).filter((task) =>
      Number.isInteger(task.dayOffset) &&
      task.dayOffset >= 0 &&
      task.dayOffset <= 6 &&
      task.title.length > 0 &&
      task.title.length <= 120 &&
      task.instructions.length > 0 &&
      task.instructions.length <= 800 &&
      Number.isInteger(task.minutes) &&
      task.minutes >= 5 &&
      task.minutes <= 90
    );

    const days = new Set(tasks.map((task) => task.dayOffset));
    if (tasks.length < 7 || days.size < 7 || tasks.length > 21) return null;

    return {
      title: value.title.trim().slice(0, 120) || "Mon plan de progression",
      summary: value.summary.trim().slice(0, 1000),
      tasks,
    };
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const [plans, allSources] = await Promise.all([
    prisma.studyPlan.findMany({
      where: { userId: access.user!.id, classroomId: params.id },
      orderBy: { createdAt: "desc" },
      include: {
        tasks: { orderBy: [{ dayOffset: "asc" }, { position: "asc" }] },
      },
    }),
    getMentorSources(params.id),
  ]);
  const subjects = allSources
    .filter((source) => source.id.startsWith("cours:"))
    .map((source) => ({
      id: source.id.slice("cours:".length),
      title: source.title,
    }));
  return NextResponse.json({ plans, subjects });
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const cronSecret = process.env.CRON_SECRET;
  const isCronRequest = Boolean(
    cronSecret && request.headers.get("authorization") === `Bearer ${cronSecret}`
  );
  let body: unknown = {};
  if (isCronRequest) {
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Requête cron invalide." }, { status: 400 });
    }
  }

  type PlanAccess = {
    user: { id: string; clerkId: string | null } | null;
    classroom: { id: string; name: string; level: string; description: string } | null;
    authorized: boolean;
  };
  let access: PlanAccess;
  if (isCronRequest) {
    const userId = typeof body === "object" && body !== null && "userId" in body
      ? (body as { userId?: unknown }).userId
      : null;
    if (typeof userId !== "string") {
      return NextResponse.json({ error: "Élève du plan hebdomadaire manquant." }, { status: 400 });
    }
    const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
      where: {
        studentId: userId,
        classroomId: params.id,
        status: "ACTIVE",
        isActive: true,
        OR: [{ endDate: null }, { endDate: { gt: new Date() } }],
      },
      select: { id: true },
    });
    const [user, classroom] = enrollment
      ? await Promise.all([
          prisma.user.findUnique({ where: { id: userId }, select: { id: true, clerkId: true } }),
          prisma.virtualClassroom.findUnique({
            where: { id: params.id },
            select: { id: true, name: true, level: true, description: true },
          }),
        ])
      : [null, null];
    access = {
      user,
      classroom,
      authorized: Boolean(enrollment && user?.clerkId && classroom),
    };
  } else {
    access = await getMentorAccess(params.id);
  }
  if (!access.authorized || !access.classroom) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  try {
    if (!isCronRequest) {
      try {
        body = await request.json();
      } catch {
        body = {};
      }
    }
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Options de plan invalides." }, { status: 400 });
    }
    const selectedCourseId = (body as { courseId?: unknown }).courseId;
    if (selectedCourseId !== undefined && selectedCourseId !== null && typeof selectedCourseId !== "string") {
      return NextResponse.json({ error: "La matière sélectionnée est invalide." }, { status: 400 });
    }

    const weekStart = getWeekStart(new Date());
    const nextWeekStart = new Date(weekStart);
    nextWeekStart.setUTCDate(nextWeekStart.getUTCDate() + 7);
    const currentWeekPlan = await prisma.studyPlan.findFirst({
      where: {
        userId: access.user!.id,
        classroomId: params.id,
        startDate: { gte: weekStart, lt: nextWeekStart },
      },
      select: { id: true, title: true },
    });
    if (currentWeekPlan) {
      return NextResponse.json(
        { error: "Un plan existe déjà pour cette semaine, du lundi au dimanche.", planId: currentWeekPlan.id },
        { status: 409 }
      );
    }

    const [allSources, courseProgress, quizAttempts, assignments, submissions, exerciseStatuses, challengeProgress, challengeAttempts, previousPlan] = await Promise.all([
      getMentorSources(params.id),
      prisma.courseProgress.findMany({
        where: { userId: access.user!.id, VirtualCourse: { classroomId: params.id } },
        select: { courseId: true, progress: true, completed: true },
      }),
      prisma.virtualCourseQuizAttempt.findMany({
        where: { userId: access.user!.id, chapter: { VirtualCourse: { classroomId: params.id } } },
        orderBy: { createdAt: "desc" },
        select: { chapterId: true, percentage: true, completedAt: true, createdAt: true },
      }),
      prisma.assignment.findMany({
        where: { classroomId: params.id },
        select: { id: true, title: true, dueDate: true, description: true },
        orderBy: { dueDate: "asc" },
      }),
      prisma.assignmentSubmission.findMany({
        where: {
          studentId: access.user!.id,
          Assignment: { classroomId: params.id },
        },
        select: { assignmentId: true, submittedAt: true, grade: true },
      }),
      prisma.exerciseStatus.findMany({
        where: { userId: access.user!.id, VirtualClassroomExercise: { classroomId: params.id } },
        select: { exerciseId: true, resolved: true, resolvedAt: true },
      }),
      prisma.challengeUserProgress.findMany({
        where: { userId: access.user!.id },
        select: { challengeId: true, progress: true, completed: true },
      }),
      prisma.challengeAttempt.findMany({
        where: { userId: access.user!.id, challenge: { classroomId: params.id } },
        orderBy: { createdAt: "desc" },
        select: { challengeId: true, score: true, createdAt: true },
      }),
      prisma.studyPlan.findFirst({
        where: {
          userId: access.user!.id,
          classroomId: params.id,
          startDate: { lt: weekStart },
        },
        orderBy: { startDate: "desc" },
        select: {
          tasks: { select: { resourceId: true, completedAt: true } },
        },
      }),
    ]);
    const subjects = allSources
      .filter((source) => source.id.startsWith("cours:"))
      .map((source) => ({
        id: source.id.slice("cours:".length),
        title: source.title,
      }));
    const selectedSubject = selectedCourseId
      ? subjects.find((subject) => subject.id === selectedCourseId)
      : undefined;
    if (selectedCourseId && !selectedSubject) {
      return NextResponse.json({ error: "Cette matière n’est pas disponible dans la classe." }, { status: 400 });
    }
    const planSources = selectedSubject
      ? allSources.filter((source) => source.type !== "cours" || source.subjectId === selectedSubject.id)
      : allSources;

    const progressByCourse = new Map(
      courseProgress.map((item) => [item.courseId, item])
    );
    const completedLessonIds = new Set(
      previousPlan?.tasks
        .filter((task) => task.completedAt && task.resourceId?.startsWith("chapitre:"))
        .map((task) => task.resourceId!.slice("chapitre:".length)) ?? []
    );
    const curriculumSubjects = selectedSubject ? [selectedSubject] : subjects;
    const curriculum = curriculumSubjects.map((subject) => {
      const progress = progressByCourse.get(subject.id);
      const progressObject = typeof progress?.progress === "object" && progress.progress !== null && !Array.isArray(progress.progress)
        ? progress.progress as Record<string, unknown>
        : {};
      const lessons = allSources
        .filter((source) => source.id.startsWith("chapitre:") && source.subjectId === subject.id)
        .map((source) => {
          const chapterId = source.id.slice("chapitre:".length);
          const completed = Boolean(progressObject[chapterId]) || completedLessonIds.has(chapterId);
          return { id: source.id, title: source.title, completed };
        });
      return {
        course: subject.title,
        lessons: lessons.filter((lesson) => !lesson.completed),
        completedLessons: lessons.filter((lesson) => lesson.completed).map((lesson) => ({ id: lesson.id, title: lesson.title })),
        orderedLessons: lessons.map(({ id, title, completed }) => ({ id, title, completed })),
      };
    });
    const orderedLessonPositions = new Map<string, { courseId: string; position: number; completed: boolean }>();
    curriculum.forEach((course, courseIndex) => {
      course.orderedLessons.forEach((lesson, position) => {
        orderedLessonPositions.set(lesson.id, {
          courseId: curriculumSubjects[courseIndex].id,
          position,
          completed: lesson.completed,
        });
      });
    });
    const completedAssignmentIds = new Set(submissions.map((item) => item.assignmentId));
    const quizAttemptsByLesson = new Map<string, typeof quizAttempts>();
    quizAttempts.forEach((attempt) => {
      const attempts = quizAttemptsByLesson.get(attempt.chapterId) ?? [];
      attempts.push(attempt);
      quizAttemptsByLesson.set(attempt.chapterId, attempts);
    });
    const exerciseStatusById = new Map(exerciseStatuses.map((status) => [status.exerciseId, status]));
    const challengeProgressById = new Map(challengeProgress.map((status) => [status.challengeId, status]));
    const challengeAttemptsById = new Map<string, typeof challengeAttempts>();
    challengeAttempts.forEach((attempt) => {
      const attempts = challengeAttemptsById.get(attempt.challengeId) ?? [];
      attempts.push(attempt);
      challengeAttemptsById.set(attempt.challengeId, attempts);
    });
    const weekDates = getWeekDates(weekStart);
    const context = {
      week: {
        startsMonday: weekDates[0],
        endsSunday: weekDates[6],
        datesByDayOffset: weekDates,
      },
      classroom: {
        name: access.classroom.name,
        level: access.classroom.level,
        description: access.classroom.description,
      },
      courseProgress: allSources
        .filter((source) => source.id.startsWith("cours:"))
        .filter((source) => !selectedSubject || source.id === `cours:${selectedSubject.id}`)
        .map((source) => {
          const courseId = source.id.slice("cours:".length);
          const progress = progressByCourse.get(courseId);
          const progressObject = typeof progress?.progress === "object" && progress.progress !== null && !Array.isArray(progress.progress)
            ? progress.progress as Record<string, unknown>
            : {};
          const lessons = allSources.filter(
            (lesson) => lesson.id.startsWith("chapitre:") && lesson.subjectId === courseId
          );
          return {
            course: source.title,
            completedLessons: lessons.filter((lesson) => Boolean(progressObject[lesson.id.slice("chapitre:".length)])).map((lesson) => lesson.title),
            lessonsWithQuizActivity: lessons.flatMap((lesson) => {
              const lessonId = lesson.id.slice("chapitre:".length);
              const attempts = quizAttemptsByLesson.get(lessonId) ?? [];
              return attempts.length > 0 ? [{
                lesson: lesson.title,
                attempts: attempts.length,
                bestPercentage: Math.max(...attempts.map((attempt) => attempt.percentage)),
                lastAttemptAt: attempts[0].createdAt.toISOString(),
              }] : [];
            }),
            completed: progress?.completed ?? false,
          };
        }),
      assignments: assignments.map((assignment) => {
        const submission = submissions.find((item) => item.assignmentId === assignment.id);
        return {
          title: assignment.title,
          dueDate: assignment.dueDate.toISOString(),
          submitted: completedAssignmentIds.has(assignment.id),
          submittedAt: submission?.submittedAt.toISOString() ?? null,
          grade: submission?.grade ?? null,
        };
      }),
      exercises: allSources
        .filter((source) => source.id.startsWith("exercice:"))
        .map((source) => {
          const exerciseId = source.id.slice("exercice:".length);
          const status = exerciseStatusById.get(exerciseId);
          return { title: source.title, resolved: status?.resolved ?? false, resolvedAt: status?.resolvedAt?.toISOString() ?? null };
        }),
      challenges: allSources
        .filter((source) => source.id.startsWith("challenge:"))
        .map((source) => {
          const challengeId = source.id.slice("challenge:".length);
          const progress = challengeProgressById.get(challengeId);
          const attempts = challengeAttemptsById.get(challengeId) ?? [];
          return {
            title: source.title,
            completed: progress?.completed ?? false,
            progress: progress?.progress ?? 0,
            attempts: attempts.length,
            bestScore: attempts.length ? Math.max(...attempts.map((attempt) => attempt.score)) : null,
          };
        }),
      selectedSubject: selectedSubject?.title ?? null,
      availableSubjects: subjects.map(({ title }) => title),
      curriculum,
      resources: planSources.map(({ id, type, title, excerpt }) => ({
        id,
        type,
        title,
        excerpt: excerpt.slice(0, 500),
      })),
      today: new Date().toISOString().slice(0, 10),
    };

    const prompt = `Tu es un conseiller pédagogique. Crée un plan d’étude personnalisé et équilibré sur 7 jours pour cet élève.

  SEMAINE EXACTE
  Le plan commence le lundi ${weekDates[0]} et se termine le dimanche ${weekDates[6]}. dayOffset 0 correspond au lundi ${weekDates[0]}, dayOffset 6 au dimanche ${weekDates[6]}. Respecte cet ordre.

DONNÉES DE LA CLASSE ET DE L’ÉLÈVE
${JSON.stringify(context)}

RÈGLES
- Crée au moins une tâche pour chacun des jours 0 à 6, entre 7 et 21 tâches au total.
- Organise la semaine pour un apprentissage efficace : commence par rappeler les acquis, alterne explications et pratique active, puis prévois des révisions espacées et une vérification des acquis.
- Prévois chaque semaine au moins une séance de cours liée à une leçon non terminée pour l’étudier et une séance de révision liée à une leçon déjà acquise pour la revoir. Si aucune leçon n’est encore acquise, programme une révision différée des notions étudiées plus tôt dans la semaine, sans répéter leur resourceId.
- Suis les leçons restantes de curriculum dans l’ordre fourni pour chaque matière. Ne programme pas une leçon acquise en séance de cours, ne répète jamais le même ID de cours ou de leçon dans ce plan, et ne reviens pas à une leçon antérieure après être passé à la suivante dans cette matière. Une séance de révision peut revoir une leçon acquise, une seule fois.
- Une tâche non terminée du plan précédent peut être reprise uniquement si elle est encore nécessaire à la progression; ne la compte pas comme un nouvel apprentissage.
- Chaque tâche doit préciser quoi faire, comment le faire et où travailler : donne des étapes concrètes, une méthode ou un résultat à vérifier, et utilise le titre de la ressource liée quand un resourceId existe.
- Matière ciblée : ${selectedSubject?.title ?? "toutes les matières de la classe"}.
- Si toutes les matières sont ciblées, répartis les séances de façon équilibrée entre les matières disponibles (${subjects.map((subject) => subject.title).join(", ") || "aucun cours publié"}). N’organise pas toute la semaine autour d’un seul chapitre ou d’une seule matière. Quand le nombre de matières est inférieur ou égal à 7, prévois au moins une séance pour chacune.
- Si une matière précise est ciblée, concentre toutes les séances sur celle-ci et ses leçons. N’intègre pas de cours ou de leçons d’autres matières.
- Pour chaque matière ciblée, prévois au moins une tâche de cours liée à son ID de cours ou de leçon dans resourceId; garde le titre de la matière visible dans le titre ou les instructions de la tâche.
- Varie les tâches : cours, exercices, devoirs à rendre en priorité, challenges si disponibles, révision et rappel actif.
- Tiens compte du niveau, de la progression observée et des devoirs dont la date d’échéance approche.
- Vérifie les états d’activité : ne repropose pas un exercice déjà résolu, un challenge déjà terminé ou un devoir déjà rendu. Un challenge tenté mais non terminé n’est pas terminé : propose-le en reprise uniquement si son score ou sa progression le justifie.
- Utilise les résultats des quiz pour cibler les leçons fragiles; ne refais pas systématiquement une leçon déjà validée ou bien maîtrisée. Une activité absente des statuts fournis doit être considérée comme inconnue, pas comme terminée.
- Ne déclare jamais qu’un travail est terminé si les données ne l’indiquent pas.
- Ne crée aucun titre de ressource, devoir, exercice ou cours. Un resourceId doit être exactement un ID du catalogue.
- Quand aucun exercice ou devoir précis n’est disponible pour l’objectif, formule une tâche générique (ex. « Faire 3 exercices » / « Avancer sur un devoir ») et mets resourceId à null.
- Les tâches sans ressource précise restent réalisables; leurs liens de liste seront ajoutés par l’application selon leur type.
- Durée de chaque tâche : entier entre 5 et 90 minutes. Instructions concrètes, courtes et adaptées à l’élève.
- Retourne uniquement du JSON valide : {"title":"...","summary":"...","tasks":[{"dayOffset":0,"type":"cours|exercice|devoir|challenge|revision","title":"...","instructions":"...","minutes":25,"resourceId":"ID exact ou null"}]}.
- Aucune URL et aucun markdown dans les champs JSON.`;

    const result = await callDeepSeek(prompt, { timeoutMs: 20000 });
    const draft = parsePlan(extractModelText(result));
    if (!draft) {
      return NextResponse.json(
        { error: "Le plan généré n’a pas pu être vérifié. Réessayez dans un instant." },
        { status: 502 }
      );
    }

    const sourcesById = new Map(planSources.map((source) => [source.id, source]));
    const hasUncompletedLessons = Array.from(orderedLessonPositions.values()).some((lesson) => !lesson.completed);
    const completedLessonResourceIds = new Set(
      Array.from(orderedLessonPositions.entries())
        .filter(([, lesson]) => lesson.completed)
        .map(([resourceId]) => resourceId)
    );
    const studyTasks = draft.tasks.filter((task) =>
      task.type === "cours" && task.resourceId &&
      (task.resourceId.startsWith("chapitre:") || (!hasUncompletedLessons && task.resourceId.startsWith("cours:")))
    );
    const hasStudySession = studyTasks.length > 0;
    const firstStudyDayOffset = Math.min(...studyTasks.map((task) => task.dayOffset));
    const hasRevisionSession = draft.tasks.some((task) =>
      task.type === "revision" && (
        (completedLessonResourceIds.size > 0 && task.resourceId && completedLessonResourceIds.has(task.resourceId)) ||
        (completedLessonResourceIds.size === 0 && !task.resourceId && task.dayOffset > firstStudyDayOffset)
      )
    );
    if (!hasStudySession || !hasRevisionSession) {
      return NextResponse.json(
        { error: "Le plan doit contenir une leçon à étudier et une séance de révision adaptée à votre progression." },
        { status: 502 }
      );
    }

    const seenLessonResourceIds = new Set<string>();
    const lastLessonPositionByCourse = new Map<string, number>();
    const chronologicallyOrderedTasks = draft.tasks
      .map((task, index) => ({ task, index }))
      .sort((a, b) => a.task.dayOffset - b.task.dayOffset || a.index - b.index);
    for (const { task } of chronologicallyOrderedTasks) {
      if (!task.resourceId || (!task.resourceId.startsWith("cours:") && !task.resourceId.startsWith("chapitre:"))) continue;
      if (seenLessonResourceIds.has(task.resourceId)) {
        return NextResponse.json(
          { error: "Le plan généré répétait une même leçon. Réessayez pour obtenir une progression sans doublon." },
          { status: 502 }
        );
      }
      seenLessonResourceIds.add(task.resourceId);
      if (!task.resourceId.startsWith("chapitre:")) continue;
      const lessonPosition = orderedLessonPositions.get(task.resourceId);
      if (!lessonPosition) {
        return NextResponse.json({ error: "Le plan contient une leçon indisponible." }, { status: 502 });
      }
      if (task.type === "revision") {
        if (!lessonPosition.completed) {
          return NextResponse.json(
            { error: "Une révision liée doit concerner une leçon déjà acquise." },
            { status: 502 }
          );
        }
        continue;
      }
      if (task.type !== "cours" || lessonPosition.completed) {
        return NextResponse.json(
          { error: "Une nouvelle séance de cours doit porter sur une leçon non terminée." },
          { status: 502 }
        );
      }
      const previousPosition = lastLessonPositionByCourse.get(lessonPosition.courseId);
      if (previousPosition !== undefined && lessonPosition.position < previousPosition) {
        return NextResponse.json(
          { error: "Le plan ne respecte pas l’ordre des leçons de la classe. Réessayez." },
          { status: 502 }
        );
      }
      lastLessonPositionByCourse.set(lessonPosition.courseId, lessonPosition.position);
    }
    const requiredSubjects = selectedSubject ? [selectedSubject] : subjects;
    const representedSubjectIds = new Set(
      draft.tasks
        .map((task) => task.resourceId ? sourcesById.get(task.resourceId)?.subjectId : undefined)
        .filter((subjectId): subjectId is string => Boolean(subjectId))
    );
    if (
      requiredSubjects.length <= draft.tasks.length &&
      requiredSubjects.some((subject) => !representedSubjectIds.has(subject.id))
    ) {
      return NextResponse.json(
        { error: "Le plan n’a pas couvert toutes les matières demandées. Réessayez ou choisissez une matière précise." },
        { status: 502 }
      );
    }

    const tasks = draft.tasks.map((task, position) => {
      const source = task.resourceId ? sourcesById.get(task.resourceId) : undefined;
      const typeMatchesSource =
        source?.type === task.type ||
        ((task.type === "cours" || task.type === "revision") && source?.type === "cours");
      const verifiedSource = typeMatchesSource ? source : undefined;
      const genericListHref = {
        exercice: `/classes-virtuelles/${params.id}/exercices`,
        devoir: `/classes-virtuelles/${params.id}/assignments`,
        challenge: `/classes-virtuelles/${params.id}/challenges`,
      }[task.type as "exercice" | "devoir" | "challenge"];

      return {
        dayOffset: task.dayOffset,
        position: position + 1,
        type: task.type,
        title: task.title,
        instructions: task.instructions,
        minutes: task.minutes,
        resourceId: verifiedSource?.id ?? null,
        resourceTitle: verifiedSource?.title ?? null,
        resourceHref: verifiedSource?.href ?? genericListHref ?? null,
      };
    });

    const plan = await prisma.studyPlan.create({
      data: {
        userId: access.user!.id,
        classroomId: params.id,
        title: draft.title,
        summary: draft.summary || "Un programme progressif sur 7 jours, adapté aux ressources et échéances de la classe.",
        startDate: weekStart,
        tasks: { create: tasks },
      },
      include: {
        tasks: { orderBy: [{ dayOffset: "asc" }, { position: "asc" }] },
      },
    });

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    console.error("Study plan generation failed:", error);
    return NextResponse.json(
      { error: "Impossible de générer le plan pour le moment. Réessayez plus tard." },
      { status: 502 }
    );
  }
}
