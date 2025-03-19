"use client";

import { SignedOut, SignInButton, UserButton, useAuth, useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Shield, Settings, User, ArrowLeft, BarChart } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
    <div className="flex gap-x-2 ml-auto items-center z-50">
      {/* Bouton de basculement pour User/Teacher */}
      {!isAdminPage && (
        <button
          className="flex items-center px-4 py-2 text-sm font-medium text-primary"
          onClick={() =>
            router.push(isTeacherPage ? "/scoolgui/accueil" : "/scoolgui/teacher/courses")
          }
        >
          <BarChart className="w-4 h-4 mr-2" />
          {isTeacherPage ? "Sortir" : "Mode Professeur"}
        </button>
      )}

      {/* Bouton "Sortir" pour Admin */}
      {isAdminPage && (
        <button
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition"
          onClick={() => router.push("/scoolgui/accueil")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Sortir
        </button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center">
          <Settings className="h-6 w-6 transition" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="mt-4 text-center bg-secondary rounded-md shadow-lg">
          <DropdownMenuLabel className="cursor-pointer hover:opacity-75">
            Paramètres
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-primary" />

          {/* Admin Dashboard visible uniquement pour l'Admin */}
          {userEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL && !isAdminPage && (
            <DropdownMenuItem
              className="flex gap-1 rounded-md p-2 cursor-pointer hover:opacity-75"
              onClick={() => router.push("/scoolgui/admin/exams")}
            >
              <Shield className="w-4" />
              Admin Dashboard
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            className="flex gap-1 rounded-md p-2 cursor-pointer hover:opacity-75"
            onClick={() => router.push("/scoolgui/profile")}
          >
            <User className="w-4" />
            Mon Profil
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleSignOut}
            className="flex gap-1 text-red-500 rounded-md p-2 cursor-pointer hover:opacity-75"
          >
            <LogOut className="w-4" />
            Déconnexion
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
