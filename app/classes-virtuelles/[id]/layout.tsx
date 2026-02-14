import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { ClasseNavbar } from "./_components/classe-navbar";
import { VirtualClassSidebar } from "./_components/classe-sidebar";
import prisma from "@/lib/prisma";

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
  
  // Fetch classroom data server-side
  let classroomName = "Classe virtuelle";
  try {
    const classroom = await prisma.virtualClassroom.findUnique({
      where: { id: resolvedParams.id },
      select: { name: true }
    });
    if (classroom?.name) classroomName = classroom.name;
  } catch (e) {
    console.error("Failed to load classroom name", e);
  }

  return (
    <div className="h-full">
      <div className="h-16 fixed inset-y-0 w-full z-40">
        <ClasseNavbar classroomId={resolvedParams.id} classroomName={classroomName} />
      </div>
      <div className="hidden md:flex h-full w-64 flex-col fixed inset-y-0 z-50">
        <VirtualClassSidebar classroomId={resolvedParams.id} mobile={false} />
      </div>
      <main className="md:pl-64 pt-16 h-full">
        {children}
      </main>
    </div>
  );
};

export default ClasseLayout;