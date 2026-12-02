import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string; reminderId: string } }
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

  const action = (body as { action?: unknown }).action;
  if (!["seen", "delivered", "completed", "dismissed"].includes(String(action))) {
    return NextResponse.json({ error: "Action de rappel invalide." }, { status: 400 });
  }

  const reminder = await prisma.mentorReminder.findFirst({
    where: {
      id: params.reminderId,
      userId: access.user!.id,
      classroomId: params.id,
    },
    select: { id: true },
  });
  if (!reminder) {
    return NextResponse.json({ error: "Rappel introuvable." }, { status: 404 });
  }

  const now = new Date();
  const data = action === "seen"
    ? { seenAt: now }
    : action === "delivered"
      ? { deliveredAt: now }
      : action === "completed"
        ? { completedAt: now }
        : { dismissedAt: now };

  const updated = await prisma.mentorReminder.update({
    where: { id: reminder.id },
    data,
    select: { id: true, seenAt: true, deliveredAt: true, completedAt: true, dismissedAt: true },
  });
  return NextResponse.json({ reminder: updated });
}
