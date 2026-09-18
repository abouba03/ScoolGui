import { prisma } from "@/lib/db";
import type { NotificationItem } from "@/app/classes-virtuelles/[id]/_components/notification-center";

const kindByType: Record<string, NotificationItem["kind"]> = {
  course: "info",
  exercise: "info",
  assignment: "warning",
  challenge: "success",
  message: "info",
};

function formatRelativeTime(date: Date) {
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.round(diffMs / 60000);
  if (diffMinutes < 1) return "À l'instant";
  if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  const diffDays = Math.round(diffHours / 24);
  return `Il y a ${diffDays}j`;
}

interface CreateNotificationInput {
  classroomId: string;
  type: "course" | "exercise" | "assignment" | "challenge" | "message";
  title: string;
  description: string;
  link: string;
  entityId?: string;
}

// Creates a single classroom-wide notification; read state is tracked per user via NotificationRead
export async function createClassroomNotification(input: CreateNotificationInput) {
  return prisma.notification.create({
    data: {
      classroomId: input.classroomId,
      type: input.type,
      title: input.title,
      description: input.description,
      link: input.link,
      entityId: input.entityId,
    },
  });
}

export async function getClassroomNotificationsForUser(
  classroomId: string,
  userId: string,
  limit = 15
): Promise<NotificationItem[]> {
  const notifications = await prisma.notification.findMany({
    where: { classroomId },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      reads: { where: { userId }, select: { id: true } },
    },
  });

  return notifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    description: notification.description,
    time: formatRelativeTime(notification.createdAt),
    read: notification.reads.length > 0,
    kind: kindByType[notification.type] ?? "info",
    link: notification.link,
  }));
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  await prisma.notificationRead.upsert({
    where: { notificationId_userId: { notificationId, userId } },
    update: {},
    create: { notificationId, userId },
  });
}

export async function markAllNotificationsAsRead(classroomId: string, userId: string) {
  const notifications = await prisma.notification.findMany({
    where: { classroomId },
    select: { id: true },
  });

  await prisma.$transaction(
    notifications.map((n) =>
      prisma.notificationRead.upsert({
        where: { notificationId_userId: { notificationId: n.id, userId } },
        update: {},
        create: { notificationId: n.id, userId },
      })
    )
  );
}
