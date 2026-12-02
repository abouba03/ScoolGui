import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";

function getWeekStart(date: Date) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  return start;
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string; planId: string; taskId: string } }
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
  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as { completed?: unknown }).completed !== "boolean"
  ) {
    return NextResponse.json({ error: "État de la tâche invalide." }, { status: 400 });
  }

  const task = await prisma.studyPlanTask.findFirst({
    where: {
      id: params.taskId,
      planId: params.planId,
      plan: { userId: access.user!.id, classroomId: params.id },
    },
    select: { id: true, planId: true, plan: { select: { startDate: true } } },
  });
  if (!task) {
    return NextResponse.json({ error: "Tâche introuvable." }, { status: 404 });
  }
  if (task.plan.startDate < getWeekStart(new Date())) {
    return NextResponse.json(
      { error: "Cette semaine est terminée. Son plan est désormais en lecture seule." },
      { status: 409 }
    );
  }

  const completed = (body as { completed: boolean }).completed;
  const updatedTask = await prisma.studyPlanTask.update({
    where: { id: task.id },
    data: { completedAt: completed ? new Date() : null },
    select: { id: true, completedAt: true },
  });
  await prisma.studyPlan.update({
    where: { id: task.planId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({ task: updatedTask });
}
