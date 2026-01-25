import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { AnnouncementTestPanel } from "@/components/announcement-test-panel";

export default async function AnnouncementTestPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in");
  }

  // Vérifier que l'utilisateur est admin
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { role: true }
  });

  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
      <AnnouncementTestPanel />
    </div>
  );
}
