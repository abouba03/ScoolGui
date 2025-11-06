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
        <div className="min-h-screen bg-background text-foreground">
            {/* Navbar: fixed at top */}
            <header className="fixed top-0 left-0 right-0 h-[72px] z-40 bg-transparent">
                <Navbar userId={user?.id} /> {/* Ici on passe userId */}
            </header>

            {/* Sidebar: fixed under the navbar on md+ */}
            <div className="hidden md:block fixed top-[72px] left-0 bottom-0 z-30">
                <Sidebar />
            </div>

            {/* Main content: add left margin on md to account for sidebar width and top padding for navbar */}
            <main className="pt-[72px] md:ml-64 lg:ml-72">
                <div className="min-h-[calc(100vh-72px)]">{children}</div>
            </main>
        </div>
    );
};

export default DashboardLayout;