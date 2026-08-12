import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { ClasseNavbar } from "./_components/classe-navbar";
import { VirtualClassSidebar } from "./_components/classe-sidebar";
import { MobileClassroomAppShell } from "./_components/mobile-app-shell";
import type { NotificationItem } from "./_components/notification-center";
import prisma from "@/lib/prisma";

async function getClassroomNotifications(classroomId: string, userId: string): Promise<NotificationItem[]> {
  const [upcomingAssignments, exerciseCount, courseCount, courseProgressCount, challengeCount] = await Promise.all([
    prisma.assignment.findMany({
      where: {
        classroomId,
        dueDate: { gte: new Date() },
      },
      orderBy: { dueDate: "asc" },
      take: 2,
      select: { id: true, title: true, dueDate: true },
    }),
    prisma.virtualClassroomExercise.count({ where: { classroomId } }),
    prisma.virtualCourse.count({ where: { classroomId } }),
    prisma.courseProgress.count({
      where: {
        userId,
        VirtualCourse: { classroomId },
      },
    }),
    prisma.challenge.count({ where: { classroomId } }),
  ]);

  const notifications: NotificationItem[] = [];

  upcomingAssignments.forEach((assignment, index) => {
    const diffDays = Math.ceil((assignment.dueDate.getTime() - Date.now()) / 86400000);
    const timeLabel = diffDays <= 0 ? "Aujourd'hui" : diffDays === 1 ? "Demain" : `Dans ${diffDays} jours`;

    notifications.push({
      id: `assignment-${assignment.id}`,
      title: index === 0 ? "Dévoir à venir" : "Rappel de devoir",
      description: `Le devoir “${assignment.title}” est prévu pour ${timeLabel}.`,
      time: timeLabel,
      read: false,
      kind: index === 0 ? "warning" : "info",
    });
  });

  if (exerciseCount > 0) {
    notifications.push({
      id: "exercises-ready",
      title: "Exercices disponibles",
      description: `${exerciseCount} exercice${exerciseCount > 1 ? "s" : ""} sont prêts à être tenté${exerciseCount > 1 ? "s" : ""}.`,
      time: "Aujourd'hui",
      read: false,
      kind: "info",
    });
  }

  if (courseCount > 0) {
    const remainingCourses = Math.max(courseCount - courseProgressCount, 0);
    if (remainingCourses > 0) {
      notifications.push({
        id: "courses-progress",
        title: "Progression des cours",
        description: `${remainingCourses} cours restant${remainingCourses > 1 ? "s" : ""} à compléter pour avancer dans la classe.`,
        time: "Cette semaine",
        read: false,
        kind: "success",
      });
    }
  }

  if (challengeCount > 0) {
    notifications.push({
      id: "challenges-live",
      title: "Défis actifs",
      description: `${challengeCount} défi${challengeCount > 1 ? "s" : ""} est${challengeCount > 1 ? "nt" : ""} actuellement actif${challengeCount > 1 ? "s" : ""} dans votre classe.`,
      time: "Maintenant",
      read: false,
      kind: "success",
    });
  }

  if (notifications.length === 0) {
    notifications.push({
      id: "classroom-ready",
      title: "Votre classe est prête",
      description: "Commencez un cours ou un exercice pour lancer votre progression.",
      time: "À l'instant",
      read: false,
      kind: "info",
    });
  }

  return notifications.slice(0, 4);
}

const ClasseLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) => {
  const { userId } = await auth();

  if (!userId) {
    return redirect("/");
  }

  const resolvedParams = await params;

  const [classroomInfo, notifications] = await Promise.all([
    prisma.virtualClassroom.findUnique({
      where: { id: resolvedParams.id },
      select: { name: true },
    }),
    getClassroomNotifications(resolvedParams.id, userId),
  ]);

  let classroomName = "Classe virtuelle";
  if (classroomInfo?.name) classroomName = classroomInfo.name;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.09),_transparent_30%),radial-gradient(circle_at_right,_rgba(168,85,247,0.08),_transparent_28%),linear-gradient(to_bottom,_#f8fafc,_#f1f5f9)] dark:bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.14),_transparent_30%),radial-gradient(circle_at_right,_rgba(168,85,247,0.12),_transparent_28%),linear-gradient(to_bottom,_#020617,_#111827)]">
      <div className="fixed inset-x-0 top-0 z-40 w-full h-16">
        <ClasseNavbar classroomId={resolvedParams.id} classroomName={classroomName} notifications={notifications} />
      </div>

      <div className="fixed inset-y-0 left-0 z-50 hidden h-full w-[17rem] md:flex">
        <VirtualClassSidebar classroomId={resolvedParams.id} mobile={false} />
      </div>

      <main className="pb-[calc(6rem+env(safe-area-inset-bottom))] pt-16 md:ml-[13.5rem] md:pb-6">
        <div className="w-full px-3 pb-6 pt-2 sm:px-0 lg:px-5">{children}</div>
      </main>

      <MobileClassroomAppShell classroomId={resolvedParams.id} />
    </div>
  );
};

export default ClasseLayout;