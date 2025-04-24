// layout.tsx
import { currentUser } from "@clerk/nextjs";
import { Navbar } from "./(dashboard)/_components/navbar";
import Sidebar from "./(dashboard)/_components/sidebar";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
    const clerkUser = await currentUser();
    const user = await prisma.user.findUnique({
        where: { clerkId: clerkUser?.id },
    });
  
    return (
        <div className="h-full">
            <div className="h-[5px] bg-blue-400 md:pl-56 fixed inset-y-0 w-full">
                <Navbar userId={user?.id} /> {/* Ici on passe userId */}
            </div>
            <div className="hidden md:flex h-full w-56 flex-col fixed inset-y-0 z-50">
                <Sidebar />
            </div>
            <main className="md:pl-56 pt-[80px] h-full">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;