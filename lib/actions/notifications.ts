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
  const [notifications, reminders] = await Promise.all([
    prisma.notification.findMany({
      where: { classroomId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        reads: { where: { userId }, select: { id: true } },
      },
    }),
    prisma.mentorReminder.findMany({
      where: {
        classroomId,
        userId,
        completedAt: null,
        dismissedAt: null,
      },
      orderBy: [{ seenAt: "asc" }, { remindAt: "asc" }],
      take: 10,
      select: {
        id: true,
        title: true,
        description: true,
        remindAt: true,
        link: true,
        seenAt: true,
      },
    }),
  ]);

  const classroomItems = notifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    description: notification.description,
    time: formatRelativeTime(notification.createdAt),
    read: notification.reads.length > 0,
    kind: kindByType[notification.type] ?? "info",
    link: notification.link,
  }));

  const reminderItems: NotificationItem[] = reminders.map((reminder) => {
    const differenceMinutes = Math.round((reminder.remindAt.getTime() - Date.now()) / 60000);
    const time = differenceMinutes < 0
      ? "À faire maintenant"
      : differenceMinutes < 60
        ? `Dans ${Math.max(1, differenceMinutes)} min`
        : differenceMinutes < 24 * 60
          ? `Dans ${Math.floor(differenceMinutes / 60)} h`
          : reminder.remindAt.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });

    return {
      id: `mentor-reminder-${reminder.id}`,
      reminderId: reminder.id,
      title: reminder.title,
      description: reminder.description ?? "Rappel de votre plan d’étude.",
      time,
      read: Boolean(reminder.seenAt),
      kind: "warning",
      link: reminder.link,
    };
  });

  return [...reminderItems, ...classroomItems].slice(0, limit + reminderItems.length);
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

  await prisma.mentorReminder.updateMany({
    where: { classroomId, userId, seenAt: null },
    data: { seenAt: new Date() },
  });
}
