//C:\Users\aboub\OneDrive\Desktop\ScoolGui\components\navbar-routes.tsx
"use client";

import { currentUser, useAuth, useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  Shield,
  Settings,
  User,
  ArrowLeft,
  BarChart,
  Home,
  TrophyIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "./mode-toggle";
import { MobileSidebar } from "@/app/scoolgui/(dashboard)/_components/mobile-sidebar";

interface NavbarRoutesProps {
  userId?: string;
}

const teacherEmails = [
  "abouba1703@gmail.com",
  // "inacioraimundodev@gmail.com",
];

export const NavbarRoutes = ({ userId }: { userId?: string }) => {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isTeacher = !!teacherEmails.includes(userEmail || "");
  const isAdminPage = pathname?.startsWith("/scoolgui/admin/");
  const isTeacherPage = pathname?.startsWith("/scoolgui/teacher");
  const isAdmin = userEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL;
  

  return (
    <div className="fixed top-0 left-0 w-full bg-secondary z-50 border-b shadow-sm">
      <div className="flex items-center justify-between px-6 py-3 ">
        {/* Zone gauche (vide ou logo plus tard) */}
        {/* Mobile Sidebar */}
        <div className="md:hidden">
          <MobileSidebar />
        </div>
        <div />

        {/* Zone droite */}
        <div className="flex items-center gap-x-3">
          {/* Switch Prof/Étudiant */}
          {!isAdminPage && isTeacher && (
            <button
              className="flex items-center px-3 py-1.5 text-sm font-medium text-primary hover:opacity-50 transition"
              onClick={() =>
                router.push(
                  isTeacherPage
                    ? "/scoolgui/accueil"
                    : "/scoolgui/teacher/courses"
                )
              }
            >
              <BarChart className="w-4 h-4 mr-2" />
              {isTeacherPage ? "Sortir" : "Mode Prof"}
            </button>
          )}

          {/* Sortir Admin */}
          {isAdminPage && (
            <button
              className="flex items-center px-3 py-1.5 text-sm font-medium border rounded-md hover:opacity-50 transition"
              onClick={() => router.push("/scoolgui/accueil")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Sortir
            </button>
          )}

          <button
            className="hover:opacity-50 rounded-md p-1.5 transition"
            onClick={() => router.push("/scoolgui/accueil")}
            title="Page d’accueil"
          >
            <Home className="w-6 h-6 transition" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center">
              <Settings className="h-6 w-6 hover:opacity-50 transition" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="mt-4 text-sm w-52 rounded-md shadow-lg bg-primary/10 backdrop-blur-md"
            >
              <DropdownMenuLabel>Paramètres</DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Admin */}
              {isAdmin &&
                !isAdminPage && (
                  <DropdownMenuItem
                    className="flex gap-2 items-center cursor-pointer hover:bg-secondary"
                    onClick={() => router.push("/scoolgui/admin/virtual-classrooms")}
                  >
                    <Shield className="w-4 h-4" />
                    Admin Dashboard
                  </DropdownMenuItem>
                )}

              {/* Profil */}
              <DropdownMenuItem
                className="flex gap-2 items-center cursor-pointer hover:bg-secondary"
                onClick={() => router.push("/scoolgui/profile")}
              >
                <User className="w-4 h-4" />
                Mon Profil
              </DropdownMenuItem>

              <DropdownMenuItem
                className="flex gap-2 items-center cursor-pointer hover:bg-secondary"
                onClick={() => {
                  if (userId) router.push(`/scoolgui/profile/${userId}`);
                }}
              >
                <TrophyIcon className="w-4 h-4" />
                Mes Scores
              </DropdownMenuItem>

              {/* Déconnexion */}
              <DropdownMenuItem
                onClick={handleSignOut}
                className="flex gap-2 items-center text-red-500 cursor-pointer hover:bg-secondary"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ModeToggle />
        </div>
      </div>
    </div>
  );
};