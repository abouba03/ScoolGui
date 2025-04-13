"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  Shield,
  Settings,
  User,
  ArrowLeft,
  BarChart,
  Home,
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

export const NavbarRoutes = () => {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isAdminPage = pathname?.startsWith("/scoolgui/admin/");
  const isTeacherPage = pathname?.startsWith("/scoolgui/teacher");

  return (
    <div className="fixed top-0 left-0 w-full bg-white z-50 border-b shadow-sm">
      <div className="flex items-center justify-between px-6 py-3 max-w-7xl mx-auto">
        {/* Zone gauche (vide ou logo plus tard) */}
        {/* Mobile Sidebar */}
      <div className="md:hidden">
        <MobileSidebar />
      </div>
        <div />

        {/* Zone droite */}
        <div className="flex items-center gap-x-3">
          {/* Switch Prof/Étudiant */}
          {!isAdminPage && (
            <button
              className="flex items-center px-3 py-1.5 text-sm font-medium text-primary hover:text-blue-600 transition"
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
              className="flex items-center px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition"
              onClick={() => router.push("/scoolgui/accueil")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Sortir
            </button>
          )}

          <button
            className="hover:bg-gray-100 rounded-md p-1.5 transition"
            onClick={() => router.push("/scoolgui/accueil")}
            title="Page d’accueil"
          >
            <Home className="w-6 h-6 text-gray-700 hover:text-blue-600 transition" />
          </button>
          
          {/* Paramètres (⚙️) */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center">
              <Settings className="h-6 w-6 text-gray-700 hover:text-primary transition" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="mt-2 text-sm w-52 rounded-md shadow-lg bg-white"
            >
              <DropdownMenuLabel>Paramètres</DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Admin */}
              {userEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL &&
                !isAdminPage && (
                  <DropdownMenuItem
                    className="flex gap-2 items-center cursor-pointer hover:bg-gray-100"
                    onClick={() => router.push("/scoolgui/admin/exams")}
                  >
                    <Shield className="w-4 h-4" />
                    Admin Dashboard
                  </DropdownMenuItem>
                )}

              {/* Profil */}
              <DropdownMenuItem
                className="flex gap-2 items-center cursor-pointer hover:bg-gray-100"
                onClick={() => router.push("/scoolgui/profile")}
              >
                <User className="w-4 h-4" />
                Mon Profil
              </DropdownMenuItem>

              {/* Déconnexion */}
              <DropdownMenuItem
                onClick={handleSignOut}
                className="flex gap-2 items-center text-red-500 cursor-pointer hover:bg-gray-100"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 🏠 Bouton Accueil */}

          <ModeToggle />
        </div>
      </div>
    </div>
  );
};
