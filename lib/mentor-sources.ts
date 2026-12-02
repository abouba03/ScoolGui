import { prisma } from "@/lib/db";

export interface MentorSource {
  id: string;
  type: "cours" | "exercice" | "devoir" | "challenge";
  title: string;
  href: string;
  excerpt: string;
  subjectId?: string;
}

function extractText(value: unknown): string {
  if (typeof value === "string") {
    return value
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;|&#160;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();
  }
  if (Array.isArray(value)) return value.map(extractText).filter(Boolean).join(" ");
  if (typeof value === "object" && value !== null) {
    return Object.entries(value)
      .filter(([key]) => !/^(id|url|href|src|videoUrl|type|position|order|color)$/i.test(key))
      .map(([, item]) => extractText(item))
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

export async function getMentorSources(classroomId: string) {
  const [courses, exercises, assignments, challenges] = await Promise.all([
    prisma.virtualCourse.findMany({
      where: { classroomId, isPublished: true },
      orderBy: { order: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        content: true,
        chapters: {
          orderBy: { position: "asc" },
          select: { id: true, title: true, description: true, slideContent: true },
        },
      },
    }),
    prisma.virtualClassroomExercise.findMany({
      where: { classroomId },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, description: true, instructions: true },
    }),
    prisma.assignment.findMany({
      where: { classroomId },
      orderBy: { dueDate: "asc" },
      select: { id: true, title: true, description: true, dueDate: true },
    }),
    prisma.challenge.findMany({
      where: { classroomId },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, description: true, expiresAt: true },
    }),
  ]);

  const base = `/classes-virtuelles/${classroomId}`;
  const sources: MentorSource[] = [];

  for (const course of courses) {
    sources.push({
      id: `cours:${course.id}`,
      type: "cours",
      title: course.title,
      href: `${base}/courses/${course.id}`,
      subjectId: course.id,
      excerpt: [
        course.description,
        extractText(course.content),
        ...course.chapters.map((chapter) => `${chapter.title}: ${chapter.description ?? ""}`),
      ].filter(Boolean).join("\n").slice(0, 8000),
    });

    for (const chapter of course.chapters) {
      sources.push({
        id: `chapitre:${chapter.id}`,
        type: "cours",
        title: `${course.title} — ${chapter.title}`,
        href: `${base}/courses/${course.id}`,
        excerpt: [chapter.description, extractText(chapter.slideContent)]
          .filter(Boolean)
          .join("\n")
          .slice(0, 8000),
        subjectId: course.id,
      });
    }
  }

  sources.push(
    ...exercises.map((exercise) => ({
      id: `exercice:${exercise.id}`,
      type: "exercice" as const,
      title: exercise.title,
      href: `${base}/exercices/${exercise.id}`,
      excerpt: [exercise.description, exercise.instructions].filter(Boolean).join("\n").slice(0, 2000),
    })),
    ...assignments.map((assignment) => ({
      id: `devoir:${assignment.id}`,
      type: "devoir" as const,
      title: assignment.title,
      href: `${base}/assignments/${assignment.id}`,
      excerpt: `Échéance: ${assignment.dueDate.toISOString()}\n${assignment.description}`.slice(0, 2000),
    })),
    ...challenges.map((challenge) => ({
      id: `challenge:${challenge.id}`,
      type: "challenge" as const,
      title: challenge.title,
      href: `${base}/challenges/${challenge.id}`,
      excerpt: `Échéance: ${challenge.expiresAt?.toISOString() ?? "aucune"}\n${challenge.description}`.slice(0, 2000),
    }))
  );

  return sources;
}

export function isMentorSource(value: unknown): value is MentorSource {
  if (typeof value !== "object" || value === null) return false;
  const source = value as Record<string, unknown>;
  return (
    typeof source.id === "string" &&
    typeof source.type === "string" &&
    typeof source.title === "string" &&
    typeof source.href === "string" &&
    typeof source.excerpt === "string"
  );
}
