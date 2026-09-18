// layout.tsx
import { currentUser } from "@clerk/nextjs";
import { DashboardShell } from "./(dashboard)/_components/dashboard-shell";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
    const clerkUser = await currentUser();
    const user = await prisma.user.findUnique({
        where: { clerkId: clerkUser?.id },
    });

    return (
        <DashboardShell userId={user?.id}>
            {children}
        </DashboardShell>
    );
};

export default DashboardLayout;