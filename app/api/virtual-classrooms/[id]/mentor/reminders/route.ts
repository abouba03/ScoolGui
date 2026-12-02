import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const reminders = await prisma.mentorReminder.findMany({
    where: {
      userId: access.user!.id,
      classroomId: params.id,
      completedAt: null,
      dismissedAt: null,
    },
    orderBy: { remindAt: "asc" },
    take: 30,
    select: {
      id: true,
      title: true,
      description: true,
      remindAt: true,
      link: true,
      seenAt: true,
      deliveredAt: true,
      studyPlanTaskId: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ reminders });
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const value = body as { title?: unknown; description?: unknown; remindAt?: unknown; taskId?: unknown };
  if (typeof value.title !== "string" || !value.title.trim()) {
    return NextResponse.json({ error: "Donnez un titre au rappel." }, { status: 400 });
  }
  if (value.title.trim().length > 120) {
    return NextResponse.json({ error: "Le titre est limité à 120 caractères." }, { status: 400 });
  }
  if (typeof value.remindAt !== "string") {
    return NextResponse.json({ error: "Choisissez une date et une heure." }, { status: 400 });
  }

  const remindAt = new Date(value.remindAt);
  const now = new Date();
  if (!Number.isFinite(remindAt.getTime()) || remindAt <= now) {
    return NextResponse.json({ error: "Le rappel doit être programmé dans le futur." }, { status: 400 });
  }
  if (remindAt.getTime() > now.getTime() + 366 * 24 * 60 * 60 * 1000) {
    return NextResponse.json({ error: "Un rappel ne peut pas être programmé à plus d’un an." }, { status: 400 });
  }

  if (value.description !== undefined && (
    typeof value.description !== "string" || value.description.length > 500
  )) {
    return NextResponse.json({ error: "La note est limitée à 500 caractères." }, { status: 400 });
  }

  let task: { id: string; resourceHref: string | null; title: string } | null = null;
  if (value.taskId !== undefined) {
    if (typeof value.taskId !== "string") {
      return NextResponse.json({ error: "Tâche associée invalide." }, { status: 400 });
    }
    task = await prisma.studyPlanTask.findFirst({
      where: {
        id: value.taskId,
        plan: { userId: access.user!.id, classroomId: params.id },
      },
      select: { id: true, resourceHref: true, title: true },
    });
    if (!task) {
      return NextResponse.json({ error: "La tâche associée est introuvable." }, { status: 404 });
    }
  }

  const reminder = await prisma.mentorReminder.create({
    data: {
      userId: access.user!.id,
      classroomId: params.id,
      studyPlanTaskId: task?.id ?? null,
      title: value.title.trim(),
      description: typeof value.description === "string" ? value.description.trim() || null : null,
      remindAt,
      link: task?.resourceHref ?? `/classes-virtuelles/${params.id}/mentor/plan`,
    },
    select: {
      id: true,
      title: true,
      description: true,
      remindAt: true,
      link: true,
      seenAt: true,
      deliveredAt: true,
      studyPlanTaskId: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ reminder }, { status: 201 });
}
