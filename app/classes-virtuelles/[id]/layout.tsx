import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { ClasseNavbar } from "./_components/classe-navbar";
import { ClasseSidebar } from "./_components/classe-sidebar";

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

  return (
    <div className="h-full">
      <div className="h-16 fixed inset-y-0 w-full z-40">
        <ClasseNavbar />
      </div>
      <div className="hidden md:flex h-full w-64 flex-col fixed inset-y-0 z-50">
        <ClasseSidebar classroomId={resolvedParams.id} />
      </div>
      <main className="md:pl-64 pt-16 h-full">
        {children}
      </main>
    </div>
  );
};

export default ClasseLayout;