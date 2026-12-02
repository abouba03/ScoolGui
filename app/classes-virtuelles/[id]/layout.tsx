import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { ClasseNavbar } from "./_components/classe-navbar";
import { VirtualClassSidebar } from "./_components/classe-sidebar";
import { MobileClassroomAppShell } from "./_components/mobile-app-shell";
import { getClassroomNotificationsForUser } from "@/lib/actions/notifications";
import prisma from "@/lib/prisma";
import { MentorReminderMonitor } from "./_components/MentorReminderMonitor";

const ClasseLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) => {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return redirect("/");
  }

  const resolvedParams = await params;

  const [classroomInfo, dbUser] = await Promise.all([
    prisma.virtualClassroom.findUnique({
      where: { id: resolvedParams.id },
      select: { name: true },
    }),
    prisma.user.findUnique({ where: { clerkId }, select: { id: true } }),
  ]);

  const notifications = dbUser
    ? await getClassroomNotificationsForUser(resolvedParams.id, dbUser.id)
    : [];

  let classroomName = "Classe virtuelle";
  if (classroomInfo?.name) classroomName = classroomInfo.name;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.09),_transparent_30%),radial-gradient(circle_at_right,_rgba(168,85,247,0.08),_transparent_28%),linear-gradient(to_bottom,_#f8fafc,_#f1f5f9)] dark:bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.14),_transparent_30%),radial-gradient(circle_at_right,_rgba(168,85,247,0.12),_transparent_28%),linear-gradient(to_bottom,_#020617,_#111827)]">
      <div className="fixed inset-x-0 top-0 z-40 w-full h-16">
        <ClasseNavbar classroomId={resolvedParams.id} classroomName={classroomName} notifications={notifications} />
      </div>
      <MentorReminderMonitor classroomId={resolvedParams.id} />

      <div className="fixed inset-y-0 left-0 z-50 hidden h-full w-[17rem] md:flex">
        <VirtualClassSidebar classroomId={resolvedParams.id} mobile={false} />
      </div>

      <main className="pb-[calc(6rem+env(safe-area-inset-bottom))] pt-16 md:ml-[17rem] md:pb-6">
        <div className="w-full px-3 pb-6 pt-2 sm:px-0 lg:px-5">{children}</div>
      </main>

      <MobileClassroomAppShell classroomId={resolvedParams.id} />
    </div>
  );
};

export default ClasseLayout;